package com.retrovault.backend.controller;

import com.retrovault.backend.dto.ProductQuestionRequest;
import com.retrovault.backend.dto.ProductQuestionResponse;
import com.retrovault.backend.security.FirebaseTokenService;
import com.retrovault.backend.service.ProductQuestionService;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
@RequestMapping("/api/products")
public class ProductQuestionController {

    private final ProductQuestionService questionService;
    private final FirebaseTokenService firebaseTokenService;

    public ProductQuestionController(
            ProductQuestionService questionService,
            FirebaseTokenService firebaseTokenService) {

        this.questionService = questionService;
        this.firebaseTokenService = firebaseTokenService;
    }

    // Urune ait sorulari listele
    @GetMapping("/{productId}/questions")
    public List<ProductQuestionResponse> getProductQuestions(
            @PathVariable Long productId) {

        return questionService.getQuestionsByProduct(productId);
    }

    // Giris yapan musterinin soru gondermesi
    @PostMapping("/{productId}/questions")
    @ResponseStatus(HttpStatus.CREATED)
    public ProductQuestionResponse createQuestion(
            @PathVariable Long productId,
            @RequestBody ProductQuestionRequest request,
            @RequestHeader(value = "Authorization", required = false)
            String authorization) {

        String firebaseUid =
                firebaseTokenService.requireUid(authorization);

        if (request.getProductId() != null &&
                !request.getProductId().equals(productId)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Product ID mismatch");
        }

        request.setProductId(productId);

        return questionService.createQuestionWithFirebaseUid(
                request, firebaseUid);
    }
}