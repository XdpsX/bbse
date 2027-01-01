package io.github.xdpsx.bbse.product.dto.response;

import io.github.xdpsx.bbse.product.model.Category;
import io.github.xdpsx.bbse.product.model.Product;
import java.util.List;

/** What the customer sees. A hidden category is left out, but its products stay on sale. */
public record StorefrontProductResponse(
        String name,
        String slug,
        String description,
        ReferenceResponse category,
        ReferenceResponse brand,
        String seoTitle,
        String seoDescription,
        List<OptionGroupResponse> optionGroups,
        List<StorefrontVariantResponse> variants) {

    public static StorefrontProductResponse from(Product product) {
        Category category = product.getCategory();
        return new StorefrontProductResponse(
                product.getName(),
                product.getSlug(),
                product.getDescription(),
                category != null && category.isVisibleToCustomers() ? ReferenceResponse.from(category) : null,
                ReferenceResponse.from(product.getBrand()),
                product.getSeoTitle(),
                product.getSeoDescription(),
                product.getOptionGroups().stream().map(OptionGroupResponse::from).toList(),
                product.getVariants().stream().map(StorefrontVariantResponse::from).toList());
    }
}
