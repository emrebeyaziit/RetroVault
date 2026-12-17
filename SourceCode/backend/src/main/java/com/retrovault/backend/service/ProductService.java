
package com.retrovault.backend.service;

import com.retrovault.backend.dto.ProductRequest;
import com.retrovault.backend.dto.ProductResponse;
import com.retrovault.backend.entity.Category;
import com.retrovault.backend.entity.Product;
import com.retrovault.backend.repository.CategoryRepository;
import com.retrovault.backend.repository.ProductRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

@Service
@Transactional(readOnly = true)
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    public ProductService(ProductRepository productRepository,
                          CategoryRepository categoryRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
    }

    // Urun arama ve filtreleme
    public List<ProductResponse> searchProducts(
            Long categoryId, String era, String search) {

        return productRepository.searchProducts(categoryId, era, search)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // ID ile urun getir
    public ProductResponse getProductById(Long id) {

        Product product = productRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException("Product not found"));

        return toResponse(product);
    }

    // Uyumlu oyun ve aksesuarlari oner
public List<ProductResponse> getRecommendations(Long id) {

    Product product = productRepository.findById(id)
            .orElseThrow(() ->
                    new IllegalArgumentException("Product not found"));

    if (product.getPlatform() == null ||
            product.getPlatform().isBlank()) {
        return List.of();
    }

    if (!"Consoles".equalsIgnoreCase(
            product.getCategory().getName())) {
        return List.of();
    }

    return productRepository
            .findRecommendations(id, product.getPlatform())
            .stream()
            .map(this::toResponse)
            .toList();
}
    // Yeni urun olustur
    @Transactional
    public ProductResponse createProduct(ProductRequest request) {

        Product product = new Product();

        updateFields(product, request);

        return toResponse(productRepository.save(product));
    }

    // Mevcut urunu guncelle
    @Transactional
    public ProductResponse updateProduct(
            Long id, ProductRequest request) {

        Product product = productRepository.findByIdForUpdate(id)
                .orElseThrow(() ->
                        new IllegalArgumentException("Product not found"));

        updateFields(product, request);

        return toResponse(productRepository.save(product));
    }

    // Yalnizca stok miktarini guncelle
    @Transactional
    public ProductResponse updateStock(Long id, int stock) {

        Product product = productRepository.findByIdForUpdate(id)
                .orElseThrow(() ->
                        new IllegalArgumentException("Product not found"));

        product.setStock(stock);

        return toResponse(productRepository.save(product));
    }
    
    // Urunu sil
    @Transactional
    public void deleteProduct(Long id) {

        if (!productRepository.existsById(id)) {
            throw new IllegalArgumentException("Product not found");
        }

        productRepository.deleteById(id);
        productRepository.flush();
    }

    // Urun bilgilerini guncelle
    private void updateFields(
            Product product, ProductRequest request) {

        Category category = categoryRepository
                .findById(request.categoryId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Category not found"));

        product.setName(request.name());
        product.setDescription(request.description());
        product.setPrice(request.price());
        product.setStock(request.stock());
        product.setImageUrl(request.imageUrl());
        product.setEra(request.era());
        product.setCategory(category);

        // Platform bilgisini kaydet
        // Eski frontend platform gondermezse mevcut degeri koru
        if (request.platform() != null) {

            String platform = request.platform()
                    .trim()
                    .toUpperCase(Locale.ROOT);

            product.setPlatform(
                    platform.isEmpty() ? null : platform
            );
        }
    }

    // Entity nesnesini DTO nesnesine donustur
    private ProductResponse toResponse(Product product) {

        return new ProductResponse(
                product.getId(),
                product.getName(),
                product.getDescription(),
                product.getPrice(),
                product.getStock(),
                product.getImageUrl(),
                product.getEra(),
                product.getCategory().getId(),
                product.getCategory().getName(),
                product.getPlatform()
        );
    }
}
