package io.github.xdpsx.bbse.product.service;

import io.github.xdpsx.bbse.product.dto.request.SaveCategoryRequest;
import io.github.xdpsx.bbse.product.dto.response.CategoryResponse;
import java.util.List;

/** Manages the category tree. */
public interface CategoryService {

    /** Lists every category by name. Each has the ID of its parent, from which the client builds the tree. */
    List<CategoryResponse> list();

    CategoryResponse get(Long categoryId);

    /** Creates a category at the top or under a parent. No other category may use the slug. */
    CategoryResponse create(SaveCategoryRequest request);

    /** Replaces every field. Changing the parent moves the category together with those below it. */
    CategoryResponse update(Long categoryId, SaveCategoryRequest request);

    /** Deletes a category that has no products and no categories below it. */
    void delete(Long categoryId);
}
