package io.github.xdpsx.bbse.product.service;

import io.github.xdpsx.bbse.product.dto.request.SaveBrandRequest;
import io.github.xdpsx.bbse.product.dto.response.BrandResponse;
import java.util.List;

/** Manages the brands a product can belong to. */
public interface BrandService {

    /** Lists every brand by name. */
    List<BrandResponse> list();

    BrandResponse get(Long brandId);

    /** Creates a brand. No other brand may use the slug. */
    BrandResponse create(SaveBrandRequest request);

    /** Replaces the name and slug. No other brand may use the slug. */
    BrandResponse update(Long brandId, SaveBrandRequest request);

    /** Deletes a brand that no product uses. */
    void delete(Long brandId);
}
