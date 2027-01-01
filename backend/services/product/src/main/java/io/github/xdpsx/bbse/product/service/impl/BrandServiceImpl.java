package io.github.xdpsx.bbse.product.service.impl;

import static io.github.xdpsx.bbse.product.util.Texts.blankToNull;

import io.github.xdpsx.bbse.product.dto.request.CreateBrandRequest;
import io.github.xdpsx.bbse.product.dto.request.UpdateBrandRequest;
import io.github.xdpsx.bbse.product.dto.response.BrandResponse;
import io.github.xdpsx.bbse.product.dto.response.PageResponse;
import io.github.xdpsx.bbse.product.exception.ApiException;
import io.github.xdpsx.bbse.product.exception.ErrorCode;
import io.github.xdpsx.bbse.product.model.Brand;
import io.github.xdpsx.bbse.product.repository.BrandRepository;
import io.github.xdpsx.bbse.product.repository.ProductRepository;
import io.github.xdpsx.bbse.product.service.BrandService;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class BrandServiceImpl implements BrandService {

    private final BrandRepository brandRepository;
    private final ProductRepository productRepository;

    @Override
    @Transactional(readOnly = true)
    public PageResponse<BrandResponse> list(String search, int page, int size) {
        return PageResponse.from(brandRepository
                .findByNameContaining(search.strip(), PageRequest.of(page, size))
                .map(BrandResponse::from));
    }

    @Override
    @Transactional(readOnly = true)
    public BrandResponse get(Long brandId) {
        return BrandResponse.from(brandRepository.findById(brandId).orElseThrow(() -> brandNotFound(brandId)));
    }

    @Override
    public BrandResponse create(CreateBrandRequest request) {
        if (brandRepository.existsBySlug(request.slug())) {
            throw slugAlreadyExists(request.slug());
        }
        Brand brand = new Brand(
                request.name().strip(),
                request.slug(),
                blankToNull(request.seoTitle()),
                blankToNull(request.seoDescription()));
        return BrandResponse.from(brandRepository.saveAndFlush(brand));
    }

    @Override
    public BrandResponse update(Long brandId, UpdateBrandRequest request) {
        Brand brand = findForUpdate(brandId);
        brand.startEdit(request.version());
        if (brandRepository.existsBySlugAndIdNot(request.slug(), brandId)) {
            throw slugAlreadyExists(request.slug());
        }
        brand.updateDetails(
                request.name().strip(),
                request.slug(),
                blankToNull(request.seoTitle()),
                blankToNull(request.seoDescription()));
        brandRepository.flush();
        return BrandResponse.from(brand);
    }

    @Override
    public void delete(Long brandId) {
        Brand brand = findForUpdate(brandId);
        long productCount = productRepository.countByBrandId(brandId);
        if (productCount > 0) {
            throw new ApiException(ErrorCode.BRAND_IN_USE, Map.of("count", productCount));
        }
        brandRepository.delete(brand);
        brandRepository.flush();
    }

    private Brand findForUpdate(Long brandId) {
        return brandRepository.findByIdForUpdate(brandId).orElseThrow(() -> brandNotFound(brandId));
    }

    private static ApiException brandNotFound(Long brandId) {
        return new ApiException(ErrorCode.BRAND_NOT_FOUND, Map.of("id", brandId));
    }

    private static ApiException slugAlreadyExists(String slug) {
        return new ApiException(ErrorCode.SLUG_ALREADY_EXISTS, Map.of("slug", slug));
    }
}
