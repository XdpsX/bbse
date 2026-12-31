package io.github.xdpsx.bbse.product.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CreateProductRequest(
        @NotBlank @Size(max = 255) String name,
        @NotBlank @Size(max = 255)
        @Pattern(regexp = "[a-z0-9]+(-[a-z0-9]+)*", message = "must contain only a-z, 0-9 and single hyphens")
        String slug,
        String description,
        @Size(max = 255) String seoTitle,
        @Size(max = 500) String seoDescription) {
}
