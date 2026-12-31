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
import lombok.Setter;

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
    @Setter(AccessLevel.PACKAGE)
    private String name;

    @Column(nullable = false)
    private int position;

    @OneToMany(mappedBy = "group", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("position")
    private List<ProductOption> options = new ArrayList<>();

    ProductOptionGroup(Product product, String name, int position, List<String> optionNames) {
        this.product = product;
        this.name = name;
        this.position = position;
        for (String optionName : optionNames) {
            if (hasOtherOptionNamed(optionName, null)) {
                throw new ApiException(ErrorCode.DUPLICATE_OPTION, Map.of("name", optionName));
            }
            options.add(new ProductOption(this, optionName, options.size()));
        }
    }

    ProductOption addOption(String optionName) {
        rejectTakenName(optionName, null);
        // Deleted options leave gaps, so counting them could repeat a position.
        int position = options.isEmpty() ? 0 : options.getLast().getPosition() + 1;
        ProductOption option = new ProductOption(this, optionName, position);
        options.add(option);
        return option;
    }

    void renameOption(Long optionId, String optionName) {
        ProductOption option = findOption(optionId);
        rejectTakenName(optionName, option);
        option.setName(optionName);
    }

    void removeOption(Long optionId) {
        ProductOption option = findOption(optionId);
        if (options.size() == 1) {
            throw new ApiException(ErrorCode.LAST_OPTION_IN_GROUP);
        }
        options.remove(option);
    }

    private ProductOption findOption(Long optionId) {
        return options.stream()
                .filter(option -> option.getId().equals(optionId))
                .findFirst()
                .orElseThrow(() -> new ApiException(ErrorCode.OPTION_NOT_FOUND, Map.of("id", optionId)));
    }

    private void rejectTakenName(String optionName, ProductOption renamed) {
        if (hasOtherOptionNamed(optionName, renamed)) {
            throw new ApiException(ErrorCode.OPTION_ALREADY_EXISTS, Map.of("name", optionName));
        }
    }

    private boolean hasOtherOptionNamed(String optionName, ProductOption renamed) {
        return options.stream()
                .anyMatch(option -> option != renamed && option.getName().equalsIgnoreCase(optionName));
    }

    public List<ProductOption> getOptions() {
        return Collections.unmodifiableList(options);
    }
}
