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
import java.util.Objects;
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
public class Category extends Editable {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Null for a category at the top. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parent_id")
    private Category parent;

    /** Orders the categories with the same parent, lowest first. Can have gaps. */
    @Column(nullable = false)
    private int position;

    /** The own choice of this category. A hidden parent hides it as well. */
    @Column(nullable = false)
    private boolean visible;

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

    public Category(
            Category parent,
            int position,
            boolean visible,
            String name,
            String slug,
            String seoTitle,
            String seoDescription) {
        this.parent = parent;
        this.position = position;
        updateDetails(visible, name, slug, seoTitle, seoDescription);
    }

    public void updateDetails(
            boolean visible, String name, String slug, String seoTitle, String seoDescription) {
        this.visible = visible;
        this.name = name;
        this.slug = slug;
        this.seoTitle = seoTitle;
        this.seoDescription = seoDescription;
    }

    /** Null for a category at the top. */
    public Long parentId() {
        return parent == null ? null : parent.getId();
    }

    /** Customers see a category when it and everything above it are visible. */
    public boolean isVisibleToCustomers() {
        return visible && (parent == null || parent.isVisibleToCustomers());
    }

    /** Used when the whole tree is arranged at once, which checks for loops itself. */
    public void place(Category newParent, int newPosition) {
        // The form shows the parent but not the position.
        if (!Objects.equals(parentId(), newParent == null ? null : newParent.getId())) {
            outdateOpenForms();
        }
        parent = newParent;
        position = newPosition;
    }

    /** A category cannot go under itself or under a category below it. */
    public void moveTo(Category newParent, int newPosition) {
        for (Category ancestor = newParent; ancestor != null; ancestor = ancestor.getParent()) {
            if (ancestor.getId().equals(id)) {
                throw new ApiException(ErrorCode.CATEGORY_CYCLE);
            }
        }
        parent = newParent;
        position = newPosition;
    }
}
