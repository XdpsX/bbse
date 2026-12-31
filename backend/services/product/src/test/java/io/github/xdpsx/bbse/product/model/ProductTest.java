package io.github.xdpsx.bbse.product.model;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import io.github.xdpsx.bbse.product.exception.ApiException;
import io.github.xdpsx.bbse.product.exception.ErrorCode;
import java.util.List;
import org.assertj.core.api.ThrowableAssert.ThrowingCallable;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

class ProductTest {

    private static final long RED = 1;
    private static final long BLUE = 2;
    private static final long SMALL = 3;
    private static final long MEDIUM = 4;

    private Product shirt;

    @BeforeEach
    void setUp() {
        shirt = newProduct();
        assignIds(shirt.addOptionGroup("Colour", List.of("Red", "Blue")), 10, RED);
        assignIds(shirt.addOptionGroup("Size", List.of("S", "M")), 20, SMALL);
    }

    @Test
    void newProductIsDraft() {
        assertThat(newProduct().getStatus()).isEqualTo(ProductStatus.DRAFT);
    }

    @Test
    void optionKeyDoesNotDependOnTheOrderOfOptions() {
        assertThat(shirt.addVariant("A", 0, List.of(MEDIUM, RED)).getOptionKey()).isEqualTo("1-4");
    }

    @Test
    void optionKeySortsByNumberNotByText() {
        assertThat(ProductVariant.optionKeyOf(List.of(10L, 9L))).isEqualTo("9-10");
    }

    @Test
    void notEveryCombinationIsRequired() {
        shirt.addVariant("A", 0, List.of(RED, SMALL));
        shirt.addVariant("B", 0, List.of(BLUE, MEDIUM));

        assertThat(shirt.getVariants()).hasSize(2);
    }

    @Test
    void rejectsMissingOption() {
        assertFails(ErrorCode.OPTION_REQUIRED, () -> shirt.addVariant("A", 0, List.of(RED)));
    }

    @Test
    void rejectsTwoOptionsFromTheSameGroup() {
        assertFails(ErrorCode.MULTIPLE_OPTIONS_IN_GROUP, () -> shirt.addVariant("A", 0, List.of(RED, BLUE, SMALL)));
    }

    @Test
    void rejectsOptionOfAnotherProduct() {
        assertFails(ErrorCode.OPTION_NOT_IN_PRODUCT, () -> shirt.addVariant("A", 0, List.of(RED, 99L)));
    }

    @Test
    void rejectsRepeatedCombinationInTheSameRequest() {
        shirt.addVariant("A", 0, List.of(RED, SMALL));

        assertFails(ErrorCode.DUPLICATE_VARIANT_OPTIONS, () -> shirt.addVariant("B", 0, List.of(SMALL, RED)));
    }

    @Test
    void reportsConflictWhenTheCombinationIsAlreadySaved() {
        ProductVariant saved = shirt.addVariant("A", 0, List.of(RED, SMALL));
        ReflectionTestUtils.setField(saved, "id", 1L);

        assertFails(ErrorCode.VARIANT_OPTIONS_ALREADY_EXIST, () -> shirt.addVariant("B", 0, List.of(RED, SMALL)));
    }

    @Test
    void productWithoutOptionsHasOneVariantOnly() {
        Product mug = newProduct();
        assertThat(mug.addVariant("MUG", 0, List.of()).getOptionKey()).isEmpty();

        assertFails(ErrorCode.DUPLICATE_VARIANT_OPTIONS, () -> mug.addVariant("MUG-2", 0, List.of()));
    }

    @Test
    void rejectsFourthOptionGroup() {
        shirt.addOptionGroup("Material", List.of("Cotton"));

        assertFails(ErrorCode.TOO_MANY_OPTION_GROUPS, () -> shirt.addOptionGroup("Neckline", List.of("Round")));
    }

    @Test
    void rejectsRepeatedNamesIgnoringCase() {
        assertFails(ErrorCode.OPTION_GROUP_ALREADY_EXISTS, () -> shirt.addOptionGroup("COLOUR", List.of("Purple")));
        assertFails(ErrorCode.DUPLICATE_OPTION, () -> newProduct().addOptionGroup("Colour", List.of("Red", "red")));
    }

    @Test
    void rejectsNewOptionGroupOnceThereAreVariants() {
        shirt.addVariant("A", 0, List.of(RED, SMALL));

        assertFails(ErrorCode.PRODUCT_HAS_VARIANTS, () -> shirt.addOptionGroup("Material", List.of("Cotton")));
    }

    @Test
    void newOptionGoesLastAfterAnotherWasRemoved() {
        ProductOptionGroup size = shirt.getOptionGroups().getLast();
        shirt.removeOption(20L, SMALL);
        shirt.addOption(20L, "L");

        assertThat(size.getOptions()).extracting(ProductOption::getPosition).containsExactly(1, 2);
    }

    @Test
    void keepsAtLeastOneOptionInAGroup() {
        shirt.removeOption(20L, SMALL);

        assertFails(ErrorCode.LAST_OPTION_IN_GROUP, () -> shirt.removeOption(20L, MEDIUM));
        assertFails(ErrorCode.OPTION_NOT_FOUND, () -> shirt.removeOption(20L, RED));
    }

    @Test
    void renamesToTheSameNameInAnotherCase() {
        shirt.renameOptionGroup(10L, "COLOUR");
        shirt.renameOption(10L, RED, "RED");

        assertThat(shirt.getOptionGroups().getFirst().getName()).isEqualTo("COLOUR");
        assertFails(ErrorCode.OPTION_GROUP_ALREADY_EXISTS, () -> shirt.renameOptionGroup(10L, "size"));
        assertFails(ErrorCode.OPTION_ALREADY_EXISTS, () -> shirt.addOption(10L, "blue"));
    }

    private static void assertFails(ErrorCode code, ThrowingCallable action) {
        assertThatThrownBy(action)
                .isInstanceOfSatisfying(ApiException.class, e -> assertThat(e.getCode()).isEqualTo(code));
    }

    private static Product newProduct() {
        return new Product("T-shirt", "t-shirt", null, null, null);
    }

    /** The database normally assigns IDs. */
    private static void assignIds(ProductOptionGroup group, long groupId, long firstOptionId) {
        ReflectionTestUtils.setField(group, "id", groupId);
        long optionId = firstOptionId;
        for (ProductOption option : group.getOptions()) {
            ReflectionTestUtils.setField(option, "id", optionId++);
        }
    }
}
