package com.clearbid.api.service;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.clearbid.api.model.Bid;
import com.clearbid.api.model.Listing;
import com.clearbid.api.model.ListingStatus;
import com.clearbid.api.model.User;
import com.clearbid.api.repository.BidRepository;
import com.clearbid.api.repository.ListingRepository;

@Service
public class BidService {
    private final BidRepository bidRepository;
    private final ListingRepository listingRepository;

    public BidService(BidRepository bidRepository, ListingRepository listingRepository) {
        this.bidRepository = bidRepository;
        this.listingRepository = listingRepository;
    }

    @Transactional
    public Bid placeBid(Listing listing, User bidder, BigDecimal amount) {
        if (listing.getStatus() != ListingStatus.ACTIVE) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Listing is closed");
        }

        if (listing.getDeadline().isBefore(java.time.Instant.now())) {
            listing.setStatus(ListingStatus.CLOSED);
            listingRepository.save(listing);
            throw new ApiException(HttpStatus.BAD_REQUEST, "Listing deadline has passed");
        }

        if (listing.getSeller().getId().equals(bidder.getId())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "You cannot bid on your own listing");
        }

        BigDecimal minimum = listing.getCurrentBid().add(new BigDecimal("0.01"));
        if (amount.compareTo(minimum) < 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Bid must be higher than current bid");
        }

        Bid bid = new Bid();
        bid.setListing(listing);
        bid.setBidder(bidder);
        bid.setAmount(amount);
        bid.setBidTime(java.time.Instant.now());
        bidRepository.save(bid);

        listing.setCurrentBid(amount);
        listingRepository.save(listing);

        return bid;
    }

    @Transactional(readOnly = true)
    public List<Bid> forListing(Listing listing) {
        return bidRepository.findByListingOrderByAmountDescBidTimeDesc(listing);
    }

    @Transactional(readOnly = true)
    public List<Bid> myBids(User bidder) {
        return bidRepository.findByBidderOrderByBidTimeDesc(bidder);
    }

    @Transactional
    public void deleteBid(Long bidId, User user) {
        Bid bid = bidRepository.findById(bidId).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Bid not found"));
        if (!bid.getBidder().getId().equals(user.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You can only delete your own bids");
        }
        // Check if listing is still active
        if (bid.getListing().getStatus() == ListingStatus.ACTIVE && bid.getListing().getDeadline().isAfter(java.time.Instant.now())) {
            // If this bid is the current highest, we need to revert to the previous highest
            List<Bid> bids = bidRepository.findByListingOrderByAmountDescBidTimeDesc(bid.getListing());
            if (!bids.isEmpty() && bids.get(0).getId().equals(bidId)) {
                // This is the highest bid, find the next highest
                BigDecimal newHighest = bids.size() > 1 ? bids.get(1).getAmount() : BigDecimal.ZERO;
                bid.getListing().setCurrentBid(newHighest);
                listingRepository.save(bid.getListing());
            }
        }
        bidRepository.delete(bid);
    }
}
