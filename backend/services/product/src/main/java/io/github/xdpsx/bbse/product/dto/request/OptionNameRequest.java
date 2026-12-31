package io.github.xdpsx.bbse.product.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Names an option group or an option. */
public record OptionNameRequest(@NotBlank @Size(max = 100) String name) {
}
