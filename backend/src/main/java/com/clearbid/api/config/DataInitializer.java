package com.clearbid.api.config;

import com.clearbid.api.model.Bid;
import com.clearbid.api.model.Listing;
import com.clearbid.api.model.ListingStatus;
import com.clearbid.api.model.User;
import com.clearbid.api.repository.BidRepository;
import com.clearbid.api.repository.ListingRepository;
import com.clearbid.api.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;

@Configuration
public class DataInitializer {
    @Bean
    CommandLineRunner seed(UserRepository userRepository, ListingRepository listingRepository, BidRepository bidRepository) {
        return args -> {
            if (userRepository.count() > 0) {
                return;
            }

            BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

            User seller = new User();
            seller.setFullName("Sample Seller");
            seller.setEmail("seller@clearbid.com");
            seller.setPasswordHash(encoder.encode("password123"));
            seller.setCreatedAt(Instant.now());
            userRepository.save(seller);

            User bidder = new User();
            bidder.setFullName("Sample Bidder");
            bidder.setEmail("bidder@clearbid.com");
            bidder.setPasswordHash(encoder.encode("password123"));
            bidder.setCreatedAt(Instant.now());
            userRepository.save(bidder);

            Listing camera = new Listing();
            camera.setTitle("Vintage Camera");
            camera.setDescription("Classic 35mm film camera in excellent condition");
            camera.setStartPrice(new BigDecimal("150.00"));
            camera.setCurrentBid(new BigDecimal("150.00"));
            camera.setDeadline(Instant.now().plus(14, ChronoUnit.DAYS));
            camera.setImageUrl("https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1200&q=80");
            camera.setStatus(ListingStatus.ACTIVE);
            camera.setSeller(seller);
            camera.setCreatedAt(Instant.now());
            listingRepository.save(camera);

            Listing laptop = new Listing();
            laptop.setTitle("Gaming Laptop");
            laptop.setDescription("High-performance laptop with RTX graphics");
            laptop.setStartPrice(new BigDecimal("800.00"));
            laptop.setCurrentBid(new BigDecimal("800.01"));
            laptop.setDeadline(Instant.now().plus(30, ChronoUnit.DAYS));
            laptop.setImageUrl("https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=1200&q=80");
            laptop.setStatus(ListingStatus.ACTIVE);
            laptop.setSeller(seller);
            laptop.setCreatedAt(Instant.now());
            listingRepository.save(laptop);

            Bid demoBid = new Bid();
            demoBid.setListing(laptop);
            demoBid.setBidder(bidder);
            demoBid.setAmount(new BigDecimal("800.01"));
            demoBid.setBidTime(Instant.now().minus(1, ChronoUnit.DAYS));
            bidRepository.save(demoBid);
        };
    }
}
