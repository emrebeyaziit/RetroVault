package com.retrovault.backend.security;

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

    // Token'i dogrular, kullanicinin ADMIN oldugunu kontrol eder
    public void requireAdmin(String authorization) {

        String firebaseUid =
                firebaseTokenService.requireUid(authorization);

        AppUser user = userRepository
                .findByFirebaseUid(firebaseUid)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.UNAUTHORIZED,
                                "User not found"));

        if (!"ADMIN".equals(user.getRole())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Admin access required");
        }
    }
}