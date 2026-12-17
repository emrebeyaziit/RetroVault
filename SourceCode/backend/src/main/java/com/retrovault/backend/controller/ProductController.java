
package com.retrovault.backend.controller;

import com.retrovault.backend.dto.ProductRequest;
import com.retrovault.backend.dto.ProductResponse;
import com.retrovault.backend.service.ProductService;
import com.retrovault.backend.security.AdminAuthorizationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.retrovault.backend.dto.StockUpdateRequest;

import java.util.List;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
@RequestMapping("/api/products")
public class ProductController {

    private final ProductService productService;
    private final AdminAuthorizationService adminAuthorizationService;

    public ProductController(
            ProductService productService,
            AdminAuthorizationService adminAuthorizationService) {

        this.productService = productService;
        this.adminAuthorizationService =
                adminAuthorizationService;
    }

    // Herkes urunleri listeleyebilir
    @GetMapping
    public List<ProductResponse> getAllProducts(
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String era,
            @RequestParam(required = false) String search) {

        return productService.searchProducts(
                categoryId, era, search);
    }

    // Herkes urun detayini gorebilir
    @GetMapping("/{id}")
    public ProductResponse getProductById(
            @PathVariable Long id) {

        return productService.getProductById(id);
    }

    // Uyumlu oyun ve aksesuar onerileri
    @GetMapping("/{id}/recommendations")
    public List<ProductResponse> getRecommendations(
            @PathVariable Long id) {

        return productService.getRecommendations(id);
    }

    // Yalnizca ADMIN stok miktarini guncelleyebilir
    @PatchMapping("/{id}/stock")
    public ProductResponse updateStock(
            @PathVariable Long id,
            @Valid @RequestBody StockUpdateRequest request,
            @RequestHeader(
                    value = "Authorization",
                    required = false) String authorization) {

        adminAuthorizationService.requireAdmin(authorization);

        return productService.updateStock(id, request.stock());
    }
    
        // Yalnizca ADMIN urun ekleyebilir
    @PostMapping
    public ResponseEntity<ProductResponse> createProduct(
            @Valid @RequestBody ProductRequest request,
            @RequestHeader(
                    value = "Authorization",
                    required = false) String authorization) {

        adminAuthorizationService.requireAdmin(authorization);

        ProductResponse product =
                productService.createProduct(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(product);
    }

    // Yalnizca ADMIN urun guncelleyebilir
    @PutMapping("/{id}")
    public ProductResponse updateProduct(
            @PathVariable Long id,
            @Valid @RequestBody ProductRequest request,
            @RequestHeader(
                    value = "Authorization",
                    required = false) String authorization) {

        adminAuthorizationService.requireAdmin(authorization);

        return productService.updateProduct(id, request);
    }

    // Yalnizca ADMIN urun silebilir
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProduct(
            @PathVariable Long id,
            @RequestHeader(
                    value = "Authorization",
                    required = false) String authorization) {

        adminAuthorizationService.requireAdmin(authorization);

        productService.deleteProduct(id);

        return ResponseEntity.noContent().build();
    }
}
