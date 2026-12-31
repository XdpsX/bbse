package io.github.xdpsx.bbse.product.repository;

import io.github.xdpsx.bbse.product.model.Brand;
import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

public interface BrandRepository extends JpaRepository<Brand, Long> {

    boolean existsBySlug(String slug);

    boolean existsBySlugAndIdNot(String slug, Long id);

    @Query("select b from Brand b order by lower(b.name), b.id")
    List<Brand> findAllByName();

    /** Keeps the brand from being deleted before the product that uses it is saved. */
    @Lock(LockModeType.PESSIMISTIC_READ)
    @Query("select b from Brand b where b.id = :id")
    Optional<Brand> findByIdForUse(Long id);
}
