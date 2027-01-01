package io.github.xdpsx.bbse.product.service.impl;

import static io.github.xdpsx.bbse.product.util.Texts.blankToNull;

import io.github.xdpsx.bbse.product.dto.request.ArrangeCategoriesRequest;
import io.github.xdpsx.bbse.product.dto.request.ArrangeCategoriesRequest.Place;
import io.github.xdpsx.bbse.product.dto.request.CreateCategoryRequest;
import io.github.xdpsx.bbse.product.dto.request.UpdateCategoryRequest;
import io.github.xdpsx.bbse.product.dto.response.CategoryResponse;
import io.github.xdpsx.bbse.product.exception.ApiException;
import io.github.xdpsx.bbse.product.exception.ErrorCode;
import io.github.xdpsx.bbse.product.model.Category;
import io.github.xdpsx.bbse.product.repository.CategoryRepository;
import io.github.xdpsx.bbse.product.repository.ProductRepository;
import io.github.xdpsx.bbse.product.service.CategoryService;
import java.util.ArrayDeque;
import java.util.Comparator;
import java.util.Deque;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.function.Function;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class CategoryServiceImpl implements CategoryService {

    /** Stands for the missing parent of the categories at the top. Real IDs start at 1. */
    private static final Long TOP = 0L;

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;

    @Override
    @Transactional(readOnly = true)
    public List<CategoryResponse> list() {
        return categoryRepository.findAllInOrder().stream().map(CategoryResponse::from).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public CategoryResponse get(Long categoryId) {
        return CategoryResponse.from(
                categoryRepository.findById(categoryId).orElseThrow(() -> categoryNotFound(categoryId)));
    }

    @Override
    public CategoryResponse create(CreateCategoryRequest request) {
        if (categoryRepository.existsBySlug(request.slug())) {
            throw slugAlreadyExists(request.slug());
        }
        Category parent = request.parentId() == null
                ? null
                : categoryRepository.findByIdForUse(request.parentId())
                        .orElseThrow(() -> categoryNotFound(request.parentId()));
        Category category = new Category(
                parent,
                categoryRepository.findNextPosition(request.parentId()),
                request.visible(),
                request.name().strip(),
                request.slug(),
                blankToNull(request.seoTitle()),
                blankToNull(request.seoDescription()));
        return CategoryResponse.from(categoryRepository.saveAndFlush(category));
    }

    @Override
    public CategoryResponse update(Long categoryId, UpdateCategoryRequest request) {
        Map<Long, Category> categories = categoryRepository.findAllForUpdate().stream()
                .collect(Collectors.toMap(Category::getId, Function.identity()));
        Category category = require(categories, categoryId);
        category.startEdit(request.version());
        if (categoryRepository.existsBySlugAndIdNot(request.slug(), categoryId)) {
            throw slugAlreadyExists(request.slug());
        }
        Category parent = request.parentId() == null ? null : require(categories, request.parentId());
        if (!Objects.equals(category.parentId(), request.parentId())) {
            category.moveTo(parent, categoryRepository.findNextPosition(request.parentId()));
        }
        category.updateDetails(
                request.visible(),
                request.name().strip(),
                request.slug(),
                blankToNull(request.seoTitle()),
                blankToNull(request.seoDescription()));
        categoryRepository.flush();
        return CategoryResponse.from(category);
    }

    @Override
    public void arrange(ArrangeCategoriesRequest request) {
        List<Category> categories = categoryRepository.findAllForUpdate();
        List<Place> current = categories.stream()
                .sorted(Comparator.comparing(Category::getPosition).thenComparing(Category::getId))
                .map(category -> new Place(category.getId(), category.parentId()))
                .toList();
        Map<Long, List<Long>> childIds = childIdsByParent(request.after());
        if (!childIdsByParent(request.before()).equals(childIdsByParent(current))
                || !sortedIds(request.after()).equals(sortedIds(current))) {
            throw new ApiException(ErrorCode.CATEGORY_TREE_CHANGED);
        }

        Map<Long, Category> byId = categories.stream()
                .collect(Collectors.toMap(Category::getId, Function.identity()));
        int placed = 0;
        Deque<Long> parentIds = new ArrayDeque<>();
        parentIds.add(TOP);
        while (!parentIds.isEmpty()) {
            Long parentId = parentIds.remove();
            List<Long> ids = childIds.getOrDefault(parentId, List.of());
            for (int position = 0; position < ids.size(); position++) {
                byId.get(ids.get(position)).place(byId.get(parentId), position);
            }
            parentIds.addAll(ids);
            placed += ids.size();
        }
        // Whatever the walk from the top does not reach is in a loop or under an unknown parent.
        if (placed < categories.size()) {
            throw new ApiException(ErrorCode.CATEGORY_CYCLE);
        }
        categoryRepository.flush();
    }

    /** The key for categories at the top is {@link #TOP}. */
    private static Map<Long, List<Long>> childIdsByParent(List<Place> places) {
        return places.stream().collect(Collectors.groupingBy(
                place -> place.parentId() == null ? TOP : place.parentId(),
                Collectors.mapping(Place::id, Collectors.toList())));
    }

    private static List<Long> sortedIds(List<Place> places) {
        return places.stream().map(Place::id).sorted().toList();
    }

    @Override
    public void delete(Long categoryId) {
        Category category =
                categoryRepository.findByIdForUpdate(categoryId).orElseThrow(() -> categoryNotFound(categoryId));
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
