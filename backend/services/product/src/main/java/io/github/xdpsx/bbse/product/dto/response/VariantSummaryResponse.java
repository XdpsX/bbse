package io.github.xdpsx.bbse.product.dto.response;

import io.github.xdpsx.bbse.product.model.Product;
import io.github.xdpsx.bbse.product.model.ProductOption;
import io.github.xdpsx.bbse.product.model.ProductStatus;
import io.github.xdpsx.bbse.product.model.ProductVariant;
import java.time.Instant;
import java.util.List;

/** One row of the admin variant list. Option names follow the order of the option groups. */
public record VariantSummaryResponse(
        Long id,
        String sku,
        long priceVnd,
        List<String> optionNames,
        Long productId,
        String productName,
        ProductStatus productStatus,
        Instant updatedAt) {

    public static VariantSummaryResponse from(ProductVariant variant) {
        Product product = variant.getProduct();
        List<Long> optionIds = variant.getOptionIds();
        return new VariantSummaryResponse(
                variant.getId(),
                variant.getSku(),
                variant.getPriceVnd(),
                product.getOptionGroups().stream()
                        .flatMap(group -> group.getOptions().stream())
                        .filter(option -> optionIds.contains(option.getId()))
                        .map(ProductOption::getName)
                        .toList(),
                product.getId(),
                product.getName(),
                product.getStatus(),
                variant.getUpdatedAt());
    }
}
