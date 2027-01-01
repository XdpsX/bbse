package io.github.xdpsx.bbse.product.dto.request;

import io.github.xdpsx.bbse.product.validation.Slug;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Replaces every field, so a field left out becomes empty. */
public record UpdateProductRequest(
        @NotNull Integer version,
        @NotBlank @Size(max = 255) String name,
        @Slug String slug,
        String description,
        Long categoryId,
        Long brandId,
        @Size(max = 255) String seoTitle,
        @Size(max = 500) String seoDescription) {
}
