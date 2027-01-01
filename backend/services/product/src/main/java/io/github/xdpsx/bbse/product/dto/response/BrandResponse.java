package io.github.xdpsx.bbse.product.dto.response;

import io.github.xdpsx.bbse.product.model.Brand;
import java.time.Instant;

public record BrandResponse(
        Long id,
        int version,
        String name,
        String slug,
        String seoTitle,
        String seoDescription,
        Instant updatedAt) {

    public static BrandResponse from(Brand brand) {
        return new BrandResponse(
                brand.getId(),
                brand.getVersion(),
                brand.getName(),
                brand.getSlug(),
                brand.getSeoTitle(),
                brand.getSeoDescription(),
                brand.getUpdatedAt());
    }
}
