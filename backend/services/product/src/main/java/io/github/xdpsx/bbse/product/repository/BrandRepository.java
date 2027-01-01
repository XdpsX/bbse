package io.github.xdpsx.bbse.product.repository;

import io.github.xdpsx.bbse.product.model.Brand;
import jakarta.persistence.LockModeType;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

public interface BrandRepository extends JpaRepository<Brand, Long> {

    boolean existsBySlug(String slug);

    boolean existsBySlugAndIdNot(String slug, Long id);

    @Query(value = """
            select b from Brand b
            where locate(lower(:text), lower(b.name)) > 0
            order by lower(b.name), b.id
            """,
            countQuery = "select count(b) from Brand b where locate(lower(:text), lower(b.name)) > 0")
    Page<Brand> findByNameContaining(String text, Pageable pageable);

    /** Makes other changes to the same brand wait. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select b from Brand b where b.id = :id")
    Optional<Brand> findByIdForUpdate(Long id);

    /** Keeps the brand from being deleted before the product that uses it is saved. */
    @Lock(LockModeType.PESSIMISTIC_READ)
    @Query("select b from Brand b where b.id = :id")
    Optional<Brand> findByIdForUse(Long id);
}
