package io.github.xdpsx.bbse.product.service;

import io.github.xdpsx.bbse.product.dto.request.CreateOptionGroupRequest;
import io.github.xdpsx.bbse.product.dto.request.CreateProductRequest;
import io.github.xdpsx.bbse.product.dto.request.CreateVariantsRequest;
import io.github.xdpsx.bbse.product.dto.request.OptionNameRequest;
import io.github.xdpsx.bbse.product.dto.request.ProductFilter;
import io.github.xdpsx.bbse.product.dto.request.UpdateProductRequest;
import io.github.xdpsx.bbse.product.dto.request.UpdateVariantRequest;
import io.github.xdpsx.bbse.product.dto.response.OptionGroupResponse;
import io.github.xdpsx.bbse.product.dto.response.PageResponse;
import io.github.xdpsx.bbse.product.dto.response.ProductResponse;
import io.github.xdpsx.bbse.product.dto.response.ProductSummaryResponse;
import io.github.xdpsx.bbse.product.dto.response.StorefrontProductResponse;
import io.github.xdpsx.bbse.product.dto.response.VariantResponse;
import io.github.xdpsx.bbse.product.dto.response.VariantSummaryResponse;
import java.util.List;

/** Manages products together with their options and variants. */
public interface ProductService {

    /**
     * Creates a draft without options or variants. The slug must not be taken.
     * The description is HTML, and only basic formatting is kept.
     */
    ProductResponse create(CreateProductRequest request);

    /**
     * Replaces the name, slug, description, category, brand and SEO texts.
     * No other product may use the slug. Fails if the version is not the current one.
     */
    ProductResponse update(Long productId, UpdateProductRequest request);

    /** Deletes a product with its options and variants. Their SKUs can then be used again. */
    void delete(Long productId);

    /**
     * Adds a kind of choice, such as colour, with its options.
     * A product has at most three groups, and none can be added once it has variants.
     */
    OptionGroupResponse addOptionGroup(Long productId, CreateOptionGroupRequest request);

    /** Renames an option group. Variants keep their options. */
    OptionGroupResponse renameOptionGroup(Long productId, Long groupId, OptionNameRequest request);

    /** Deletes an option group with its options. The product must have no variants. */
    void deleteOptionGroup(Long productId, Long groupId);

    /** Adds an option at the end of a group and returns the group. Creates no variants. */
    OptionGroupResponse addOption(Long productId, Long groupId, OptionNameRequest request);

    /** Renames an option and returns its group. Variants with this option keep it. */
    OptionGroupResponse renameOption(Long productId, Long groupId, Long optionId, OptionNameRequest request);

    /** Deletes an option that no variant uses. The last option of a group can only go with its group. */
    void deleteOption(Long productId, Long groupId, Long optionId);

    /**
     * Adds variants and saves all of them or none.
     * Each variant chooses one option from every group. SKUs are stored in upper case and are unique across products.
     */
    List<VariantResponse> addVariants(Long productId, CreateVariantsRequest request);

    /** Changes the SKU and price, never the options. Fails if the version is not the current one. */
    VariantResponse updateVariant(Long productId, Long variantId, UpdateVariantRequest request);

    /** Deletes a variant. The last one of a published product must stay until the product is unpublished. */
    void deleteVariant(Long productId, Long variantId);

    /** Puts a product on sale. Does nothing if it already is. */
    void publish(Long productId);

    /** Turns a product back into a draft. Does nothing if it already is one. */
    void unpublish(Long productId);

    /** Lists products, newest first. */
    PageResponse<ProductSummaryResponse> list(ProductFilter filter, int page, int size);

    /** Lists the variants of all products, newest first. Finds text in the SKU or the product name. */
    PageResponse<VariantSummaryResponse> listVariants(String search, int page, int size);

    /** Returns a product in any status, for the admin. */
    ProductResponse get(Long productId);

    /** Returns a product for the customer. Drafts and products without variants count as not found. */
    StorefrontProductResponse getForStorefront(String slug);
}
