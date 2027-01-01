package io.github.xdpsx.bbse.product.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

public record UpdateVariantRequest(
        @NotNull Integer version,
        @NotBlank @Size(max = 100) String sku,
        @NotNull @PositiveOrZero Long priceVnd) {
}
