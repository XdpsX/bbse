package io.github.xdpsx.bbse.product.service.impl;

import io.github.xdpsx.bbse.product.dto.request.SaveBrandRequest;
import io.github.xdpsx.bbse.product.dto.response.BrandResponse;
import io.github.xdpsx.bbse.product.exception.ApiException;
import io.github.xdpsx.bbse.product.exception.ErrorCode;
import io.github.xdpsx.bbse.product.model.Brand;
import io.github.xdpsx.bbse.product.repository.BrandRepository;
import io.github.xdpsx.bbse.product.repository.ProductRepository;
import io.github.xdpsx.bbse.product.service.BrandService;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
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
    public List<BrandResponse> list() {
        return brandRepository.findAllByName().stream().map(BrandResponse::from).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public BrandResponse get(Long brandId) {
        return BrandResponse.from(find(brandId));
    }

    @Override
    public BrandResponse create(SaveBrandRequest request) {
        if (brandRepository.existsBySlug(request.slug())) {
            throw slugAlreadyExists(request.slug());
        }
        return BrandResponse.from(brandRepository.saveAndFlush(new Brand(request.name().strip(), request.slug())));
    }

    @Override
    public BrandResponse update(Long brandId, SaveBrandRequest request) {
        Brand brand = find(brandId);
        if (brandRepository.existsBySlugAndIdNot(request.slug(), brandId)) {
            throw slugAlreadyExists(request.slug());
        }
        brand.updateDetails(request.name().strip(), request.slug());
        brandRepository.flush();
        return BrandResponse.from(brand);
    }

    @Override
    public void delete(Long brandId) {
        Brand brand = find(brandId);
        long productCount = productRepository.countByBrandId(brandId);
        if (productCount > 0) {
            throw new ApiException(ErrorCode.BRAND_IN_USE, Map.of("count", productCount));
        }
        brandRepository.delete(brand);
        brandRepository.flush();
    }

    private Brand find(Long brandId) {
        return brandRepository.findById(brandId)
                .orElseThrow(() -> new ApiException(ErrorCode.BRAND_NOT_FOUND, Map.of("id", brandId)));
    }

    private static ApiException slugAlreadyExists(String slug) {
        return new ApiException(ErrorCode.SLUG_ALREADY_EXISTS, Map.of("slug", slug));
    }
}
