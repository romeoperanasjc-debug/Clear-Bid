package com.clearbid.api.dto;

import com.clearbid.api.model.ListingStatus;

import java.math.BigDecimal;
import java.time.Instant;

public record ListingDto(
        Long id,
        String title,
        String description,
        BigDecimal startPrice,
        BigDecimal currentBid,
        Instant deadline,
        String imageUrl,
        ListingStatus status,
        String sellerName,
        String sellerEmail,
        Instant createdAt
) {}
