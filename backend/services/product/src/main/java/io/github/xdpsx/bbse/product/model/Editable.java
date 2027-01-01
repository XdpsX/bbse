package io.github.xdpsx.bbse.product.model;

import io.github.xdpsx.bbse.product.exception.ApiException;
import io.github.xdpsx.bbse.product.exception.ErrorCode;
import jakarta.persistence.Column;
import jakarta.persistence.MappedSuperclass;
import lombok.Getter;

/**
 * Something an admin edits in a form. A form can stay open for minutes, too long to hold a database lock,
 * so it sends back the version it was opened with.
 *
 * <p>This is not a JPA {@code @Version}: that one also counts changes the form does not show, such as publishing.
 */
@MappedSuperclass
@Getter
public abstract class Editable {

    /** Goes up with every change to what the form shows. */
    @Column(nullable = false)
    private int version;

    /**
     * Call before applying a form. Fails if the form no longer shows the current data.
     * The row must be locked, or two forms sent at the same time could both pass.
     */
    public void startEdit(int openedVersion) {
        if (version != openedVersion) {
            throw new ApiException(ErrorCode.EDIT_CONFLICT);
        }
        version++;
    }

    /** For changes made without the form, so that forms already open notice them. */
    protected void outdateOpenForms() {
        version++;
    }
}
