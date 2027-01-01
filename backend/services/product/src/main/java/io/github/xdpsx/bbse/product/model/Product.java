package io.github.xdpsx.bbse.product.model;

import io.github.xdpsx.bbse.product.exception.ApiException;
import io.github.xdpsx.bbse.product.exception.ErrorCode;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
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
public class Product extends Editable {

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

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id")
    private Category category;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "brand_id")
    private Brand brand;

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

    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("position")
    private List<ProductOptionGroup> optionGroups = new ArrayList<>();

    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, orphanRemoval = true)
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

    /** Files the product under a category and a brand. Either can be null. */
    public void classify(Category newCategory, Brand newBrand) {
        this.category = newCategory;
        this.brand = newBrand;
    }

    public ProductOptionGroup addOptionGroup(String groupName, List<String> optionNames) {
        rejectGroupChangeWithVariants();
        if (optionGroups.size() >= MAX_OPTION_GROUPS) {
            throw new ApiException(ErrorCode.TOO_MANY_OPTION_GROUPS, Map.of("max", MAX_OPTION_GROUPS));
        }
        rejectTakenGroupName(groupName, null);
        // Deleted groups leave gaps, so counting them could repeat a position.
        int position = optionGroups.isEmpty() ? 0 : optionGroups.getLast().getPosition() + 1;
        ProductOptionGroup group = new ProductOptionGroup(this, groupName, position, optionNames);
        optionGroups.add(group);
        return group;
    }

    public ProductOptionGroup renameOptionGroup(Long groupId, String groupName) {
        ProductOptionGroup group = findOptionGroup(groupId);
        rejectTakenGroupName(groupName, group);
        group.setName(groupName);
        return group;
    }

    public void removeOptionGroup(Long groupId) {
        ProductOptionGroup group = findOptionGroup(groupId);
        rejectGroupChangeWithVariants();
        optionGroups.remove(group);
    }

    public ProductOptionGroup addOption(Long groupId, String optionName) {
        ProductOptionGroup group = findOptionGroup(groupId);
        group.addOption(optionName);
        return group;
    }

    public ProductOptionGroup renameOption(Long groupId, Long optionId, String optionName) {
        ProductOptionGroup group = findOptionGroup(groupId);
        group.renameOption(optionId, optionName);
        return group;
    }

    public void removeOption(Long groupId, Long optionId) {
        ProductOptionGroup group = findOptionGroup(groupId);
        long variantCount = variants.stream().filter(variant -> variant.getOptionIds().contains(optionId)).count();
        if (variantCount > 0) {
            throw new ApiException(ErrorCode.OPTION_IN_USE, Map.of("count", variantCount));
        }
        group.removeOption(optionId);
    }

    private ProductOptionGroup findOptionGroup(Long groupId) {
        return optionGroups.stream()
                .filter(group -> group.getId().equals(groupId))
                .findFirst()
                .orElseThrow(() -> new ApiException(ErrorCode.OPTION_GROUP_NOT_FOUND, Map.of("id", groupId)));
    }

    /** Every variant has one option from every group, so another set of groups would make them all wrong. */
    private void rejectGroupChangeWithVariants() {
        if (!variants.isEmpty()) {
            throw new ApiException(ErrorCode.PRODUCT_HAS_VARIANTS);
        }
    }

    private void rejectTakenGroupName(String groupName, ProductOptionGroup renamed) {
        if (optionGroups.stream()
                .anyMatch(group -> group != renamed && group.getName().equalsIgnoreCase(groupName))) {
            throw new ApiException(ErrorCode.OPTION_GROUP_ALREADY_EXISTS, Map.of("name", groupName));
        }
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

    public ProductVariant updateVariant(Long variantId, int openedVersion, String sku, long priceVnd) {
        ProductVariant variant = findVariant(variantId);
        variant.startEdit(openedVersion);
        variant.updateDetails(sku, priceVnd);
        return variant;
    }

    public void removeVariant(Long variantId) {
        ProductVariant variant = findVariant(variantId);
        if (status == ProductStatus.PUBLISHED && variants.size() == 1) {
            throw new ApiException(ErrorCode.LAST_VARIANT_ON_SALE);
        }
        variants.remove(variant);
    }

    private ProductVariant findVariant(Long variantId) {
        return variants.stream()
                .filter(variant -> variant.getId().equals(variantId))
                .findFirst()
                .orElseThrow(() -> new ApiException(ErrorCode.VARIANT_NOT_FOUND, Map.of("id", variantId)));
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
