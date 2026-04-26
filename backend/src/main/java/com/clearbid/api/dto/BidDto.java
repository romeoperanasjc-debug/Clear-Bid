package com.clearbid.api.dto;

import java.math.BigDecimal;
import java.time.Instant;

public record BidDto(
        Long id,
        Long listingId,
        String listingTitle,
        BigDecimal amount,
        String bidderName,
        String bidderEmail,
        Instant bidTime,
        boolean winning
) {}
