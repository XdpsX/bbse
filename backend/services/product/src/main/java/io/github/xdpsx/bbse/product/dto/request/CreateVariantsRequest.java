package io.github.xdpsx.bbse.product.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import java.util.List;

public record CreateVariantsRequest(@NotEmpty List<@NotNull @Valid Item> variants) {

    public record Item(
            @NotBlank @Size(max = 100) String sku,
            @NotNull @PositiveOrZero Long priceVnd,
            @NotNull List<@NotNull Long> optionIds) {
    }
}
