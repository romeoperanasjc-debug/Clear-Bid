package com.clearbid.api.repository;

import com.clearbid.api.model.Bid;
import com.clearbid.api.model.Listing;
import com.clearbid.api.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BidRepository extends JpaRepository<Bid, Long> {
    List<Bid> findByListingOrderByAmountDescBidTimeDesc(Listing listing);
    List<Bid> findByBidderOrderByBidTimeDesc(User bidder);
}
