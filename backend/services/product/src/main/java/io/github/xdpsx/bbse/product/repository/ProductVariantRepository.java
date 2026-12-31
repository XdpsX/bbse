package io.github.xdpsx.bbse.product.repository;

import io.github.xdpsx.bbse.product.model.ProductVariant;
import java.util.Collection;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface ProductVariantRepository extends JpaRepository<ProductVariant, Long> {

    boolean existsBySkuAndIdNot(String sku, Long id);

    @Query("select v.sku from ProductVariant v where v.sku in :skus order by v.sku")
    List<String> findExistingSkus(Collection<String> skus);

    @Query(value = """
            select v from ProductVariant v
            join fetch v.product p
            where locate(lower(:text), lower(v.sku)) > 0 or locate(lower(:text), lower(p.name)) > 0
            order by v.id desc
            """,
            countQuery = """
            select count(v) from ProductVariant v
            where locate(lower(:text), lower(v.sku)) > 0 or locate(lower(:text), lower(v.product.name)) > 0
            """)
    Page<ProductVariant> findBySkuOrProductNameContaining(String text, Pageable pageable);
}
