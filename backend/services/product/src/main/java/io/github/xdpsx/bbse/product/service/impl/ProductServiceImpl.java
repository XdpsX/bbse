package io.github.xdpsx.bbse.product.service.impl;

import static io.github.xdpsx.bbse.product.util.Texts.blankToNull;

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
import io.github.xdpsx.bbse.product.exception.ApiException;
import io.github.xdpsx.bbse.product.exception.ErrorCode;
import io.github.xdpsx.bbse.product.model.Brand;
import io.github.xdpsx.bbse.product.model.Category;
import io.github.xdpsx.bbse.product.model.Product;
import io.github.xdpsx.bbse.product.model.ProductOptionGroup;
import io.github.xdpsx.bbse.product.model.ProductStatus;
import io.github.xdpsx.bbse.product.model.ProductVariant;
import io.github.xdpsx.bbse.product.repository.BrandRepository;
import io.github.xdpsx.bbse.product.repository.CategoryRepository;
import io.github.xdpsx.bbse.product.repository.ProductRepository;
import io.github.xdpsx.bbse.product.repository.ProductVariantRepository;
import io.github.xdpsx.bbse.product.service.ProductService;
import io.github.xdpsx.bbse.product.util.RichText;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;
    private final ProductVariantRepository variantRepository;
    private final CategoryRepository categoryRepository;
    private final BrandRepository brandRepository;

    @Override
    public ProductResponse create(CreateProductRequest request) {
        if (productRepository.existsBySlug(request.slug())) {
            throw slugAlreadyExists(request.slug());
        }
        Product product = new Product(
                request.name().strip(),
                request.slug(),
                RichText.clean(request.description()),
                blankToNull(request.seoTitle()),
                blankToNull(request.seoDescription()));
        product.classify(findCategory(request.categoryId()), findBrand(request.brandId()));
        return ProductResponse.from(productRepository.saveAndFlush(product));
    }

    @Override
    public ProductResponse update(Long productId, UpdateProductRequest request) {
        Product product = findForUpdate(productId);
        product.startEdit(request.version());
        if (productRepository.existsBySlugAndIdNot(request.slug(), productId)) {
            throw slugAlreadyExists(request.slug());
        }
        product.updateDetails(
                request.name().strip(),
                request.slug(),
                RichText.clean(request.description()),
                blankToNull(request.seoTitle()),
                blankToNull(request.seoDescription()));
        product.classify(findCategory(request.categoryId()), findBrand(request.brandId()));
        productRepository.flush();
        return ProductResponse.from(product);
    }

    private Category findCategory(Long categoryId) {
        return categoryId == null
                ? null
                : categoryRepository.findByIdForUse(categoryId).orElseThrow(() ->
                        new ApiException(ErrorCode.CATEGORY_NOT_FOUND, Map.of("id", categoryId)));
    }

    private Brand findBrand(Long brandId) {
        return brandId == null
                ? null
                : brandRepository.findByIdForUse(brandId).orElseThrow(() ->
                        new ApiException(ErrorCode.BRAND_NOT_FOUND, Map.of("id", brandId)));
    }

    @Override
    public void delete(Long productId) {
        productRepository.delete(findForUpdate(productId));
    }

    @Override
    public OptionGroupResponse addOptionGroup(Long productId, CreateOptionGroupRequest request) {
        Product product = findForUpdate(productId);
        List<String> optionNames = request.options().stream().map(String::strip).toList();
        ProductOptionGroup group = product.addOptionGroup(request.name().strip(), optionNames);
        productRepository.flush();
        return OptionGroupResponse.from(group);
    }

    @Override
    public OptionGroupResponse renameOptionGroup(Long productId, Long groupId, OptionNameRequest request) {
        return OptionGroupResponse.from(
                findForUpdate(productId).renameOptionGroup(groupId, request.name().strip()));
    }

    @Override
    public void deleteOptionGroup(Long productId, Long groupId) {
        findForUpdate(productId).removeOptionGroup(groupId);
    }

    @Override
    public OptionGroupResponse addOption(Long productId, Long groupId, OptionNameRequest request) {
        ProductOptionGroup group = findForUpdate(productId).addOption(groupId, request.name().strip());
        productRepository.flush();
        return OptionGroupResponse.from(group);
    }

    @Override
    public OptionGroupResponse renameOption(
            Long productId, Long groupId, Long optionId, OptionNameRequest request) {
        return OptionGroupResponse.from(
                findForUpdate(productId).renameOption(groupId, optionId, request.name().strip()));
    }

    @Override
    public void deleteOption(Long productId, Long groupId, Long optionId) {
        findForUpdate(productId).removeOption(groupId, optionId);
    }

    @Override
    public List<VariantResponse> addVariants(Long productId, CreateVariantsRequest request) {
        Product product = findForUpdate(productId);
        rejectTakenSkus(request.variants());
        List<ProductVariant> added = request.variants().stream()
                .map(item -> product.addVariant(normalizeSku(item.sku()), item.priceVnd(), item.optionIds()))
                .toList();
        productRepository.flush();
        return added.stream().map(VariantResponse::from).toList();
    }

    private void rejectTakenSkus(List<CreateVariantsRequest.Item> items) {
        Set<String> skus = new HashSet<>();
        for (CreateVariantsRequest.Item item : items) {
            String sku = normalizeSku(item.sku());
            if (!skus.add(sku)) {
                throw new ApiException(ErrorCode.DUPLICATE_SKU, Map.of("sku", sku));
            }
        }
        List<String> existingSkus = variantRepository.findExistingSkus(skus);
        if (!existingSkus.isEmpty()) {
            throw new ApiException(ErrorCode.SKU_ALREADY_EXISTS, Map.of("skus", existingSkus));
        }
    }

    @Override
    public VariantResponse updateVariant(Long productId, Long variantId, UpdateVariantRequest request) {
        Product product = findForUpdate(productId);
        String sku = normalizeSku(request.sku());
        if (variantRepository.existsBySkuAndIdNot(sku, variantId)) {
            throw new ApiException(ErrorCode.SKU_ALREADY_EXISTS, Map.of("skus", List.of(sku)));
        }
        ProductVariant variant = product.updateVariant(variantId, request.version(), sku, request.priceVnd());
        productRepository.flush();
        return VariantResponse.from(variant);
    }

    @Override
    public void deleteVariant(Long productId, Long variantId) {
        findForUpdate(productId).removeVariant(variantId);
    }

    @Override
    public void publish(Long productId) {
        findForUpdate(productId).publish();
    }

    @Override
    public void unpublish(Long productId) {
        findForUpdate(productId).unpublish();
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<ProductSummaryResponse> list(ProductFilter filter, int page, int size) {
        boolean inCategories = filter.categoryId() != null;
        return PageResponse.from(productRepository.findSummaries(
                filter.name().strip(),
                filter.status(),
                filter.brandId(),
                inCategories,
                inCategories ? categoryRepository.findIdsInTree(filter.categoryId()) : List.of(),
                PageRequest.of(page, size)));
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<VariantSummaryResponse> listVariants(String search, int page, int size) {
        return PageResponse.from(variantRepository
                .findBySkuOrProductNameContaining(search.strip(), PageRequest.of(page, size))
                .map(VariantSummaryResponse::from));
    }

    @Override
    @Transactional(readOnly = true)
    public ProductResponse get(Long productId) {
        return ProductResponse.from(find(productId));
    }

    @Override
    @Transactional(readOnly = true)
    public StorefrontProductResponse getForStorefront(String slug) {
        return productRepository.findBySlugAndStatusAndVariantsIsNotEmpty(slug, ProductStatus.PUBLISHED)
                .map(StorefrontProductResponse::from)
                .orElseThrow(() -> new ApiException(ErrorCode.PRODUCT_NOT_FOUND, Map.of("slug", slug)));
    }

    private Product find(Long productId) {
        return productRepository.findById(productId).orElseThrow(() -> productNotFound(productId));
    }

    private Product findForUpdate(Long productId) {
        return productRepository.findByIdForUpdate(productId).orElseThrow(() -> productNotFound(productId));
    }

    private static ApiException productNotFound(Long productId) {
        return new ApiException(ErrorCode.PRODUCT_NOT_FOUND, Map.of("id", productId));
    }

    private static ApiException slugAlreadyExists(String slug) {
        return new ApiException(ErrorCode.SLUG_ALREADY_EXISTS, Map.of("slug", slug));
    }

    private static String normalizeSku(String sku) {
        return sku.strip().toUpperCase(Locale.ROOT);
    }
}
