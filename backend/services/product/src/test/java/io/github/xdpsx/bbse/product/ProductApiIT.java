package io.github.xdpsx.bbse.product;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.endsWith;
import static org.hamcrest.Matchers.hasItem;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
class ProductApiIT {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JdbcTemplate jdbc;

    @BeforeEach
    void clearProducts() {
        jdbc.execute("TRUNCATE product CASCADE");
    }

    @Test
    void createsShirtWithFourVariants() throws Exception {
        long shirt = createProduct("T-shirt", "t-shirt");
        List<Integer> colours = addOptionGroup(shirt, "Colour", "Red", "Blue");
        List<Integer> sizes = addOptionGroup(shirt, "Size", "S", "M");

        addVariants(shirt,
                variant("shirt-red-s", 150000, colours.get(0), sizes.get(0)),
                variant("SHIRT-RED-M", 150000, colours.get(0), sizes.get(1)),
                variant("SHIRT-BLUE-S", 150000, colours.get(1), sizes.get(0)),
                variant("SHIRT-BLUE-M", 160000, colours.get(1), sizes.get(1)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.length()").value(4));

        mockMvc.perform(get("/backoffice/products/{id}", shirt))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("T-shirt"))
                .andExpect(jsonPath("$.status").value("DRAFT"))
                .andExpect(jsonPath("$.optionGroups[0].name").value("Colour"))
                .andExpect(jsonPath("$.optionGroups[1].options[1].name").value("M"))
                .andExpect(jsonPath("$.variants.length()").value(4))
                .andExpect(jsonPath("$.variants[0].sku").value("SHIRT-RED-S"))
                .andExpect(jsonPath("$.variants[3].priceVnd").value(160000))
                .andExpect(jsonPath("$.variants[3].optionIds[0]").value(colours.get(1)))
                .andExpect(jsonPath("$.variants[3].optionIds[1]").value(sizes.get(1)));
    }

    @Test
    void createsMugWithoutOptions() throws Exception {
        long mug = createProduct("Mug", "mug");

        addVariants(mug, variant("MUG", 50000)).andExpect(status().isCreated());
        addVariants(mug, variant("MUG-2", 50000)).andExpect(status().isConflict());
    }

    @Test
    void addsVariantToProductThatAlreadyHasSome() throws Exception {
        long shirt = createProduct("T-shirt", "t-shirt");
        List<Integer> sizes = addOptionGroup(shirt, "Size", "S", "M");
        addVariants(shirt, variant("SHIRT-S", 1, sizes.get(0))).andExpect(status().isCreated());

        addVariants(shirt, variant("SHIRT-M", 1, sizes.get(1))).andExpect(status().isCreated());
        addVariants(shirt, variant("SHIRT-M2", 1, sizes.get(1))).andExpect(status().isConflict());
        postJson("/backoffice/products/" + shirt + "/option-groups", "{\"name\":\"Colour\",\"options\":[\"Red\"]}")
                .andExpect(status().isConflict());
    }

    @Test
    void savesNoVariantWhenOneSkuIsTaken() throws Exception {
        addVariants(createProduct("Mug", "mug"), variant("TAKEN", 1)).andExpect(status().isCreated());
        long shirt = createProduct("T-shirt", "t-shirt");
        List<Integer> sizes = addOptionGroup(shirt, "Size", "S", "M");

        addVariants(shirt, variant("FREE", 1, sizes.get(0)), variant("taken", 1, sizes.get(1)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("SKU_ALREADY_EXISTS"))
                .andExpect(jsonPath("$.params.skus[0]").value("TAKEN"));

        assertThat(jdbc.queryForObject("SELECT count(*) FROM product_variant", Long.class)).isEqualTo(1);
    }

    @Test
    void savesNoVariantWhenTheLastOneIsInvalid() throws Exception {
        long shirt = createProduct("T-shirt", "t-shirt");
        List<Integer> sizes = addOptionGroup(shirt, "Size", "S", "M");

        addVariants(shirt, variant("A", 1, sizes.get(0)), variant("B", 1)).andExpect(status().isBadRequest());
        addVariants(shirt, variant("A", 1, sizes.get(0)), variant("a", 1, sizes.get(1)))
                .andExpect(status().isBadRequest());

        assertThat(jdbc.queryForObject("SELECT count(*) FROM product_variant", Long.class)).isZero();
    }

    @Test
    void onlyOneOfTwoSimultaneousRequestsGetsTheSku() throws Exception {
        long first = createProduct("Mug 1", "mug-1");
        long second = createProduct("Mug 2", "mug-2");
        CyclicBarrier start = new CyclicBarrier(2);

        for (int round = 0; round < 10; round++) {
            jdbc.execute("TRUNCATE product_variant CASCADE");
            assertThat(runTogether(
                    () -> addVariantStatus(start, first),
                    () -> addVariantStatus(start, second))).containsExactlyInAnyOrder(201, 409);
        }
    }

    @Test
    void customerSeesProductOnlyWhenPublishedAndSellable() throws Exception {
        long mug = createProduct("Mug", "mug");
        expectStorefront("mug", 404);

        postJson("/backoffice/products/" + mug + "/publish", "").andExpect(status().isNoContent());
        expectStorefront("mug", 404);

        addVariants(mug, variant("MUG", 50000)).andExpect(status().isCreated());
        expectStorefront("mug", 200)
                .andExpect(jsonPath("$.variants[0].priceVnd").value(50000))
                .andExpect(jsonPath("$.status").doesNotExist());

        postJson("/backoffice/products/" + mug + "/publish", "").andExpect(status().isNoContent());
        postJson("/backoffice/products/" + mug + "/unpublish", "").andExpect(status().isNoContent());
        postJson("/backoffice/products/" + mug + "/unpublish", "").andExpect(status().isNoContent());
        expectStorefront("mug", 404);
    }

    @Test
    void reportsWhichFieldIsInvalid() throws Exception {
        postJson("/backoffice/products", "{\"name\":\" \",\"slug\":\"Red Shirt\"}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[*].field").value(hasItem("name")))
                .andExpect(jsonPath("$.errors[*].field").value(hasItem("slug")));

        long mug = createProduct("Mug", "mug");
        addVariants(mug, variant("MUG", -1))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"))
                .andExpect(jsonPath("$.errors[0].field").value("variants[0].priceVnd"))
                .andExpect(jsonPath("$.errors[0].code").value("POSITIVE_OR_ZERO"));
        postJson("/backoffice/products", "{\"name\":\"%s\",\"slug\":\"long\"}".formatted("x".repeat(256)))
                .andExpect(jsonPath("$.errors[0].code").value("SIZE"))
                .andExpect(jsonPath("$.errors[0].params.max").value(255));
    }

    @Test
    void rejectsFractionalPrice() throws Exception {
        long mug = createProduct("Mug", "mug");

        postJson("/backoffice/products/" + mug + "/variants",
                "{\"variants\":[{\"sku\":\"MUG\",\"priceVnd\":50000.5,\"optionIds\":[]}]}")
                .andExpect(status().isBadRequest());
    }

    @Test
    void rejectsTakenSlugAndUnknownProduct() throws Exception {
        createProduct("Mug", "mug");

        postJson("/backoffice/products", "{\"name\":\"Other mug\",\"slug\":\"mug\"}")
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("SLUG_ALREADY_EXISTS"))
                .andExpect(jsonPath("$.params.slug").value("mug"));
        mockMvc.perform(get("/backoffice/products/0"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("PRODUCT_NOT_FOUND"));
        addVariants(0, variant("X", 1)).andExpect(status().isNotFound());
        postJson("/backoffice/products/0/publish", "").andExpect(status().isNotFound());
    }

    @Test
    void springErrorsAlsoHaveACode() throws Exception {
        postJson("/backoffice/products", "{")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("BAD_REQUEST"));
        mockMvc.perform(get("/unknown"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("NOT_FOUND"));
    }

    @Test
    void servesApiDocs() throws Exception {
        mockMvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.paths['/backoffice/products/{id}/variants']").exists());
    }

    private long createProduct(String name, String slug) throws Exception {
        ResultActions result = postJson(
                "/backoffice/products", "{\"name\":\"%s\",\"slug\":\"%s\"}".formatted(name, slug));
        String body = result.andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        int id = JsonPath.read(body, "$.id");
        result.andExpect(header().string("Location", endsWith("/backoffice/products/" + id)));
        return id;
    }

    private List<Integer> addOptionGroup(long productId, String name, String... options) throws Exception {
        String body = postJson("/backoffice/products/" + productId + "/option-groups",
                "{\"name\":\"%s\",\"options\":[\"%s\"]}".formatted(name, String.join("\",\"", options)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return JsonPath.read(body, "$.options[*].id");
    }

    private ResultActions addVariants(long productId, String... variants) throws Exception {
        return postJson("/backoffice/products/" + productId + "/variants",
                "{\"variants\":[%s]}".formatted(String.join(",", variants)));
    }

    private static String variant(String sku, long priceVnd, Integer... optionIds) {
        return "{\"sku\":\"%s\",\"priceVnd\":%d,\"optionIds\":%s}".formatted(sku, priceVnd, List.of(optionIds));
    }

    private int addVariantStatus(CyclicBarrier start, long productId) throws Exception {
        start.await();
        return addVariants(productId, variant("SAME", 1)).andReturn().getResponse().getStatus();
    }

    private static List<Integer> runTogether(Callable<Integer> one, Callable<Integer> two) throws Exception {
        try (ExecutorService executor = Executors.newFixedThreadPool(2)) {
            Future<Integer> first = executor.submit(one);
            Future<Integer> second = executor.submit(two);
            return List.of(first.get(), second.get());
        }
    }

    private ResultActions expectStorefront(String slug, int expectedStatus) throws Exception {
        return mockMvc.perform(get("/storefront/products/{slug}", slug)).andExpect(status().is(expectedStatus));
    }

    private ResultActions postJson(String path, String body) throws Exception {
        return mockMvc.perform(post(path).contentType(MediaType.APPLICATION_JSON).content(body));
    }
}
