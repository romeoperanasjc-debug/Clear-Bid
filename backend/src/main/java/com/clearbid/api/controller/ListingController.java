package com.clearbid.api.controller;

import com.clearbid.api.dto.CreateListingRequest;
import com.clearbid.api.dto.ListingDto;
import com.clearbid.api.service.AuthService;
import com.clearbid.api.service.DtoMapper;
import com.clearbid.api.service.ListingService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/listings")
public class ListingController extends AuthenticatedController {
    private final AuthService authService;
    private final ListingService listingService;
    private final DtoMapper mapper;

    public ListingController(AuthService authService, ListingService listingService, DtoMapper mapper) {
        this.authService = authService;
        this.listingService = listingService;
        this.mapper = mapper;
    }

    @GetMapping("/active")
    public List<ListingDto> active(HttpServletRequest request) {
        currentUser(request, authService);
        return listingService.activeListings().stream().map(mapper::toListingDto).toList();
    }

    @GetMapping("/mine")
    public List<ListingDto> mine(HttpServletRequest request) {
        return listingService.myListings(currentUser(request, authService)).stream().map(mapper::toListingDto).toList();
    }

    @GetMapping("/{id}")
    public ListingDto byId(@PathVariable("id") Long id, HttpServletRequest request) {
        currentUser(request, authService);
        return mapper.toListingDto(listingService.getById(id));
    }

    @PostMapping
    public ListingDto create(@RequestBody @Valid CreateListingRequest request, HttpServletRequest httpRequest) {
        return mapper.toListingDto(listingService.create(request, currentUser(httpRequest, authService)));
    }
}
