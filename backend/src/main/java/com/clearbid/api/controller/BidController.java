package com.clearbid.api.controller;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.clearbid.api.dto.BidDto;
import com.clearbid.api.dto.PlaceBidRequest;
import com.clearbid.api.model.Bid;
import com.clearbid.api.model.Listing;
import com.clearbid.api.model.User;
import com.clearbid.api.service.AuthService;
import com.clearbid.api.service.BidService;
import com.clearbid.api.service.DtoMapper;
import com.clearbid.api.service.ListingService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api")
public class BidController extends AuthenticatedController {
    private final AuthService authService;
    private final ListingService listingService;
    private final BidService bidService;
    private final DtoMapper mapper;

    public BidController(AuthService authService, ListingService listingService, BidService bidService, DtoMapper mapper) {
        this.authService = authService;
        this.listingService = listingService;
        this.bidService = bidService;
        this.mapper = mapper;
    }

    @PostMapping("/listings/{listingId}/bids")
    public BidDto placeBid(@PathVariable("listingId") Long listingId, @RequestBody @Valid PlaceBidRequest request, HttpServletRequest httpRequest) {
        User user = currentUser(httpRequest, authService);
        Listing listing = listingService.getById(listingId);
        Bid bid = bidService.placeBid(listing, user, request.amount());
        // Build response from already-resolved entities to avoid lazy-loading failures.
        return new BidDto(
                bid.getId(),
                listing.getId(),
                listing.getTitle(),
                bid.getAmount(),
                user.getFullName(),
                user.getEmail(),
                bid.getBidTime(),
                true
        );
    }

    @GetMapping("/listings/{listingId}/bids")
    public List<BidDto> listingBids(@PathVariable("listingId") Long listingId, HttpServletRequest request) {
        currentUser(request, authService);
        Listing listing = listingService.getById(listingId);
        BigDecimal highest = listing.getCurrentBid();
        return bidService.forListing(listing).stream().map(b -> mapper.toBidDto(b, highest)).toList();
    }

    @GetMapping("/bids/mine")
    public List<BidDto> myBids(HttpServletRequest request) {
        User user = currentUser(request, authService);
        return bidService.myBids(user).stream()
                .map(bid -> mapper.toBidDto(bid, bid.getListing().getCurrentBid()))
                .toList();
    }

    @DeleteMapping("/bids/{bidId}")
    public void deleteBid(@PathVariable("bidId") Long bidId, HttpServletRequest httpRequest) {
        User user = currentUser(httpRequest, authService);
        bidService.deleteBid(bidId, user);
    }
}
