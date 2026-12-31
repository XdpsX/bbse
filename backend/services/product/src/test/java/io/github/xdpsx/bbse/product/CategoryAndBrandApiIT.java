package io.github.xdpsx.bbse.product;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.contains;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.concurrent.CyclicBarrier;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.ResultActions;

class CategoryAndBrandApiIT extends ApiTestSupport {

    private static final String CATEGORIES = "/backoffice/categories";
    private static final String BRANDS = "/backoffice/brands";

    @Test
    void buildsCategoryTree() throws Exception {
        long fashion = create(CATEGORIES, "Fashion", ",\"seoTitle\":\" \"");
        long shirts = create(CATEGORIES, "Shirts", under(fashion));
        create(CATEGORIES, "books", "");

        mockMvc.perform(get(CATEGORIES))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].name").value(contains("books", "Fashion", "Shirts")))
                .andExpect(jsonPath("$[1].parentId").isEmpty())
                .andExpect(jsonPath("$[1].seoTitle").isEmpty())
                .andExpect(jsonPath("$[2].parentId").value(fashion));

        putJson(CATEGORIES + "/" + shirts, "{\"name\":\" Tops \",\"slug\":\"tops\"}").andExpect(status().isOk());
        mockMvc.perform(get(CATEGORIES + "/" + shirts))
                .andExpect(jsonPath("$.name").value("Tops"))
                .andExpect(jsonPath("$.parentId").isEmpty());
    }

    @Test
    void rejectsInvalidCategories() throws Exception {
        long fashion = create(CATEGORIES, "Fashion", "");
        long shirts = create(CATEGORIES, "Shirts", under(fashion));

        postJson(CATEGORIES, "{\"name\":\"Other\",\"slug\":\"fashion\"}")
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("SLUG_ALREADY_EXISTS"));
        postJson(CATEGORIES, "{\"name\":\"Other\",\"slug\":\"other\",\"parentId\":0}")
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("CATEGORY_NOT_FOUND"));
        postJson(CATEGORIES, "{\"name\":\"Other\",\"slug\":\"A b\"}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[0].field").value("slug"))
                .andExpect(jsonPath("$.errors[0].code").value("PATTERN"));
        for (long parent : new long[] {fashion, shirts}) {
            move(fashion, "fashion", parent)
                    .andExpect(status().isConflict())
                    .andExpect(jsonPath("$.code").value("CATEGORY_CYCLE"));
        }
    }

    @Test
    void simultaneousMovesNeverFormALoop() throws Exception {
        long first = create(CATEGORIES, "First", "");
        long second = create(CATEGORIES, "Second", "");
        CyclicBarrier start = new CyclicBarrier(2);

        for (int round = 0; round < 10; round++) {
            jdbc.execute("UPDATE category SET parent_id = NULL");
            assertThat(runTogether(
                    () -> moveStatus(start, first, "first", second),
                    () -> moveStatus(start, second, "second", first))).containsExactlyInAnyOrder(200, 409);
        }
    }

    @Test
    void deletesOnlyUnusedCategoriesAndBrands() throws Exception {
        long fashion = create(CATEGORIES, "Fashion", "");
        long shirts = create(CATEGORIES, "Shirts", under(fashion));
        long acme = create(BRANDS, "Acme", "");
        long shirt = create("/backoffice/products", "Shirt", inCatalog(shirts, acme));

        deletePath(CATEGORIES + "/" + fashion)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("CATEGORY_HAS_CHILDREN"));
        deletePath(CATEGORIES + "/" + shirts)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("CATEGORY_IN_USE"))
                .andExpect(jsonPath("$.params.count").value(1));
        deletePath(BRANDS + "/" + acme)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("BRAND_IN_USE"));

        deletePath("/backoffice/products/" + shirt).andExpect(status().isNoContent());
        deletePath(CATEGORIES + "/" + shirts).andExpect(status().isNoContent());
        deletePath(CATEGORIES + "/" + fashion).andExpect(status().isNoContent());
        deletePath(BRANDS + "/" + acme).andExpect(status().isNoContent());
        deletePath(BRANDS + "/" + acme).andExpect(status().isNotFound());
    }

    @Test
    void managesBrands() throws Exception {
        long acme = create(BRANDS, "Acme", "");
        create(BRANDS, "Bolt", "");

        putJson(BRANDS + "/" + acme, "{\"name\":\"Zeta\",\"slug\":\"zeta\"}").andExpect(status().isOk());
        putJson(BRANDS + "/" + acme, "{\"name\":\"Zeta\",\"slug\":\"bolt\"}")
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("SLUG_ALREADY_EXISTS"));
        mockMvc.perform(get(BRANDS)).andExpect(jsonPath("$[*].name").value(contains("Bolt", "Zeta")));
        mockMvc.perform(get(BRANDS + "/0"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("BRAND_NOT_FOUND"));
    }

    @Test
    void productHasCategoryAndBrand() throws Exception {
        long fashion = create(CATEGORIES, "Fashion", "");
        long acme = create(BRANDS, "Acme", "");
        long shirt = create("/backoffice/products", "Shirt", inCatalog(fashion, acme));
        addVariants(shirt, variant("SHIRT", 1)).andExpect(status().isCreated());
        postJson("/backoffice/products/" + shirt + "/publish", "").andExpect(status().isNoContent());

        mockMvc.perform(get("/storefront/products/shirt"))
                .andExpect(jsonPath("$.category.slug").value("fashion"))
                .andExpect(jsonPath("$.brand.name").value("Acme"));
        putJson("/backoffice/products/" + shirt, "{\"name\":\"Shirt\",\"slug\":\"shirt\"}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.category").isEmpty())
                .andExpect(jsonPath("$.brand").isEmpty());
        putJson("/backoffice/products/" + shirt, "{\"name\":\"Shirt\",\"slug\":\"shirt\",\"brandId\":0}")
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("BRAND_NOT_FOUND"));
    }

    @Test
    void filtersProducts() throws Exception {
        long fashion = create(CATEGORIES, "Fashion", "");
        long shirts = create(CATEGORIES, "Shirts", under(fashion));
        long acme = create(BRANDS, "Acme", "");
        long shirt = create("/backoffice/products", "Shirt", inCatalog(shirts, acme));
        create("/backoffice/products", "Hat", ",\"categoryId\":" + fashion);
        create("/backoffice/products", "Mug", "");
        postJson("/backoffice/products/" + shirt + "/publish", "").andExpect(status().isNoContent());

        expectProducts("", "Mug", "Hat", "Shirt");
        expectProducts("categoryId=" + fashion, "Hat", "Shirt")
                .andExpect(jsonPath("$.totalItems").value(2))
                .andExpect(jsonPath("$.items[1].categoryName").value("Shirts"))
                .andExpect(jsonPath("$.items[1].brandName").value("Acme"));
        expectProducts("categoryId=" + shirts, "Shirt");
        expectProducts("brandId=" + acme, "Shirt");
        expectProducts("status=DRAFT", "Mug", "Hat");
        expectProducts("status=DRAFT&name=h&categoryId=" + fashion, "Hat");
        mockMvc.perform(get("/backoffice/products?categoryId=0")).andExpect(jsonPath("$.totalItems").value(0));
        mockMvc.perform(get("/backoffice/products?status=GONE")).andExpect(status().isBadRequest());
    }

    private ResultActions expectProducts(String query, String... names) throws Exception {
        return mockMvc.perform(get("/backoffice/products?" + query))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[*].name").value(contains(names)));
    }

    private ResultActions move(long category, String name, long parent) throws Exception {
        return putJson(CATEGORIES + "/" + category,
                "{\"name\":\"%s\",\"slug\":\"%s\",\"parentId\":%d}".formatted(name, name, parent));
    }

    private int moveStatus(CyclicBarrier start, long category, String name, long parent) throws Exception {
        start.await();
        return move(category, name, parent).andReturn().getResponse().getStatus();
    }

    private static String under(long parent) {
        return ",\"parentId\":" + parent;
    }

    private static String inCatalog(long category, long brand) {
        return ",\"categoryId\":%d,\"brandId\":%d".formatted(category, brand);
    }
}
