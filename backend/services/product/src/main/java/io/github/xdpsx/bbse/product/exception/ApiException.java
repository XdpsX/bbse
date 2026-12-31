package io.github.xdpsx.bbse.product.exception;

import java.util.Map;
import lombok.Getter;

/** An expected failure that is reported to the client with a code and the values its translation needs. */
@Getter
public class ApiException extends RuntimeException {

    private final ErrorCode code;
    private final transient Map<String, Object> params;

    public ApiException(ErrorCode code) {
        this(code, Map.of());
    }

    public ApiException(ErrorCode code, Map<String, Object> params) {
        super(code.getMessage() + (params.isEmpty() ? "" : " " + params));
        this.code = code;
        this.params = params;
    }
}
