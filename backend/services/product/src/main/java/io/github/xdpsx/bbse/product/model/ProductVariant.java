package io.github.xdpsx.bbse.product.model;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapKeyColumn;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.Collection;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

/** The unit a customer buys: it has the SKU and the price. */
@Entity
@Table(name = "product_variant")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ProductVariant extends Editable {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "product_id")
    private Product product;

    @Column(nullable = false)
    private String sku;

    @Column(name = "price_vnd", nullable = false)
    private long priceVnd;

    /** Sorted option IDs, for example "1-4". Lets the database reject a repeated combination. */
    @Column(name = "option_key", nullable = false)
    private String optionKey;

    /** Option group ID to chosen option ID, so a group can only be chosen once. */
    @Getter(AccessLevel.NONE)
    @ElementCollection
    @CollectionTable(name = "product_variant_option", joinColumns = @JoinColumn(name = "variant_id"))
    @MapKeyColumn(name = "group_id")
    @Column(name = "option_id", nullable = false)
    private Map<Long, Long> optionIdByGroupId = new HashMap<>();

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    ProductVariant(Product product, String sku, long priceVnd, Map<Long, Long> optionIdByGroupId) {
        this.product = product;
        this.sku = sku;
        this.priceVnd = priceVnd;
        this.optionIdByGroupId.putAll(optionIdByGroupId);
        this.optionKey = optionKeyOf(optionIdByGroupId.values());
    }

    void updateDetails(String newSku, long newPriceVnd) {
        this.sku = newSku;
        this.priceVnd = newPriceVnd;
    }

    static String optionKeyOf(Collection<Long> optionIds) {
        return optionIds.stream().sorted().map(String::valueOf).collect(Collectors.joining("-"));
    }

    public List<Long> getOptionIds() {
        return optionIdByGroupId.values().stream().sorted().toList();
    }
}
