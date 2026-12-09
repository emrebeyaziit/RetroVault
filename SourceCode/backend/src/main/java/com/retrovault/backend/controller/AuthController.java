
package com.retrovault.backend.controller;

import com.google.firebase.auth.FirebaseAuthException;
import com.google.firebase.auth.FirebaseToken;

import com.retrovault.backend.entity.AppUser;
import com.retrovault.backend.repository.AppUserRepository;
import com.retrovault.backend.security.FirebaseTokenService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
@RequestMapping("/api/auth")
public class AuthController {

    private final FirebaseTokenService firebaseTokenService;
    private final AppUserRepository userRepository;

    public AuthController(
            FirebaseTokenService firebaseTokenService,
            AppUserRepository userRepository) {

        this.firebaseTokenService = firebaseTokenService;
        this.userRepository = userRepository;
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(
            @RequestHeader(value = "Authorization", required = false)
            String authorization) {

        if (authorization == null ||
                !authorization.startsWith("Bearer ")) {

            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Token gerekli"));
        }

        String idToken = authorization.substring(7).trim();

        if (idToken.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Token gerekli"));
        }

        try {
            // Firebase tokenini dogrula
            FirebaseToken token = firebaseTokenService.verifyToken(idToken);

            String firebaseUid = token.getUid();
            String email = token.getEmail();

            if (email == null || email.isBlank()) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "E-posta bulunamadi"));
            }

            // Kullanici veritabaninda var mi?
            AppUser user = userRepository
                    .findByFirebaseUid(firebaseUid)
                    .orElse(null);

            if (user == null) {

                // Yeni kullanici olustur
                user = new AppUser();
                user.setFirebaseUid(firebaseUid);
                user.setEmail(email);
                user.setRole("CUSTOMER");

            } else {

                // Mevcut kullanicinin e-postasini guncelle
                user.setEmail(email);
            }

            // PostgreSQL'e kaydet
            user = userRepository.save(user);

            return ResponseEntity.ok(Map.of(
                    "uid", user.getFirebaseUid(),
                    "userId", user.getId(),
                    "email", user.getEmail(),
                    "role", user.getRole()
            ));

        } catch (FirebaseAuthException | IllegalArgumentException e) {

            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Gecersiz token"));
        }
    }
}
