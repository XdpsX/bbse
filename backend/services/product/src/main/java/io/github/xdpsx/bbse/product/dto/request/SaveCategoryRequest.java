package io.github.xdpsx.bbse.product.dto.request;

import io.github.xdpsx.bbse.product.validation.Slug;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Creates a category or replaces every field of one. Without a parent it is at the top. */
public record SaveCategoryRequest(
        @NotBlank @Size(max = 255) String name,
        @Slug String slug,
        Long parentId,
        @Size(max = 255) String seoTitle,
        @Size(max = 500) String seoDescription) {
}
