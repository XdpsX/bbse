package io.github.xdpsx.bbse.product.dto.response;

import io.github.xdpsx.bbse.product.model.Product;
import java.util.List;

/** What the customer sees. */
public record StorefrontProductResponse(
        String name,
        String slug,
        String description,
        String seoTitle,
        String seoDescription,
        List<OptionGroupResponse> optionGroups,
        List<VariantResponse> variants) {

    public static StorefrontProductResponse from(Product product) {
        return new StorefrontProductResponse(
                product.getName(),
                product.getSlug(),
                product.getDescription(),
                product.getSeoTitle(),
                product.getSeoDescription(),
                product.getOptionGroups().stream().map(OptionGroupResponse::from).toList(),
                product.getVariants().stream().map(VariantResponse::from).toList());
    }
}
