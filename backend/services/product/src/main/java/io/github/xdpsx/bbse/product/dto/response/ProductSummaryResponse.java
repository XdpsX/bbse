package io.github.xdpsx.bbse.product.dto.response;

import io.github.xdpsx.bbse.product.model.ProductStatus;
import java.time.Instant;

/** One row of the admin product list. Prices are null while the product has no variants. */
public record ProductSummaryResponse(
        Long id,
        String name,
        String slug,
        ProductStatus status,
        String categoryName,
        String brandName,
        long variantCount,
        Long minPriceVnd,
        Long maxPriceVnd,
        Instant updatedAt) {
}
