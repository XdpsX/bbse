package io.github.xdpsx.bbse.product.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** One value of an option group, for example "Red" in "Colour". */
@Entity
@Table(name = "product_option")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ProductOption {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "group_id")
    private ProductOptionGroup group;

    @Column(nullable = false)
    @Setter(AccessLevel.PACKAGE)
    private String name;

    @Column(nullable = false)
    private int position;

    ProductOption(ProductOptionGroup group, String name, int position) {
        this.group = group;
        this.name = name;
        this.position = position;
    }
}
