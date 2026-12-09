package com.retrovault.backend.security;

import com.google.firebase.auth.FirebaseAuthException;
import com.google.firebase.auth.FirebaseToken;
import com.retrovault.backend.entity.AppUser;
import com.retrovault.backend.repository.AppUserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AdminAuthorizationService {

    private final FirebaseTokenService firebaseTokenService;
    private final AppUserRepository userRepository;

    public AdminAuthorizationService(
            FirebaseTokenService firebaseTokenService,
            AppUserRepository userRepository) {

        this.firebaseTokenService = firebaseTokenService;
        this.userRepository = userRepository;
    }

    public void requireAdmin(String authorization) {

        if (authorization == null ||
                !authorization.startsWith("Bearer ")) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Token gerekli");
        }

        String idToken = authorization.substring(7).trim();

        if (idToken.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Token gerekli");
        }

        try {
            FirebaseToken token =
                    firebaseTokenService.verifyToken(idToken);

            AppUser user = userRepository
                    .findByFirebaseUid(token.getUid())
                    .orElseThrow(() ->
                            new ResponseStatusException(
                                    HttpStatus.UNAUTHORIZED,
                                    "Kullanici bulunamadi"));

            if (!"ADMIN".equals(user.getRole())) {
                throw new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "ADMIN yetkisi gerekli");
            }

        } catch (FirebaseAuthException |
                 IllegalArgumentException e) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Gecersiz token");
        }
    }
}