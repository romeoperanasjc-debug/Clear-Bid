package com.clearbid.api.service;

import com.clearbid.api.dto.BidDto;
import com.clearbid.api.dto.ListingDto;
import com.clearbid.api.dto.UserDto;
import com.clearbid.api.model.Bid;
import com.clearbid.api.model.Listing;
import com.clearbid.api.model.User;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
public class DtoMapper {
    public UserDto toUserDto(User user) {
        return new UserDto(user.getId(), user.getFullName(), user.getEmail(), user.getProfilePicUrl());
    }

    public ListingDto toListingDto(Listing listing) {
        return new ListingDto(
                listing.getId(),
                listing.getTitle(),
                listing.getDescription(),
                listing.getStartPrice(),
                listing.getCurrentBid(),
                listing.getDeadline(),
                listing.getImageUrl(),
                listing.getStatus(),
                listing.getSeller().getFullName(),
                listing.getSeller().getEmail(),
                listing.getCreatedAt()
        );
    }

    public BidDto toBidDto(Bid bid, BigDecimal highestBid) {
        return new BidDto(
                bid.getId(),
                bid.getListing().getId(),
                bid.getListing().getTitle(),
                bid.getAmount(),
                bid.getBidder().getFullName(),
                bid.getBidder().getEmail(),
                bid.getBidTime(),
                bid.getAmount().compareTo(highestBid) == 0
        );
    }
}
