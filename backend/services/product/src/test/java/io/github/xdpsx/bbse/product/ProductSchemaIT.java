package io.github.xdpsx.bbse.product;

import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;

/** Writes straight to the tables to prove the database protects itself without the checks in code. */
@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
@Transactional
class ProductSchemaIT {

    @Autowired
    private JdbcTemplate jdbc;

    private long shirt;
    private long mug;
    private long colour;
    private long size;
    private long red;
    private long blue;
    private long small;
    private long redSmall;

    @BeforeEach
    void insertShirtAndMug() {
        shirt = insertProduct("schema-shirt");
        mug = insertProduct("schema-mug");
        colour = insert("INSERT INTO product_option_group (product_id, name, position) VALUES (?, 'Colour', 0)", shirt);
        size = insert("INSERT INTO product_option_group (product_id, name, position) VALUES (?, 'Size', 1)", shirt);
        red = insert("INSERT INTO product_option (group_id, name, position) VALUES (?, 'Red', 0)", colour);
        blue = insert("INSERT INTO product_option (group_id, name, position) VALUES (?, 'Blue', 1)", colour);
        small = insert("INSERT INTO product_option (group_id, name, position) VALUES (?, 'S', 0)", size);
        redSmall = insertVariant(shirt, "SCHEMA-RED-S", 150_000, red + "-" + small);
        chooseOption(redSmall, colour, red);
        insertVariant(mug, "SCHEMA-MUG", 50_000, "");
    }

    @Test
    void rejectsRepeatedSlug() {
        assertRejected("uq_product_slug", () -> insertProduct("schema-shirt"));
    }

    @Test
    void rejectsRepeatedSkuAcrossProducts() {
        assertRejected("uq_variant_sku", () -> insertVariant(mug, "SCHEMA-RED-S", 1, "x"));
    }

    @Test
    void rejectsRepeatedCombination() {
        assertRejected("uq_variant_option_key", () -> insertVariant(shirt, "NEW", 1, red + "-" + small));
    }

    @Test
    void rejectsSecondDefaultVariant() {
        assertRejected("uq_variant_option_key", () -> insertVariant(mug, "NEW", 1, ""));
    }

    @Test
    void rejectsLowerCaseSku() {
        assertRejected("ck_variant_sku_upper", () -> insertVariant(mug, "new", 1, "x"));
    }

    @Test
    void rejectsNegativePrice() {
        assertRejected("ck_variant_price", () -> insertVariant(mug, "NEW", -1, "x"));
    }

    @Test
    void rejectsTwoOptionsFromTheSameGroup() {
        assertRejected("product_variant_option_pkey", () -> chooseOption(redSmall, colour, blue));
    }

    @Test
    void rejectsOptionFiledUnderTheWrongGroup() {
        assertRejected("product_variant_option_option_id_group_id_fkey", () -> chooseOption(redSmall, size, blue));
    }

    @Test
    void rejectsCategoryUnderItself() {
        long category = insert("INSERT INTO category (name, slug, position) VALUES ('Test', ?, 0)", "schema-category");
        assertRejected("ck_category_not_own_parent",
                () -> jdbc.update("UPDATE category SET parent_id = id WHERE id = ?", category));
    }

    private void assertRejected(String constraint, Runnable write) {
        assertThatThrownBy(write::run)
                .isInstanceOf(DataIntegrityViolationException.class)
                .hasMessageContaining(constraint);
    }

    private long insertProduct(String slug) {
        return insert("INSERT INTO product (name, slug) VALUES ('Test', ?)", slug);
    }

    private long insertVariant(long productId, String sku, long priceVnd, String optionKey) {
        return insert("INSERT INTO product_variant (product_id, sku, price_vnd, option_key) VALUES (?, ?, ?, ?)",
                productId, sku, priceVnd, optionKey);
    }

    private void chooseOption(long variantId, long groupId, long optionId) {
        jdbc.update("INSERT INTO product_variant_option (variant_id, group_id, option_id) VALUES (?, ?, ?)",
                variantId, groupId, optionId);
    }

    private long insert(String sql, Object... arguments) {
        return jdbc.queryForObject(sql + " RETURNING id", Long.class, arguments);
    }
}
