package io.github.xdpsx.bbse.product.model;

import io.github.xdpsx.bbse.product.exception.ApiException;
import io.github.xdpsx.bbse.product.exception.ErrorCode;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

/** Describes what is sold. Price and SKU belong to its variants. */
@Entity
@Table(name = "product")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Product {

    public static final int MAX_OPTION_GROUPS = 3;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String slug;

    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ProductStatus status = ProductStatus.DRAFT;

    @Column(name = "seo_title")
    private String seoTitle;

    @Column(name = "seo_description")
    private String seoDescription;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @OneToMany(mappedBy = "product", cascade = CascadeType.PERSIST)
    @OrderBy("position")
    private List<ProductOptionGroup> optionGroups = new ArrayList<>();

    @OneToMany(mappedBy = "product", cascade = CascadeType.PERSIST)
    @OrderBy("id")
    private List<ProductVariant> variants = new ArrayList<>();

    public Product(String name, String slug, String description, String seoTitle, String seoDescription) {
        updateDetails(name, slug, description, seoTitle, seoDescription);
    }

    public void updateDetails(
            String name, String slug, String description, String seoTitle, String seoDescription) {
        this.name = name;
        this.slug = slug;
        this.description = description;
        this.seoTitle = seoTitle;
        this.seoDescription = seoDescription;
    }

    public ProductOptionGroup addOptionGroup(String groupName, List<String> optionNames) {
        if (!variants.isEmpty()) {
            throw new ApiException(ErrorCode.PRODUCT_HAS_VARIANTS);
        }
        if (optionGroups.size() >= MAX_OPTION_GROUPS) {
            throw new ApiException(ErrorCode.TOO_MANY_OPTION_GROUPS, Map.of("max", MAX_OPTION_GROUPS));
        }
        if (optionGroups.stream().anyMatch(group -> group.getName().equalsIgnoreCase(groupName))) {
            throw new ApiException(ErrorCode.OPTION_GROUP_ALREADY_EXISTS, Map.of("name", groupName));
        }
        ProductOptionGroup group = new ProductOptionGroup(this, groupName, optionGroups.size(), optionNames);
        optionGroups.add(group);
        return group;
    }

    public ProductVariant addVariant(String sku, long priceVnd, List<Long> optionIds) {
        ProductVariant variant = new ProductVariant(this, sku, priceVnd, chooseOptions(sku, optionIds));
        for (ProductVariant existing : variants) {
            if (existing.getOptionKey().equals(variant.getOptionKey())) {
                throw duplicateCombination(variant, existing);
            }
        }
        variants.add(variant);
        return variant;
    }

    /** Requires exactly one option from every group of this product. */
    private Map<Long, Long> chooseOptions(String sku, List<Long> optionIds) {
        Map<Long, Long> chosen = new HashMap<>();
        for (Long optionId : optionIds) {
            Long groupId = groupIdOf(sku, optionId);
            if (chosen.putIfAbsent(groupId, optionId) != null) {
                throw new ApiException(ErrorCode.MULTIPLE_OPTIONS_IN_GROUP, Map.of("sku", sku));
            }
        }
        for (ProductOptionGroup group : optionGroups) {
            if (!chosen.containsKey(group.getId())) {
                throw new ApiException(ErrorCode.OPTION_REQUIRED, Map.of("sku", sku, "group", group.getName()));
            }
        }
        return chosen;
    }

    private Long groupIdOf(String sku, Long optionId) {
        return optionGroups.stream()
                .filter(group -> group.getOptions().stream().anyMatch(option -> option.getId().equals(optionId)))
                .map(ProductOptionGroup::getId)
                .findFirst()
                .orElseThrow(() -> new ApiException(
                        ErrorCode.OPTION_NOT_IN_PRODUCT, Map.of("sku", sku, "optionId", optionId)));
    }

    private static ApiException duplicateCombination(ProductVariant variant, ProductVariant existing) {
        // An unsaved variant can only come from the same request, so the request itself is wrong.
        ErrorCode code = existing.getId() == null
                ? ErrorCode.DUPLICATE_VARIANT_OPTIONS
                : ErrorCode.VARIANT_OPTIONS_ALREADY_EXIST;
        return new ApiException(code, Map.of("skus", List.of(existing.getSku(), variant.getSku())));
    }

    public void publish() {
        status = ProductStatus.PUBLISHED;
    }

    public void unpublish() {
        status = ProductStatus.DRAFT;
    }

    public List<ProductOptionGroup> getOptionGroups() {
        return Collections.unmodifiableList(optionGroups);
    }

    public List<ProductVariant> getVariants() {
        return Collections.unmodifiableList(variants);
    }
}
