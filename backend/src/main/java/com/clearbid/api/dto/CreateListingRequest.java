package com.clearbid.api.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.Instant;

public record CreateListingRequest(
        @NotBlank String title,
        @NotBlank String description,
        @NotNull @DecimalMin(value = "0.01") BigDecimal startPrice,
        @NotNull Instant deadline,
        String imageUrl
) {}
