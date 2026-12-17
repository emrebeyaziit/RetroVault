
package com.retrovault.backend.controller;

import com.retrovault.backend.dto.CategoryRequest;
import com.retrovault.backend.dto.CategoryResponse;
import com.retrovault.backend.service.CategoryService;
import com.retrovault.backend.security.AdminAuthorizationService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
@RequestMapping("/api/categories")
public class CategoryController {

       private final CategoryService categoryService;
    private final AdminAuthorizationService adminAuthorizationService;

    public CategoryController(
            CategoryService categoryService,
            AdminAuthorizationService adminAuthorizationService) {
        this.categoryService = categoryService;
        this.adminAuthorizationService = adminAuthorizationService;
    }

    @GetMapping
    public List<CategoryResponse> getAllCategories() {
        return categoryService.getAllCategories();
    }

       // Yalnizca ADMIN kategori ekleyebilir
    @PostMapping
    public ResponseEntity<CategoryResponse> createCategory(
            @RequestBody CategoryRequest request,
            @RequestHeader(
                    value = "Authorization",
                    required = false) String authorization) {

        adminAuthorizationService.requireAdmin(authorization);

        CategoryResponse category = categoryService.createCategory(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(category);
    }
}
