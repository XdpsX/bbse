package io.github.xdpsx.bbse.product.repository;

import io.github.xdpsx.bbse.product.model.ProductVariant;
import java.util.Collection;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface ProductVariantRepository extends JpaRepository<ProductVariant, Long> {

    @Query("select v.sku from ProductVariant v where v.sku in :skus order by v.sku")
    List<String> findExistingSkus(Collection<String> skus);
}
