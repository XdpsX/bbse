package io.github.xdpsx.bbse.product.dto.response;

import io.github.xdpsx.bbse.product.model.ProductOptionGroup;
import java.util.List;

public record OptionGroupResponse(Long id, String name, List<Option> options) {

    public static OptionGroupResponse from(ProductOptionGroup group) {
        List<Option> options = group.getOptions().stream()
                .map(option -> new Option(option.getId(), option.getName()))
                .toList();
        return new OptionGroupResponse(group.getId(), group.getName(), options);
    }

    public record Option(Long id, String name) {
    }
}
