package io.github.xdpsx.bbse.product.repository;

import io.github.xdpsx.bbse.product.dto.response.ProductSummaryResponse;
import io.github.xdpsx.bbse.product.model.Product;
import io.github.xdpsx.bbse.product.model.ProductStatus;
import jakarta.persistence.LockModeType;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

public interface ProductRepository extends JpaRepository<Product, Long> {

    boolean existsBySlug(String slug);

    boolean existsBySlugAndIdNot(String slug, Long id);

    /** Makes other changes to the same product wait. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from Product p where p.id = :id")
    Optional<Product> findByIdForUpdate(Long id);

    @Query(value = """
            select new io.github.xdpsx.bbse.product.dto.response.ProductSummaryResponse(
                p.id, p.name, p.slug, p.status, count(v), min(v.priceVnd), max(v.priceVnd), p.updatedAt)
            from Product p
            left join p.variants v
            where locate(lower(:name), lower(p.name)) > 0
            group by p.id, p.name, p.slug, p.status, p.updatedAt
            order by p.id desc
            """,
            countQuery = "select count(p) from Product p where locate(lower(:name), lower(p.name)) > 0")
    Page<ProductSummaryResponse> findSummariesByNameContaining(String name, Pageable pageable);

    Optional<Product> findBySlugAndStatusAndVariantsIsNotEmpty(String slug, ProductStatus status);
}
