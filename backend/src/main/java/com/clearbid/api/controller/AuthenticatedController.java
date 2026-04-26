package com.clearbid.api.controller;

import com.clearbid.api.model.User;
import com.clearbid.api.service.ApiException;
import com.clearbid.api.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;

public abstract class AuthenticatedController {
    protected User currentUser(HttpServletRequest request, AuthService authService) {
        String token = bearerToken(request);
        return authService.requireUserByToken(token);
    }

    protected String bearerToken(HttpServletRequest request) {
        String auth = request.getHeader("Authorization");
        if (auth == null || !auth.startsWith("Bearer ")) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Missing Authorization header");
        }
        String token = auth.substring(7).trim();
        if (token.isEmpty()) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Missing auth token");
        }
        return token;
    }
}
