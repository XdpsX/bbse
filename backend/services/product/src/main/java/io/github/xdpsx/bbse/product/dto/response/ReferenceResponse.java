package io.github.xdpsx.bbse.product.dto.response;

import io.github.xdpsx.bbse.product.model.Brand;
import io.github.xdpsx.bbse.product.model.Category;

/** The category or brand of a product: enough to show it and link to it. */
public record ReferenceResponse(Long id, String name, String slug) {

    public static ReferenceResponse from(Category category) {
        return category == null
                ? null
                : new ReferenceResponse(category.getId(), category.getName(), category.getSlug());
    }

    public static ReferenceResponse from(Brand brand) {
        return brand == null ? null : new ReferenceResponse(brand.getId(), brand.getName(), brand.getSlug());
    }
}
