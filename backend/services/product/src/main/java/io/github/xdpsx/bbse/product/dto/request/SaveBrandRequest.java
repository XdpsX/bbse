package io.github.xdpsx.bbse.product.dto.request;

import io.github.xdpsx.bbse.product.validation.Slug;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Creates a brand or replaces every field of one. */
public record SaveBrandRequest(@NotBlank @Size(max = 255) String name, @Slug String slug) {
}
