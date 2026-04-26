package com.clearbid.api.service;

import com.clearbid.api.dto.CreateListingRequest;
import com.clearbid.api.model.Listing;
import com.clearbid.api.model.ListingStatus;
import com.clearbid.api.model.User;
import com.clearbid.api.repository.ListingRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
public class ListingService {
    private final ListingRepository listingRepository;

    public ListingService(ListingRepository listingRepository) {
        this.listingRepository = listingRepository;
    }

    @Transactional
    public List<Listing> activeListings() {
        closeExpiredListings();
        return listingRepository.findByStatusOrderByCreatedAtDesc(ListingStatus.ACTIVE);
    }

    @Transactional
    public List<Listing> myListings(User seller) {
        closeExpiredListings();
        return listingRepository.findBySellerOrderByCreatedAtDesc(seller);
    }

    @Transactional
    public Listing getById(Long id) {
        closeExpiredListings();
        return listingRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Listing not found"));
    }

    @Transactional
    public Listing create(CreateListingRequest request, User seller) {
        if (request.deadline().isBefore(Instant.now().plusSeconds(60))) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Deadline must be at least 1 minute in the future");
        }

        Listing listing = new Listing();
        listing.setTitle(request.title().trim());
        listing.setDescription(request.description().trim());
        listing.setStartPrice(request.startPrice());
        listing.setCurrentBid(request.startPrice());
        listing.setDeadline(request.deadline());
        listing.setImageUrl(request.imageUrl() == null ? null : request.imageUrl().trim());
        listing.setStatus(ListingStatus.ACTIVE);
        listing.setSeller(seller);
        listing.setCreatedAt(Instant.now());
        return listingRepository.save(listing);
    }

    @Transactional
    public void closeExpiredListings() {
        List<Listing> expired = listingRepository.findByStatusAndDeadlineBefore(ListingStatus.ACTIVE, Instant.now());
        if (expired.isEmpty()) {
            return;
        }

        for (Listing listing : expired) {
            listing.setStatus(ListingStatus.CLOSED);
        }
        listingRepository.saveAll(expired);
    }
}
