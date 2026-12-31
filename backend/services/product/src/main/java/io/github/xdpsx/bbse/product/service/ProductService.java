package io.github.xdpsx.bbse.product.service;

import io.github.xdpsx.bbse.product.dto.request.CreateOptionGroupRequest;
import io.github.xdpsx.bbse.product.dto.request.CreateProductRequest;
import io.github.xdpsx.bbse.product.dto.request.CreateVariantsRequest;
import io.github.xdpsx.bbse.product.dto.response.OptionGroupResponse;
import io.github.xdpsx.bbse.product.dto.response.ProductResponse;
import io.github.xdpsx.bbse.product.dto.response.StorefrontProductResponse;
import io.github.xdpsx.bbse.product.dto.response.VariantResponse;
import java.util.List;

/** Manages products together with their options and variants. */
public interface ProductService {

    /** Creates a draft without options or variants. The slug must not be taken. */
    ProductResponse create(CreateProductRequest request);

    /**
     * Adds a kind of choice, such as colour, with its options.
     * A product has at most three groups, and none can be added once it has variants.
     */
    OptionGroupResponse addOptionGroup(Long productId, CreateOptionGroupRequest request);

    /**
     * Adds variants and saves all of them or none.
     * Each variant chooses one option from every group. SKUs are stored in upper case and are unique across products.
     */
    List<VariantResponse> addVariants(Long productId, CreateVariantsRequest request);

    /** Puts a product on sale. Does nothing if it already is. */
    void publish(Long productId);

    /** Turns a product back into a draft. Does nothing if it already is one. */
    void unpublish(Long productId);

    /** Returns a product in any status, for the admin. */
    ProductResponse get(Long productId);

    /** Returns a product for the customer. Drafts and products without variants count as not found. */
    StorefrontProductResponse getForStorefront(String slug);
}
