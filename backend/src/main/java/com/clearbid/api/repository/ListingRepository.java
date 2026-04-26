package com.clearbid.api.repository;

import com.clearbid.api.model.Listing;
import com.clearbid.api.model.ListingStatus;
import com.clearbid.api.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.util.List;

public interface ListingRepository extends JpaRepository<Listing, Long> {
    List<Listing> findByStatusOrderByCreatedAtDesc(ListingStatus status);
    List<Listing> findBySellerOrderByCreatedAtDesc(User seller);
    List<Listing> findByStatusAndDeadlineBefore(ListingStatus status, Instant time);
}
