package io.github.xdpsx.bbse.product.repository;

import io.github.xdpsx.bbse.product.model.Category;
import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

public interface CategoryRepository extends JpaRepository<Category, Long> {

    boolean existsBySlug(String slug);

    boolean existsBySlugAndIdNot(String slug, Long id);

    boolean existsByParentId(Long parentId);

    @Query("select c from Category c order by lower(c.name), c.id")
    List<Category> findAllByName();

    /** Returns the category and every category below it. */
    @Query(value = """
            WITH RECURSIVE tree AS (
                SELECT id FROM category WHERE id = :id
                UNION
                SELECT child.id FROM category child JOIN tree ON child.parent_id = tree.id
            )
            SELECT id FROM tree
            """, nativeQuery = true)
    List<Long> findIdsInTree(Long id);

    /** Makes other moves wait, because two moves that are fine on their own can form a loop together. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select c from Category c order by c.id")
    List<Category> findAllForUpdate();

    /** Keeps the category from being deleted before the product or category that uses it is saved. */
    @Lock(LockModeType.PESSIMISTIC_READ)
    @Query("select c from Category c where c.id = :id")
    Optional<Category> findByIdForUse(Long id);
}
