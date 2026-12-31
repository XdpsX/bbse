package io.github.xdpsx.bbse.product.dto.request;

import io.github.xdpsx.bbse.product.validation.Slug;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateProductRequest(
        @NotBlank @Size(max = 255) String name,
        @Slug String slug,
        String description,
        Long categoryId,
        Long brandId,
        @Size(max = 255) String seoTitle,
        @Size(max = 500) String seoDescription) {
}
