package io.github.xdpsx.bbse.product.model;

import io.github.xdpsx.bbse.product.exception.ApiException;
import io.github.xdpsx.bbse.product.exception.ErrorCode;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.Instant;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

/** Where customers find a product. Categories form a tree. */
@Entity
@Table(name = "category")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Category {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Null for a category at the top. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parent_id")
    private Category parent;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String slug;

    @Column(name = "seo_title")
    private String seoTitle;

    @Column(name = "seo_description")
    private String seoDescription;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    public Category(Category parent, String name, String slug, String seoTitle, String seoDescription) {
        this.parent = parent;
        updateDetails(name, slug, seoTitle, seoDescription);
    }

    public void updateDetails(String name, String slug, String seoTitle, String seoDescription) {
        this.name = name;
        this.slug = slug;
        this.seoTitle = seoTitle;
        this.seoDescription = seoDescription;
    }

    /** A category cannot go under itself or under a category below it. */
    public void moveTo(Category newParent) {
        for (Category ancestor = newParent; ancestor != null; ancestor = ancestor.getParent()) {
            if (ancestor.getId().equals(id)) {
                throw new ApiException(ErrorCode.CATEGORY_CYCLE);
            }
        }
        parent = newParent;
    }
}
