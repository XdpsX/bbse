package io.github.xdpsx.bbse.product.dto.response;

import io.github.xdpsx.bbse.product.model.ProductVariant;
import java.util.List;

public record VariantResponse(Long id, int version, String sku, long priceVnd, List<Long> optionIds) {

    public static VariantResponse from(ProductVariant variant) {
        return new VariantResponse(
                variant.getId(),
                variant.getVersion(),
                variant.getSku(),
                variant.getPriceVnd(),
                variant.getOptionIds());
    }
}
