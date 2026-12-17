package com.retrovault.backend.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record ProductRequest(

    @NotBlank(message = "Product name cannot be empty")
    @Size(max = 255, message = "Product name is too long")
    String name,

    @Size(max = 2000, message = "Description is too long")
    String description,

    @NotNull(message = "Price is required")
    @Positive(message = "Price must be greater than 0")
    BigDecimal price,

    @Min(value = 0, message = "Stock cannot be negative")
    int stock,

    String imageUrl,

    @NotBlank(message = "Era is required")
    String era,

    @NotNull(message = "Category is required")
    Long categoryId,

    @Size(max = 50, message = "Platform is too long")
    String platform
) {
}