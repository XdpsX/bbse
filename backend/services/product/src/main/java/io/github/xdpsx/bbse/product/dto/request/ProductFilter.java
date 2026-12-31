package io.github.xdpsx.bbse.product.dto.request;

import io.github.xdpsx.bbse.product.model.ProductStatus;

/** Narrows the admin product list. Null means any. A category also matches the categories below it. */
public record ProductFilter(String name, ProductStatus status, Long categoryId, Long brandId) {
}
