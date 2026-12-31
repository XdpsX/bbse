package io.github.xdpsx.bbse.product.controller;

import io.github.xdpsx.bbse.product.dto.response.PageResponse;
import io.github.xdpsx.bbse.product.dto.response.VariantSummaryResponse;
import io.github.xdpsx.bbse.product.service.ProductService;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Variants of every product together. Variants are added through their product. */
@RestController
@RequiredArgsConstructor
@RequestMapping("/backoffice/product-variants")
public class BackofficeVariantController {

    private final ProductService productService;

    @GetMapping
    public PageResponse<VariantSummaryResponse> list(
            @RequestParam(defaultValue = "") String search,
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size) {
        return productService.listVariants(search, page, size);
    }
}
