package io.github.xdpsx.bbse.product.repository;

import io.github.xdpsx.bbse.product.dto.response.ProductSummaryResponse;
import io.github.xdpsx.bbse.product.model.Product;
import io.github.xdpsx.bbse.product.model.ProductStatus;
import jakarta.persistence.LockModeType;
import java.util.Collection;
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

    long countByCategoryId(Long categoryId);

    long countByBrandId(Long brandId);

    /** A null status or brand matches every product. The category IDs only count when inCategories is true. */
    @Query(value = """
            select new io.github.xdpsx.bbse.product.dto.response.ProductSummaryResponse(
                p.id, p.name, p.slug, p.status, c.name, b.name,
                count(v), min(v.priceVnd), max(v.priceVnd), p.updatedAt)
            from Product p
            left join p.category c
            left join p.brand b
            left join p.variants v
            where locate(lower(:name), lower(p.name)) > 0
                and (:status is null or p.status = :status)
                and (:brandId is null or b.id = :brandId)
                and (:inCategories = false or c.id in :categoryIds)
            group by p.id, p.name, p.slug, p.status, c.name, b.name, p.updatedAt
            order by p.id desc
            """,
            countQuery = """
            select count(p) from Product p
            where locate(lower(:name), lower(p.name)) > 0
                and (:status is null or p.status = :status)
                and (:brandId is null or p.brand.id = :brandId)
                and (:inCategories = false or p.category.id in :categoryIds)
            """)
    Page<ProductSummaryResponse> findSummaries(
            String name,
            ProductStatus status,
            Long brandId,
            boolean inCategories,
            Collection<Long> categoryIds,
            Pageable pageable);

    Optional<Product> findBySlugAndStatusAndVariantsIsNotEmpty(String slug, ProductStatus status);
}
