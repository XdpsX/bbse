package io.github.xdpsx.bbse.product.dto.response;

import io.github.xdpsx.bbse.product.model.Product;
import io.github.xdpsx.bbse.product.model.ProductStatus;
import java.time.Instant;
import java.util.List;

/** What the admin sees. */
public record ProductResponse(
        Long id,
        int version,
        String name,
        String slug,
        String description,
        ProductStatus status,
        ReferenceResponse category,
        ReferenceResponse brand,
        String seoTitle,
        String seoDescription,
        Instant createdAt,
        Instant updatedAt,
        List<OptionGroupResponse> optionGroups,
        List<VariantResponse> variants) {

    public static ProductResponse from(Product product) {
        return new ProductResponse(
                product.getId(),
                product.getVersion(),
                product.getName(),
                product.getSlug(),
                product.getDescription(),
                product.getStatus(),
                ReferenceResponse.from(product.getCategory()),
                ReferenceResponse.from(product.getBrand()),
                product.getSeoTitle(),
                product.getSeoDescription(),
                product.getCreatedAt(),
                product.getUpdatedAt(),
                product.getOptionGroups().stream().map(OptionGroupResponse::from).toList(),
                product.getVariants().stream().map(VariantResponse::from).toList());
    }
}
