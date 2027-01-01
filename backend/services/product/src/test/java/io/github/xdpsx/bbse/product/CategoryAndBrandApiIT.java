package io.github.xdpsx.bbse.product;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.contains;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;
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
                .andExpect(jsonPath("$[*].name").value(contains("Fashion", "Shirts", "books")))
                .andExpect(jsonPath("$[0].parentId").isEmpty())
                .andExpect(jsonPath("$[0].seoTitle").isEmpty())
                .andExpect(jsonPath("$[1].parentId").value(fashion));

        edit(CATEGORIES + "/" + shirts, "{\"name\":\" Tops \",\"slug\":\"tops\"}").andExpect(status().isOk());
        mockMvc.perform(get(CATEGORIES + "/" + shirts))
                .andExpect(jsonPath("$.name").value("Tops"))
                .andExpect(jsonPath("$.parentId").isEmpty());
        expectOrder("Fashion", "books", "Tops");
    }

    @Test
    void editingACategoryKeepsItsPlace() throws Exception {
        long first = create(CATEGORIES, "First", "");
        create(CATEGORIES, "Second", "");

        edit(CATEGORIES + "/" + first, "{\"name\":\"Renamed\",\"slug\":\"first\"}").andExpect(status().isOk());

        expectOrder("Renamed", "Second");
    }

    @Test
    void hidingACategoryHidesThoseBelowItButKeepsProductsOnSale() throws Exception {
        long fashion = create(CATEGORIES, "Fashion", "");
        long shirts = create(CATEGORIES, "Shirts", under(fashion));
        long polo = create("/backoffice/products", "Polo", ",\"categoryId\":" + shirts);
        addVariants(polo, variant("POLO", 1)).andExpect(status().isCreated());
        postJson("/backoffice/products/" + polo + "/publish", "").andExpect(status().isNoContent());

        setFashionVisible(fashion, false).andExpect(jsonPath("$.visible").value(false));
        mockMvc.perform(get(CATEGORIES + "/" + shirts)).andExpect(jsonPath("$.visible").value(true));
        mockMvc.perform(get("/storefront/products/polo"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.category").isEmpty());
        mockMvc.perform(get("/backoffice/products/" + polo))
                .andExpect(jsonPath("$.category.name").value("Shirts"));

        setFashionVisible(fashion, true).andExpect(jsonPath("$.visible").value(true));
        mockMvc.perform(get("/storefront/products/polo"))
                .andExpect(jsonPath("$.category.name").value("Shirts"));
    }

    private ResultActions setFashionVisible(long id, boolean visible) throws Exception {
        return edit(CATEGORIES + "/" + id,
                "{\"name\":\"Fashion\",\"slug\":\"fashion\",\"visible\":%s}".formatted(visible))
                .andExpect(status().isOk());
    }

    @Test
    void arrangesTheWholeTree() throws Exception {
        long a = create(CATEGORIES, "A", "");
        long b = create(CATEGORIES, "B", "");
        long c = create(CATEGORIES, "C", under(a));
        String before = tree(place(a, null), place(b, null), place(c, a));

        arrange(before, tree(place(c, null), place(b, null), place(a, b)))
                .andExpect(status().isNoContent());
        mockMvc.perform(get(CATEGORIES + "/" + a)).andExpect(jsonPath("$.parentId").value(b));
        assertThat(jdbc.queryForList(
                "SELECT name FROM category WHERE parent_id IS NULL ORDER BY position", String.class))
                .containsExactly("C", "B");

        arrange(before, before)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("CATEGORY_TREE_CHANGED"));
    }

    @Test
    void rejectsImpossibleTrees() throws Exception {
        long a = create(CATEGORIES, "A", "");
        long b = create(CATEGORIES, "B", "");
        String before = tree(place(a, null), place(b, null));

        arrange(before, tree(place(a, b), place(b, a)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("CATEGORY_CYCLE"));
        arrange(before, tree(place(a, null), place(b, b))).andExpect(status().isConflict());
        arrange(before, tree(place(a, null), place(b, 999L))).andExpect(status().isConflict());
        for (String after : List.of(
                tree(place(a, null)),
                tree(place(a, null), place(a, null)),
                tree(place(a, null), place(b, null), place(999, null)))) {
            arrange(before, after)
                    .andExpect(status().isConflict())
                    .andExpect(jsonPath("$.code").value("CATEGORY_TREE_CHANGED"));
        }
        arrange(before, "[{}]").andExpect(status().isBadRequest());
        expectOrder("A", "B");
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
        long acme = create(BRANDS, "Acme", ",\"seoTitle\":\"Acme shoes\"");
        create(BRANDS, "Bolt", "");
        mockMvc.perform(get(BRANDS + "/" + acme)).andExpect(jsonPath("$.seoTitle").value("Acme shoes"));

        edit(BRANDS + "/" + acme, "{\"name\":\"Zeta\",\"slug\":\"zeta\"}").andExpect(status().isOk());
        edit(BRANDS + "/" + acme, "{\"name\":\"Zeta\",\"slug\":\"bolt\"}")
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("SLUG_ALREADY_EXISTS"));
        mockMvc.perform(get(BRANDS)).andExpect(jsonPath("$.items[*].name").value(contains("Bolt", "Zeta")));
        mockMvc.perform(get(BRANDS + "?search=ZET&size=1"))
                .andExpect(jsonPath("$.totalItems").value(1))
                .andExpect(jsonPath("$.items[0].name").value("Zeta"))
                .andExpect(jsonPath("$.items[0].seoTitle").isEmpty());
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
        edit("/backoffice/products/" + shirt, "{\"name\":\"Shirt\",\"slug\":\"shirt\"}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.category").isEmpty())
                .andExpect(jsonPath("$.brand").isEmpty());
        edit("/backoffice/products/" + shirt, "{\"name\":\"Shirt\",\"slug\":\"shirt\",\"brandId\":0}")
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

    @Test
    void rejectsFormsOpenedBeforeTheLastChange() throws Exception {
        String fashion = CATEGORIES + "/" + create(CATEGORIES, "Fashion", "");
        String acme = BRANDS + "/" + create(BRANDS, "Acme", "");
        for (String path : List.of(fashion, acme)) {
            editFrom(0, path, "{\"name\":\"First\",\"slug\":\"first\"}")
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.version").value(1));
            editFrom(0, path, "{\"name\":\"Second\",\"slug\":\"second\"}")
                    .andExpect(status().isConflict())
                    .andExpect(jsonPath("$.code").value("EDIT_CONFLICT"));
            putJson(path, "{\"name\":\"Second\",\"slug\":\"second\"}").andExpect(status().isBadRequest());
            mockMvc.perform(get(path)).andExpect(jsonPath("$.name").value("First"));
        }
    }

    @Test
    void arrangingOutdatesOnlyFormsWithAnotherParent() throws Exception {
        long a = create(CATEGORIES, "A", "");
        long b = create(CATEGORIES, "B", "");
        long c = create(CATEGORIES, "C", "");

        arrange(tree(place(a, null), place(b, null), place(c, null)),
                tree(place(c, null), place(a, null), place(b, a))).andExpect(status().isNoContent());

        editFrom(0, CATEGORIES + "/" + b, "{\"name\":\"B\",\"slug\":\"b\"}").andExpect(status().isConflict());
        editFrom(0, CATEGORIES + "/" + c, "{\"name\":\"C\",\"slug\":\"c\"}").andExpect(status().isOk());
    }

    @Test
    void onlyOneOfTwoSimultaneousEditsIsSaved() throws Exception {
        String acme = BRANDS + "/" + create(BRANDS, "Acme", "");
        CyclicBarrier start = new CyclicBarrier(2);
        for (int round = 0; round < 10; round++) {
            int version = round;
            assertThat(runTogether(
                    () -> renameStatus(start, version, acme, "one"),
                    () -> renameStatus(start, version, acme, "two"))).containsExactlyInAnyOrder(200, 409);
        }
    }

    @Test
    void theSecondOfTwoSimultaneousDeletesFindsNothing() throws Exception {
        CyclicBarrier start = new CyclicBarrier(2);
        for (int round = 0; round < 10; round++) {
            for (String type : List.of(CATEGORIES, BRANDS)) {
                String path = type + "/" + create(type, "Gone", "");
                assertThat(runTogether(() -> deleteStatus(start, path), () -> deleteStatus(start, path)))
                        .containsExactlyInAnyOrder(204, 404);
            }
        }
    }

    private int renameStatus(CyclicBarrier start, int version, String path, String name) throws Exception {
        start.await();
        return editFrom(version, path, "{\"name\":\"%s\",\"slug\":\"%s\"}".formatted(name, name))
                .andReturn().getResponse().getStatus();
    }

    private int deleteStatus(CyclicBarrier start, String path) throws Exception {
        start.await();
        return deletePath(path).andReturn().getResponse().getStatus();
    }

    private void expectOrder(String... names) throws Exception {
        mockMvc.perform(get(CATEGORIES)).andExpect(jsonPath("$[*].name").value(contains(names)));
    }

    private ResultActions arrange(String before, String after) throws Exception {
        return putJson(CATEGORIES + "/tree", "{\"before\":%s,\"after\":%s}".formatted(before, after));
    }

    private static String tree(String... places) {
        return List.of(places).toString();
    }

    private static String place(long id, Long parentId) {
        return "{\"id\":%d,\"parentId\":%s}".formatted(id, parentId);
    }

    private ResultActions move(long category, String name, long parent) throws Exception {
        return edit(CATEGORIES + "/" + category,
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
