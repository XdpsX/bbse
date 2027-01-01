package io.github.xdpsx.bbse.product;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasItem;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import java.util.List;
import java.util.concurrent.CyclicBarrier;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.ResultActions;

class ProductApiIT extends ApiTestSupport {

    @Test
    void rejectsFormsOpenedBeforeTheLastChange() throws Exception {
        long mug = createProduct("Mug", "mug");
        String path = "/backoffice/products/" + mug;
        String created = addVariants(mug, variant("MUG", 1000)).andReturn().getResponse().getContentAsString();
        String variantPath = path + "/variants/" + JsonPath.<Integer>read(created, "$[0].id");
        postJson(path + "/publish", "").andExpect(status().isNoContent());

        // Neither the new variant nor publishing is part of the product form.
        editFrom(0, path, "{\"name\":\"Cup\",\"slug\":\"mug\"}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.version").value(1));
        editFrom(0, path, "{\"name\":\"Bowl\",\"slug\":\"mug\"}")
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("EDIT_CONFLICT"));
        putJson(path, "{\"name\":\"Bowl\",\"slug\":\"mug\"}").andExpect(status().isBadRequest());

        editFrom(0, variantPath, "{\"sku\":\"MUG\",\"priceVnd\":2000}").andExpect(status().isOk());
        editFrom(0, variantPath, "{\"sku\":\"MUG\",\"priceVnd\":3000}")
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("EDIT_CONFLICT"));
        mockMvc.perform(get(path))
                .andExpect(jsonPath("$.name").value("Cup"))
                .andExpect(jsonPath("$.variants[0].priceVnd").value(2000));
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
    void updatesDetailsAndKeepsTheRest() throws Exception {
        long mug = createProduct("Mug", "mug");
        addVariants(mug, variant("MUG", 50000)).andExpect(status().isCreated());
        postJson("/backoffice/products/" + mug + "/publish", "").andExpect(status().isNoContent());

        edit("/backoffice/products/" + mug,
                "{\"name\":\" Big mug \",\"slug\":\"big-mug\","
                        + "\"description\":\"<p>Holds 500 ml</p><script>x()</script>\",\"seoTitle\":\" \"}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Big mug"))
                .andExpect(jsonPath("$.description").value("<p>Holds 500 ml</p>"))
                .andExpect(jsonPath("$.seoTitle").isEmpty())
                .andExpect(jsonPath("$.status").value("PUBLISHED"))
                .andExpect(jsonPath("$.variants.length()").value(1));

        expectStorefront("mug", 404);
        expectStorefront("big-mug", 200);
    }

    @Test
    void rejectsInvalidUpdates() throws Exception {
        createProduct("Cup", "cup");
        long mug = createProduct("Mug", "mug");

        edit("/backoffice/products/" + mug, "{\"name\":\"Mug 2\",\"slug\":\"mug\"}").andExpect(status().isOk());
        edit("/backoffice/products/" + mug, "{\"name\":\"Mug\",\"slug\":\"cup\"}")
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("SLUG_ALREADY_EXISTS"));
        edit("/backoffice/products/" + mug, "{\"name\":\" \",\"slug\":\"mug\"}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[0].field").value("name"));
        putJson("/backoffice/products/0", "{\"version\":0,\"name\":\"Mug\",\"slug\":\"other\"}")
                .andExpect(status().isNotFound());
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
    void editsAndDeletesVariants() throws Exception {
        long shirt = createProduct("T-shirt", "t-shirt");
        List<Integer> sizes = addOptionGroup(shirt, "Size", "S", "M");
        List<Integer> variants = JsonPath.read(
                addVariants(shirt, variant("S", 1, sizes.get(0)), variant("M", 1, sizes.get(1)))
                        .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString(),
                "$[*].id");
        String first = "/backoffice/products/" + shirt + "/variants/" + variants.get(0);
        String second = "/backoffice/products/" + shirt + "/variants/" + variants.get(1);
        long mug = createProduct("Mug", "mug");

        editFrom(0, first, "{\"sku\":\" new-s \",\"priceVnd\":90000}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.sku").value("NEW-S"))
                .andExpect(jsonPath("$.priceVnd").value(90000))
                .andExpect(jsonPath("$.optionIds[0]").value(sizes.get(0)));
        editFrom(1, first, "{\"sku\":\"m\",\"priceVnd\":1}")
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("SKU_ALREADY_EXISTS"))
                .andExpect(jsonPath("$.params.skus[0]").value("M"));
        editFrom(1, first, "{\"sku\":\"S\",\"priceVnd\":-1}").andExpect(status().isBadRequest());
        deletePath("/backoffice/products/" + mug + "/variants/" + variants.get(0))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("VARIANT_NOT_FOUND"));

        postJson("/backoffice/products/" + shirt + "/publish", "").andExpect(status().isNoContent());
        deletePath(first).andExpect(status().isNoContent());
        deletePath(second)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("LAST_VARIANT_ON_SALE"));
        expectStorefront("t-shirt", 200).andExpect(jsonPath("$.variants.length()").value(1));

        postJson("/backoffice/products/" + shirt + "/unpublish", "").andExpect(status().isNoContent());
        deletePath(second).andExpect(status().isNoContent());
        addVariants(mug, variant("NEW-S", 1)).andExpect(status().isCreated());
    }

    @Test
    void editsAndDeletesOptions() throws Exception {
        long shirt = createProduct("T-shirt", "t-shirt");
        List<Integer> sizes = addOptionGroup(shirt, "Size", "S", "M");
        int group = jdbc.queryForObject("SELECT id FROM product_option_group", Integer.class);
        String groupPath = "/backoffice/products/" + shirt + "/option-groups/" + group;
        addVariants(shirt, variant("S", 1, sizes.get(0))).andExpect(status().isCreated());

        putJson(groupPath, "{\"name\":\" Fit \"}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Fit"));
        putJson(groupPath + "/options/" + sizes.get(0), "{\"name\":\"Small\"}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.options[0].name").value("Small"));
        putJson(groupPath + "/options/" + sizes.get(0), "{\"name\":\"m\"}")
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("OPTION_ALREADY_EXISTS"));
        deletePath(groupPath + "/options/" + sizes.get(0))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("OPTION_IN_USE"))
                .andExpect(jsonPath("$.params.count").value(1));
        deletePath(groupPath)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("PRODUCT_HAS_VARIANTS"));

        deletePath(groupPath + "/options/" + sizes.get(1)).andExpect(status().isNoContent());
        postJson(groupPath + "/options", "{\"name\":\"XL\"}")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.options[1].id").isNumber())
                .andExpect(jsonPath("$.options[1].name").value("XL"));
        mockMvc.perform(get("/backoffice/products/{id}", shirt))
                .andExpect(jsonPath("$.optionGroups[0].name").value("Fit"))
                .andExpect(jsonPath("$.optionGroups[0].options[*].name").value(contains("Small", "XL")))
                .andExpect(jsonPath("$.variants.length()").value(1));
        deletePath("/backoffice/products/" + shirt + "/option-groups/0")
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("OPTION_GROUP_NOT_FOUND"));
    }

    @Test
    void deletesOptionGroupBeforeThereAreVariants() throws Exception {
        long shirt = createProduct("T-shirt", "t-shirt");
        addOptionGroup(shirt, "Size", "S", "M");
        int group = jdbc.queryForObject("SELECT id FROM product_option_group", Integer.class);

        deletePath("/backoffice/products/" + shirt + "/option-groups/" + group).andExpect(status().isNoContent());

        assertThat(jdbc.queryForObject("SELECT count(*) FROM product_option", Long.class)).isZero();
        addVariants(shirt, variant("SHIRT", 1)).andExpect(status().isCreated());
    }

    @Test
    void deletesProductWithEverythingInIt() throws Exception {
        long shirt = createProduct("T-shirt", "t-shirt");
        List<Integer> sizes = addOptionGroup(shirt, "Size", "S", "M");
        addVariants(shirt, variant("S", 1, sizes.get(0)), variant("M", 1, sizes.get(1)))
                .andExpect(status().isCreated());

        deletePath("/backoffice/products/" + shirt).andExpect(status().isNoContent());

        deletePath("/backoffice/products/" + shirt).andExpect(status().isNotFound());
        assertThat(jdbc.queryForObject("SELECT count(*) FROM product_option_group", Long.class)).isZero();
        addVariants(createProduct("T-shirt", "t-shirt"), variant("S", 1)).andExpect(status().isCreated());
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
    void listsProductsNewestFirst() throws Exception {
        long shirt = createProduct("T-shirt", "t-shirt");
        List<Integer> sizes = addOptionGroup(shirt, "Size", "S", "M");
        addVariants(shirt, variant("S", 150000, sizes.get(0)), variant("M", 160000, sizes.get(1)))
                .andExpect(status().isCreated());
        createProduct("Mug", "mug");
        createProduct("100% cotton shirt", "cotton-shirt");

        mockMvc.perform(get("/backoffice/products?size=2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalItems").value(3))
                .andExpect(jsonPath("$.totalPages").value(2))
                .andExpect(jsonPath("$.items.length()").value(2))
                .andExpect(jsonPath("$.items[1].name").value("Mug"))
                .andExpect(jsonPath("$.items[1].variantCount").value(0))
                .andExpect(jsonPath("$.items[1].minPriceVnd").isEmpty());
        mockMvc.perform(get("/backoffice/products?name=T-SHIRT"))
                .andExpect(jsonPath("$.totalItems").value(1))
                .andExpect(jsonPath("$.items[0].variantCount").value(2))
                .andExpect(jsonPath("$.items[0].minPriceVnd").value(150000))
                .andExpect(jsonPath("$.items[0].maxPriceVnd").value(160000));
        mockMvc.perform(get("/backoffice/products").param("name", "%"))
                .andExpect(jsonPath("$.totalItems").value(1));
        mockMvc.perform(get("/backoffice/products?size=101"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("BAD_REQUEST"));
    }

    @Test
    void listsVariantsOfEveryProduct() throws Exception {
        long shirt = createProduct("T-shirt", "t-shirt");
        List<Integer> colours = addOptionGroup(shirt, "Colour", "Red", "Blue");
        List<Integer> sizes = addOptionGroup(shirt, "Size", "S", "M");
        addVariants(shirt,
                variant("A-1", 150000, sizes.get(1), colours.get(0)),
                variant("A-2", 160000, sizes.get(0), colours.get(1)))
                .andExpect(status().isCreated());
        addVariants(createProduct("Mug", "mug"), variant("MUG", 50000)).andExpect(status().isCreated());

        mockMvc.perform(get("/backoffice/product-variants?size=2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalItems").value(3))
                .andExpect(jsonPath("$.items.length()").value(2))
                .andExpect(jsonPath("$.items[0].sku").value("MUG"))
                .andExpect(jsonPath("$.items[0].optionNames").isEmpty())
                .andExpect(jsonPath("$.items[1].sku").value("A-2"));
        mockMvc.perform(get("/backoffice/product-variants?search=a-1"))
                .andExpect(jsonPath("$.totalItems").value(1))
                .andExpect(jsonPath("$.items[0].optionNames[0]").value("Red"))
                .andExpect(jsonPath("$.items[0].optionNames[1]").value("M"))
                .andExpect(jsonPath("$.items[0].priceVnd").value(150000))
                .andExpect(jsonPath("$.items[0].productId").value(shirt))
                .andExpect(jsonPath("$.items[0].productName").value("T-shirt"))
                .andExpect(jsonPath("$.items[0].productStatus").value("DRAFT"));
        mockMvc.perform(get("/backoffice/product-variants?search=SHIRT"))
                .andExpect(jsonPath("$.totalItems").value(2));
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

    private int addVariantStatus(CyclicBarrier start, long productId) throws Exception {
        start.await();
        return addVariants(productId, variant("SAME", 1)).andReturn().getResponse().getStatus();
    }

    private ResultActions expectStorefront(String slug, int expectedStatus) throws Exception {
        return mockMvc.perform(get("/storefront/products/{slug}", slug)).andExpect(status().is(expectedStatus));
    }
}
