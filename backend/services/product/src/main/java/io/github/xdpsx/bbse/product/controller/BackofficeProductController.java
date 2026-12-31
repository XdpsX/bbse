package io.github.xdpsx.bbse.product.controller;

import io.github.xdpsx.bbse.product.dto.request.CreateOptionGroupRequest;
import io.github.xdpsx.bbse.product.dto.request.CreateProductRequest;
import io.github.xdpsx.bbse.product.dto.request.CreateVariantsRequest;
import io.github.xdpsx.bbse.product.dto.request.OptionNameRequest;
import io.github.xdpsx.bbse.product.dto.request.ProductFilter;
import io.github.xdpsx.bbse.product.dto.request.UpdateProductRequest;
import io.github.xdpsx.bbse.product.dto.request.UpdateVariantRequest;
import io.github.xdpsx.bbse.product.dto.response.OptionGroupResponse;
import io.github.xdpsx.bbse.product.dto.response.PageResponse;
import io.github.xdpsx.bbse.product.dto.response.ProductResponse;
import io.github.xdpsx.bbse.product.dto.response.ProductSummaryResponse;
import io.github.xdpsx.bbse.product.dto.response.VariantResponse;
import io.github.xdpsx.bbse.product.model.ProductStatus;
import io.github.xdpsx.bbse.product.service.ProductService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import java.net.URI;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

@RestController
@RequiredArgsConstructor
@RequestMapping("/backoffice/products")
public class BackofficeProductController {

    private final ProductService productService;

    @PostMapping
    public ResponseEntity<ProductResponse> create(@Valid @RequestBody CreateProductRequest request) {
        ProductResponse product = productService.create(request);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(product.id())
                .toUri();
        return ResponseEntity.created(location).body(product);
    }

    @GetMapping
    public PageResponse<ProductSummaryResponse> list(
            @RequestParam(defaultValue = "") String name,
            @RequestParam(required = false) ProductStatus status,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) Long brandId,
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size) {
        return productService.list(new ProductFilter(name, status, categoryId, brandId), page, size);
    }

    @GetMapping("/{id}")
    public ProductResponse get(@PathVariable Long id) {
        return productService.get(id);
    }

    @PutMapping("/{id}")
    public ProductResponse update(@PathVariable Long id, @Valid @RequestBody UpdateProductRequest request) {
        return productService.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        productService.delete(id);
    }

    @PostMapping("/{id}/option-groups")
    @ResponseStatus(HttpStatus.CREATED)
    public OptionGroupResponse addOptionGroup(
            @PathVariable Long id, @Valid @RequestBody CreateOptionGroupRequest request) {
        return productService.addOptionGroup(id, request);
    }

    @PutMapping("/{id}/option-groups/{groupId}")
    public OptionGroupResponse renameOptionGroup(
            @PathVariable Long id, @PathVariable Long groupId, @Valid @RequestBody OptionNameRequest request) {
        return productService.renameOptionGroup(id, groupId, request);
    }

    @DeleteMapping("/{id}/option-groups/{groupId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteOptionGroup(@PathVariable Long id, @PathVariable Long groupId) {
        productService.deleteOptionGroup(id, groupId);
    }

    @PostMapping("/{id}/option-groups/{groupId}/options")
    @ResponseStatus(HttpStatus.CREATED)
    public OptionGroupResponse addOption(
            @PathVariable Long id, @PathVariable Long groupId, @Valid @RequestBody OptionNameRequest request) {
        return productService.addOption(id, groupId, request);
    }

    @PutMapping("/{id}/option-groups/{groupId}/options/{optionId}")
    public OptionGroupResponse renameOption(
            @PathVariable Long id,
            @PathVariable Long groupId,
            @PathVariable Long optionId,
            @Valid @RequestBody OptionNameRequest request) {
        return productService.renameOption(id, groupId, optionId, request);
    }

    @DeleteMapping("/{id}/option-groups/{groupId}/options/{optionId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteOption(@PathVariable Long id, @PathVariable Long groupId, @PathVariable Long optionId) {
        productService.deleteOption(id, groupId, optionId);
    }

    @PostMapping("/{id}/variants")
    @ResponseStatus(HttpStatus.CREATED)
    public List<VariantResponse> addVariants(@PathVariable Long id, @Valid @RequestBody CreateVariantsRequest request) {
        return productService.addVariants(id, request);
    }

    @PutMapping("/{id}/variants/{variantId}")
    public VariantResponse updateVariant(
            @PathVariable Long id, @PathVariable Long variantId, @Valid @RequestBody UpdateVariantRequest request) {
        return productService.updateVariant(id, variantId, request);
    }

    @DeleteMapping("/{id}/variants/{variantId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteVariant(@PathVariable Long id, @PathVariable Long variantId) {
        productService.deleteVariant(id, variantId);
    }

    @PostMapping("/{id}/publish")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void publish(@PathVariable Long id) {
        productService.publish(id);
    }

    @PostMapping("/{id}/unpublish")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void unpublish(@PathVariable Long id) {
        productService.unpublish(id);
    }
}
