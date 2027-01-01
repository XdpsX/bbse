package io.github.xdpsx.bbse.product.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import java.util.List;

/**
 * Both lists have every category once. Categories with the same parent are in the order they are shown.
 *
 * @param before the tree the admin started from, to notice that someone else changed it meanwhile
 * @param after the tree to save
 */
public record ArrangeCategoriesRequest(
        @NotNull List<@NotNull @Valid Place> before,
        @NotNull List<@NotNull @Valid Place> after) {

    public record Place(@NotNull Long id, Long parentId) {
    }
}
