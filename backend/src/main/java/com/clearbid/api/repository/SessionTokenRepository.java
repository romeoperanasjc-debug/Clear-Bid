package com.clearbid.api.repository;

import com.clearbid.api.model.SessionToken;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;

public interface SessionTokenRepository extends JpaRepository<SessionToken, String> {
    void deleteByExpiresAtBefore(Instant time);
}
