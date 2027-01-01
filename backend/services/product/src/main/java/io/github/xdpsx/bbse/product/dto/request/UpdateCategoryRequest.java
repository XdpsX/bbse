package io.github.xdpsx.bbse.product.dto.request;

import io.github.xdpsx.bbse.product.validation.Slug;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * Replaces every field, so a field left out becomes empty. Without a parent it is at the top.
 * Customers can see it unless visible is false.
 */
public record UpdateCategoryRequest(
        @NotNull Integer version,
        @NotBlank @Size(max = 255) String name,
        @Slug String slug,
        Long parentId,
        Boolean visible,
        @Size(max = 255) String seoTitle,
        @Size(max = 500) String seoDescription) {

    public UpdateCategoryRequest {
        visible = visible == null || visible;
    }
}
