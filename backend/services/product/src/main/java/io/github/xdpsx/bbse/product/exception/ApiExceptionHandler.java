package io.github.xdpsx.bbse.product.exception;

import jakarta.validation.ConstraintViolation;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.TreeMap;
import lombok.extern.slf4j.Slf4j;
import org.hibernate.exception.ConstraintViolationException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

/** Gives every error response a "code" property. */
@Slf4j
@RestControllerAdvice
public class ApiExceptionHandler extends ResponseEntityExceptionHandler {

    /**
     * Two simultaneous requests can both pass the checks in code; the database then rejects the second one.
     * These responses have the same code as the check in code but no params.
     */
    private static final Map<String, ErrorCode> CODE_BY_CONSTRAINT = Map.of(
            "uq_product_slug", ErrorCode.SLUG_ALREADY_EXISTS,
            "uq_variant_sku", ErrorCode.SKU_ALREADY_EXISTS,
            "uq_variant_option_key", ErrorCode.VARIANT_OPTIONS_ALREADY_EXIST,
            "uq_option_group_name", ErrorCode.OPTION_GROUP_ALREADY_EXISTS,
            "uq_category_slug", ErrorCode.SLUG_ALREADY_EXISTS,
            "uq_brand_slug", ErrorCode.SLUG_ALREADY_EXISTS,
            "fk_category_parent", ErrorCode.CATEGORY_HAS_CHILDREN,
            "fk_product_category", ErrorCode.CATEGORY_IN_USE,
            "fk_product_brand", ErrorCode.BRAND_IN_USE);

    @ExceptionHandler(ApiException.class)
    ProblemDetail handleApiException(ApiException exception) {
        return problem(exception.getCode(), exception.getParams());
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    ProblemDetail handleDataIntegrityViolation(DataIntegrityViolationException exception) {
        if (exception.getCause() instanceof ConstraintViolationException violation
                && violation.getConstraintName() != null
                && CODE_BY_CONSTRAINT.containsKey(violation.getConstraintName())) {
            return problem(CODE_BY_CONSTRAINT.get(violation.getConstraintName()), Map.of());
        }
        return handleUnexpected(exception);
    }

    @ExceptionHandler(Exception.class)
    ProblemDetail handleUnexpected(Exception exception) {
        log.error("Unexpected error", exception);
        return problem(ErrorCode.INTERNAL_ERROR, Map.of());
    }

    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(
            MethodArgumentNotValidException exception, HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        ProblemDetail body = problem(ErrorCode.VALIDATION_FAILED, Map.of());
        body.setProperty("errors", exception.getBindingResult().getFieldErrors().stream()
                .map(FieldProblem::from)
                .toList());
        return handleExceptionInternal(exception, body, headers, status, request);
    }

    /** Errors raised by Spring itself, such as malformed JSON, use the status name as their code. */
    @Override
    protected ResponseEntity<Object> createResponseEntity(
            Object body, HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        if (body instanceof ProblemDetail problem
                && (problem.getProperties() == null || !problem.getProperties().containsKey("code"))) {
            problem.setProperty("code", HttpStatus.valueOf(status.value()).name());
        }
        return super.createResponseEntity(body, headers, status, request);
    }

    private static ProblemDetail problem(ErrorCode code, Map<String, Object> params) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(code.getStatus(), code.getMessage());
        problem.setProperty("code", code.name());
        if (!params.isEmpty()) {
            problem.setProperty("params", params);
        }
        return problem;
    }

    /** The code is the constraint name in upper snake case, for example NOT_BLANK. */
    record FieldProblem(String field, String code, String message, Map<String, Object> params) {

        /** Constraint attributes a translation may show, such as the maximum length. */
        private static final List<String> LIMITS = List.of("min", "max");

        static FieldProblem from(FieldError error) {
            Map<String, Object> params = new TreeMap<>();
            if (error.contains(ConstraintViolation.class)) {
                params.putAll(error.unwrap(ConstraintViolation.class).getConstraintDescriptor().getAttributes());
                params.keySet().retainAll(LIMITS);
            }
            String code = error.getCode() == null
                    ? "INVALID"
                    : error.getCode().replaceAll("([a-z])([A-Z])", "$1_$2").toUpperCase(Locale.ROOT);
            return new FieldProblem(error.getField(), code, error.getDefaultMessage(), params);
        }
    }
}
