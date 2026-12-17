package com.retrovault.backend.security;

import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseAuthException;
import com.google.firebase.auth.FirebaseToken;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class FirebaseTokenService {

    public FirebaseToken verifyToken(String idToken)
            throws FirebaseAuthException {

        return FirebaseAuth.getInstance()
                .verifyIdToken(idToken, true);
    }

    // Authorization basligini dogrular ve Firebase UID dondurur
    public String requireUid(String authorization) {

        if (authorization == null ||
                !authorization.startsWith("Bearer ")) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED, "Token required");
        }

        String idToken = authorization.substring(7).trim();

        if (idToken.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED, "Token required");
        }

        try {
            return verifyToken(idToken).getUid();

        } catch (FirebaseAuthException | IllegalArgumentException e) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED, "Invalid token");
        }
    }
}