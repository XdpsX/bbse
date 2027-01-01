package io.github.xdpsx.bbse.product.service;

import io.github.xdpsx.bbse.product.dto.request.CreateBrandRequest;
import io.github.xdpsx.bbse.product.dto.request.UpdateBrandRequest;
import io.github.xdpsx.bbse.product.dto.response.BrandResponse;
import io.github.xdpsx.bbse.product.dto.response.PageResponse;

/** Manages the brands a product can belong to. */
public interface BrandService {

    /** Lists brands by name. Finds text in the name; an empty text matches every brand. */
    PageResponse<BrandResponse> list(String search, int page, int size);

    BrandResponse get(Long brandId);

    /** Creates a brand. No other brand may use the slug. */
    BrandResponse create(CreateBrandRequest request);

    /**
     * Replaces the name, slug and SEO texts. No other brand may use the slug.
     * Fails if the version is not the current one.
     */
    BrandResponse update(Long brandId, UpdateBrandRequest request);

    /** Deletes a brand that no product uses. */
    void delete(Long brandId);
}
