package io.github.xdpsx.bbse.product.dto.response;

import io.github.xdpsx.bbse.product.model.Category;
import java.time.Instant;

/**
 * A category for the admin.
 *
 * @param visible the own choice of this category; customers do not see it either when a parent is hidden
 */
public record CategoryResponse(
        Long id,
        int version,
        Long parentId,
        boolean visible,
        String name,
        String slug,
        String seoTitle,
        String seoDescription,
        Instant updatedAt) {

    public static CategoryResponse from(Category category) {
        return new CategoryResponse(
                category.getId(),
                category.getVersion(),
                category.parentId(),
                category.isVisible(),
                category.getName(),
                category.getSlug(),
                category.getSeoTitle(),
                category.getSeoDescription(),
                category.getUpdatedAt());
    }
}
