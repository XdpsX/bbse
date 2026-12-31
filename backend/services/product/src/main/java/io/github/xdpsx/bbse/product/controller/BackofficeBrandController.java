package io.github.xdpsx.bbse.product.controller;

import io.github.xdpsx.bbse.product.dto.request.SaveBrandRequest;
import io.github.xdpsx.bbse.product.dto.response.BrandResponse;
import io.github.xdpsx.bbse.product.service.BrandService;
import jakarta.validation.Valid;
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
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

@RestController
@RequiredArgsConstructor
@RequestMapping("/backoffice/brands")
public class BackofficeBrandController {

    private final BrandService brandService;

    @GetMapping
    public List<BrandResponse> list() {
        return brandService.list();
    }

    @GetMapping("/{id}")
    public BrandResponse get(@PathVariable Long id) {
        return brandService.get(id);
    }

    @PostMapping
    public ResponseEntity<BrandResponse> create(@Valid @RequestBody SaveBrandRequest request) {
        BrandResponse brand = brandService.create(request);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(brand.id())
                .toUri();
        return ResponseEntity.created(location).body(brand);
    }

    @PutMapping("/{id}")
    public BrandResponse update(@PathVariable Long id, @Valid @RequestBody SaveBrandRequest request) {
        return brandService.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        brandService.delete(id);
    }
}
