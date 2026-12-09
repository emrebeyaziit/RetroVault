package com.retrovault.backend.dto;

import java.math.BigDecimal;

public record ProductRequest(
    String name,
    String description,
    BigDecimal price,
    int stock,
    String imageUrl,
    String era,
    Long categoryId,
    String platform
) {
}