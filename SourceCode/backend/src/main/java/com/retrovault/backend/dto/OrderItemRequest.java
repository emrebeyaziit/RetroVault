package com.retrovault.backend.dto;

public record OrderItemRequest(
        Long productId,
        int quantity
) {
}