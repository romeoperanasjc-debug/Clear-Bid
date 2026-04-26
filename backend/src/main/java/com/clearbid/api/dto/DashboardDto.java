package com.clearbid.api.dto;

public record DashboardDto(
        long activeListings,
        long myListings,
        long myBids,
        UserDto user
) {}
