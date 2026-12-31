package io.github.xdpsx.bbse.product.controller;

import io.github.xdpsx.bbse.product.dto.response.StorefrontProductResponse;
import io.github.xdpsx.bbse.product.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/storefront/products")
public class StorefrontProductController {

    private final ProductService productService;

    @GetMapping("/{slug}")
    public StorefrontProductResponse get(@PathVariable String slug) {
        return productService.getForStorefront(slug);
    }
}
