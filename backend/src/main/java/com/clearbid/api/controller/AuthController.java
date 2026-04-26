package com.clearbid.api.controller;

import com.clearbid.api.dto.AuthResponse;
import com.clearbid.api.dto.LoginRequest;
import com.clearbid.api.dto.RegisterRequest;
import com.clearbid.api.dto.UserDto;
import com.clearbid.api.service.AuthService;
import com.clearbid.api.service.DtoMapper;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController extends AuthenticatedController {
    private final AuthService authService;
    private final DtoMapper mapper;

    public AuthController(AuthService authService, DtoMapper mapper) {
        this.authService = authService;
        this.mapper = mapper;
    }

    @PostMapping("/register")
    public AuthResponse register(@RequestBody @Valid RegisterRequest request) {
        return authService.register(request);
    }

    @PostMapping("/login")
    public AuthResponse login(@RequestBody @Valid LoginRequest request) {
        return authService.login(request);
    }

    @GetMapping("/me")
    public UserDto me(HttpServletRequest request) {
        return mapper.toUserDto(currentUser(request, authService));
    }

    @PostMapping("/logout")
    public void logout(HttpServletRequest request) {
        authService.logout(bearerToken(request));
    }
}
