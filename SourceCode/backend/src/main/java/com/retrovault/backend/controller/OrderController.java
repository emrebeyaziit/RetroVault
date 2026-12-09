
package com.retrovault.backend.controller;

import com.google.firebase.auth.FirebaseAuthException;
import com.google.firebase.auth.FirebaseToken;

import com.retrovault.backend.dto.OrderRequest;
import com.retrovault.backend.dto.OrderResponse;
import com.retrovault.backend.service.OrderService;
import com.retrovault.backend.security.FirebaseTokenService;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;
    private final FirebaseTokenService firebaseTokenService;

    public OrderController(
            OrderService orderService,
            FirebaseTokenService firebaseTokenService) {

        this.orderService = orderService;
        this.firebaseTokenService = firebaseTokenService;
    }

    // Yeni siparis olustur
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public OrderResponse createOrder(
            @RequestBody OrderRequest request,
            @RequestHeader(
                    value = "Authorization",
                    required = false) String authorization) {

        String firebaseUid = verifyUser(authorization);

        return orderService.createOrder(
                request, firebaseUid);
    }

    // Musterinin kendi siparislerini getir
    @GetMapping("/my")
    public List<OrderResponse> getMyOrders(
            @RequestHeader(
                    value = "Authorization",
                    required = false) String authorization) {

        String firebaseUid = verifyUser(authorization);

        return orderService.getMyOrders(firebaseUid);
    }

    // Firebase token kontrolu
    private String verifyUser(String authorization) {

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

            return token.getUid();

        } catch (FirebaseAuthException |
                 IllegalArgumentException e) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Gecersiz token");
        }
    }
}
