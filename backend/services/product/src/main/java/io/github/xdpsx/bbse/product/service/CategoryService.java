package io.github.xdpsx.bbse.product.service;

import io.github.xdpsx.bbse.product.dto.request.ArrangeCategoriesRequest;
import io.github.xdpsx.bbse.product.dto.request.CreateCategoryRequest;
import io.github.xdpsx.bbse.product.dto.request.UpdateCategoryRequest;
import io.github.xdpsx.bbse.product.dto.response.CategoryResponse;
import java.util.List;

/** Manages the category tree. */
public interface CategoryService {

    /**
     * Lists every category. Each has the ID of its parent, from which the client builds the tree.
     * Categories with the same parent are in the order they are shown.
     */
    List<CategoryResponse> list();

    CategoryResponse get(Long categoryId);

    /** Creates a category, last at the top or last under a parent. No other category may use the slug. */
    CategoryResponse create(CreateCategoryRequest request);

    /**
     * Replaces every field. Changing the parent moves the category together with those below it,
     * and puts it last there. Fails if the version is not the current one.
     */
    CategoryResponse update(Long categoryId, UpdateCategoryRequest request);

    /** Changes the parent and order of any number of categories at once. Fails if the tree changed meanwhile. */
    void arrange(ArrangeCategoriesRequest request);

    /** Deletes a category that has no products and no categories below it. */
    void delete(Long categoryId);
}
