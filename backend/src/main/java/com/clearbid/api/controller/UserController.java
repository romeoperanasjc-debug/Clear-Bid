package com.clearbid.api.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.clearbid.api.dto.ProfilePictureRequest;
import com.clearbid.api.model.User;
import com.clearbid.api.repository.UserRepository;
import com.clearbid.api.service.ApiException;
import com.clearbid.api.service.AuthService;

import jakarta.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/api/users")
public class UserController extends AuthenticatedController {
    private final AuthService authService;
    private final UserRepository userRepository;

    public UserController(AuthService authService, UserRepository userRepository) {
        this.authService = authService;
        this.userRepository = userRepository;
    }

    @PutMapping("/me/profile-picture")
    public ResponseEntity<Void> updateProfilePicture(@RequestBody ProfilePictureRequest request, HttpServletRequest httpRequest) {
        User user = currentUser(httpRequest, authService);
        String dataUrl = request.dataUrl();
        if (dataUrl == null || dataUrl.isBlank() || !dataUrl.startsWith("data:image/")) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid profile image");
        }
        user.setProfilePicUrl(dataUrl);
        userRepository.save(user);
        return ResponseEntity.noContent().build();
    }
}
