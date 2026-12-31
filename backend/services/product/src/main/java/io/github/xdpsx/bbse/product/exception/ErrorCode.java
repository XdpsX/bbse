package io.github.xdpsx.bbse.product.exception;

import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;

/**
 * Stable codes the frontend translates. Renaming one breaks its translations.
 * The message is for developers reading a response or a log.
 */
@Getter
@RequiredArgsConstructor
public enum ErrorCode {
    VALIDATION_FAILED(HttpStatus.BAD_REQUEST, "Some fields are invalid"),
    DUPLICATE_SKU(HttpStatus.BAD_REQUEST, "The request repeats a SKU"),
    DUPLICATE_OPTION(HttpStatus.BAD_REQUEST, "The request repeats an option"),
    DUPLICATE_VARIANT_OPTIONS(HttpStatus.BAD_REQUEST, "The request has two variants with the same options"),
    TOO_MANY_OPTION_GROUPS(HttpStatus.BAD_REQUEST, "The product has reached the option group limit"),
    OPTION_REQUIRED(HttpStatus.BAD_REQUEST, "The variant must choose an option from every group"),
    OPTION_NOT_IN_PRODUCT(HttpStatus.BAD_REQUEST, "The option does not belong to the product"),
    MULTIPLE_OPTIONS_IN_GROUP(HttpStatus.BAD_REQUEST, "The variant chooses several options from one group"),

    PRODUCT_NOT_FOUND(HttpStatus.NOT_FOUND, "Product not found"),

    SLUG_ALREADY_EXISTS(HttpStatus.CONFLICT, "Slug already exists"),
    SKU_ALREADY_EXISTS(HttpStatus.CONFLICT, "SKU already exists"),
    OPTION_GROUP_ALREADY_EXISTS(HttpStatus.CONFLICT, "Option group already exists"),
    VARIANT_OPTIONS_ALREADY_EXIST(HttpStatus.CONFLICT, "Another variant already has these options"),
    PRODUCT_HAS_VARIANTS(HttpStatus.CONFLICT, "Option groups cannot be added once the product has variants"),

    INTERNAL_ERROR(HttpStatus.INTERNAL_SERVER_ERROR, "Unexpected error");

    private final HttpStatus status;
    private final String message;
}
