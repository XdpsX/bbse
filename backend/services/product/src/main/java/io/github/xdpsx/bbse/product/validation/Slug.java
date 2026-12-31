package io.github.xdpsx.bbse.product.validation;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/** The readable part of a page address, for example "red-shirt". Errors carry the code of the rule that failed. */
@NotBlank
@Size(max = 255)
@Pattern(regexp = "[a-z0-9]+(-[a-z0-9]+)*", message = "must contain only a-z, 0-9 and single hyphens")
@Constraint(validatedBy = {})
@Target({ElementType.FIELD, ElementType.PARAMETER})
@Retention(RetentionPolicy.RUNTIME)
public @interface Slug {

    String message() default "";

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};
}
