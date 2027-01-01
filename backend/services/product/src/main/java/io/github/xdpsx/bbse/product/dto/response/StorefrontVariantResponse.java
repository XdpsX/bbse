package io.github.xdpsx.bbse.product.dto.response;

import io.github.xdpsx.bbse.product.model.ProductVariant;
import java.util.List;

public record StorefrontVariantResponse(Long id, String sku, long priceVnd, List<Long> optionIds) {

    public static StorefrontVariantResponse from(ProductVariant variant) {
        return new StorefrontVariantResponse(
                variant.getId(), variant.getSku(), variant.getPriceVnd(), variant.getOptionIds());
    }
}
