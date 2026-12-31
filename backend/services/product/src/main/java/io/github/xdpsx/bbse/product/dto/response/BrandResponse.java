package io.github.xdpsx.bbse.product.dto.response;

import io.github.xdpsx.bbse.product.model.Brand;
import java.time.Instant;

public record BrandResponse(Long id, String name, String slug, Instant updatedAt) {

    public static BrandResponse from(Brand brand) {
        return new BrandResponse(brand.getId(), brand.getName(), brand.getSlug(), brand.getUpdatedAt());
    }
}
