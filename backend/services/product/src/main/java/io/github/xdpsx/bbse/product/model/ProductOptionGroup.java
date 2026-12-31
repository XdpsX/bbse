package io.github.xdpsx.bbse.product.model;

import io.github.xdpsx.bbse.product.exception.ApiException;
import io.github.xdpsx.bbse.product.exception.ErrorCode;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

/** A kind of choice the customer makes, for example "Colour" or "Size". */
@Entity
@Table(name = "product_option_group")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ProductOptionGroup {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "product_id")
    private Product product;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private int position;

    @OneToMany(mappedBy = "group", cascade = CascadeType.PERSIST)
    @OrderBy("position")
    private List<ProductOption> options = new ArrayList<>();

    ProductOptionGroup(Product product, String name, int position, List<String> optionNames) {
        this.product = product;
        this.name = name;
        this.position = position;
        optionNames.forEach(this::addOption);
    }

    private void addOption(String optionName) {
        if (options.stream().anyMatch(option -> option.getName().equalsIgnoreCase(optionName))) {
            throw new ApiException(ErrorCode.DUPLICATE_OPTION, Map.of("name", optionName));
        }
        options.add(new ProductOption(this, optionName, options.size()));
    }

    public List<ProductOption> getOptions() {
        return Collections.unmodifiableList(options);
    }
}
