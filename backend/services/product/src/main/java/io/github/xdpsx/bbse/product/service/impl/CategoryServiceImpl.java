package io.github.xdpsx.bbse.product.service.impl;

import static io.github.xdpsx.bbse.product.util.Texts.blankToNull;

import io.github.xdpsx.bbse.product.dto.request.SaveCategoryRequest;
import io.github.xdpsx.bbse.product.dto.response.CategoryResponse;
import io.github.xdpsx.bbse.product.exception.ApiException;
import io.github.xdpsx.bbse.product.exception.ErrorCode;
import io.github.xdpsx.bbse.product.model.Category;
import io.github.xdpsx.bbse.product.repository.CategoryRepository;
import io.github.xdpsx.bbse.product.repository.ProductRepository;
import io.github.xdpsx.bbse.product.service.CategoryService;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class CategoryServiceImpl implements CategoryService {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;

    @Override
    @Transactional(readOnly = true)
    public List<CategoryResponse> list() {
        return categoryRepository.findAllByName().stream().map(CategoryResponse::from).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public CategoryResponse get(Long categoryId) {
        return CategoryResponse.from(
                categoryRepository.findById(categoryId).orElseThrow(() -> categoryNotFound(categoryId)));
    }

    @Override
    public CategoryResponse create(SaveCategoryRequest request) {
        if (categoryRepository.existsBySlug(request.slug())) {
            throw slugAlreadyExists(request.slug());
        }
        Category parent = request.parentId() == null
                ? null
                : categoryRepository.findByIdForUse(request.parentId())
                        .orElseThrow(() -> categoryNotFound(request.parentId()));
        Category category = new Category(
                parent,
                request.name().strip(),
                request.slug(),
                blankToNull(request.seoTitle()),
                blankToNull(request.seoDescription()));
        return CategoryResponse.from(categoryRepository.saveAndFlush(category));
    }

    @Override
    public CategoryResponse update(Long categoryId, SaveCategoryRequest request) {
        Map<Long, Category> categories = categoryRepository.findAllForUpdate().stream()
                .collect(Collectors.toMap(Category::getId, Function.identity()));
        Category category = require(categories, categoryId);
        if (categoryRepository.existsBySlugAndIdNot(request.slug(), categoryId)) {
            throw slugAlreadyExists(request.slug());
        }
        category.moveTo(request.parentId() == null ? null : require(categories, request.parentId()));
        category.updateDetails(
                request.name().strip(),
                request.slug(),
                blankToNull(request.seoTitle()),
                blankToNull(request.seoDescription()));
        categoryRepository.flush();
        return CategoryResponse.from(category);
    }

    @Override
    public void delete(Long categoryId) {
        Category category =
                categoryRepository.findById(categoryId).orElseThrow(() -> categoryNotFound(categoryId));
        if (categoryRepository.existsByParentId(categoryId)) {
            throw new ApiException(ErrorCode.CATEGORY_HAS_CHILDREN);
        }
        long productCount = productRepository.countByCategoryId(categoryId);
        if (productCount > 0) {
            throw new ApiException(ErrorCode.CATEGORY_IN_USE, Map.of("count", productCount));
        }
        categoryRepository.delete(category);
        categoryRepository.flush();
    }

    private static Category require(Map<Long, Category> categories, Long categoryId) {
        Category category = categories.get(categoryId);
        if (category == null) {
            throw categoryNotFound(categoryId);
        }
        return category;
    }

    private static ApiException categoryNotFound(Long categoryId) {
        return new ApiException(ErrorCode.CATEGORY_NOT_FOUND, Map.of("id", categoryId));
    }

    private static ApiException slugAlreadyExists(String slug) {
        return new ApiException(ErrorCode.SLUG_ALREADY_EXISTS, Map.of("slug", slug));
    }
}
