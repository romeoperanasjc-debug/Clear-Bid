package com.clearbid.api.controller;

import com.clearbid.api.dto.DashboardDto;
import com.clearbid.api.model.User;
import com.clearbid.api.service.AuthService;
import com.clearbid.api.service.BidService;
import com.clearbid.api.service.DtoMapper;
import com.clearbid.api.service.ListingService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController extends AuthenticatedController {
    private final AuthService authService;
    private final ListingService listingService;
    private final BidService bidService;
    private final DtoMapper mapper;

    public DashboardController(AuthService authService, ListingService listingService, BidService bidService, DtoMapper mapper) {
        this.authService = authService;
        this.listingService = listingService;
        this.bidService = bidService;
        this.mapper = mapper;
    }

    @GetMapping
    public DashboardDto dashboard(HttpServletRequest request) {
        User user = currentUser(request, authService);
        return new DashboardDto(
                listingService.activeListings().size(),
                listingService.myListings(user).size(),
                bidService.myBids(user).size(),
                mapper.toUserDto(user)
        );
    }
}
