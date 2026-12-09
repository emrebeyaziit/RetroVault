package com.retrovault.backend.dto;

import java.math.BigDecimal;

public record ProductResponse(
    Long id,
    String name,
    String description,
    BigDecimal price,
    int stock,
    String imageUrl,
    String era,
    Long categoryId,
    String categoryName,
    String platform
) {
}