package io.github.xdpsx.bbse.product.dto.response;

import io.github.xdpsx.bbse.product.model.Category;
import java.time.Instant;

public record CategoryResponse(
        Long id,
        Long parentId,
        String name,
        String slug,
        String seoTitle,
        String seoDescription,
        Instant updatedAt) {

    public static CategoryResponse from(Category category) {
        return new CategoryResponse(
                category.getId(),
                category.getParent() == null ? null : category.getParent().getId(),
                category.getName(),
                category.getSlug(),
                category.getSeoTitle(),
                category.getSeoDescription(),
                category.getUpdatedAt());
    }
}
