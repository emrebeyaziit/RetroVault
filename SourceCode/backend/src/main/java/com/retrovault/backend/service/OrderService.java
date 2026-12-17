
package com.retrovault.backend.service;

import com.retrovault.backend.dto.OrderRequest;
import com.retrovault.backend.dto.OrderResponse;
import com.retrovault.backend.dto.OrderItemRequest;
import com.retrovault.backend.dto.OrderItemResponse;

import com.retrovault.backend.entity.AppUser;
import com.retrovault.backend.entity.Product;
import com.retrovault.backend.entity.CustomerOrder;
import com.retrovault.backend.entity.OrderItem;

import com.retrovault.backend.repository.AppUserRepository;
import com.retrovault.backend.repository.ProductRepository;
import com.retrovault.backend.repository.CustomerOrderRepository;
import com.retrovault.backend.repository.OrderItemRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

@Service
public class OrderService {

    private final CustomerOrderRepository orderRepository;
    private final OrderItemRepository itemRepository;
    private final ProductRepository productRepository;
    private final AppUserRepository userRepository;

    public OrderService(
            CustomerOrderRepository orderRepository,
            OrderItemRepository itemRepository,
            ProductRepository productRepository,
            AppUserRepository userRepository) {

        this.orderRepository = orderRepository;
        this.itemRepository = itemRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    // Yeni siparis olustur
    @Transactional
    public OrderResponse createOrder(
            OrderRequest request,
            String firebaseUid) {

        AppUser user = requireCustomer(firebaseUid);

        if (request == null ||
                request.items() == null ||
                request.items().isEmpty()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Cart cannot be empty");
        }

        // Ayni urunleri birlestir ve ID'ye gore sirala
        Map<Long, Integer> quantities = new TreeMap<>();

        for (OrderItemRequest item : request.items()) {

            if (item == null ||
                    item.productId() == null ||
                    item.productId() <= 0 ||
                    item.quantity() <= 0) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Invalid product or quantity");
            }

            try {
                quantities.merge(
                        item.productId(),
                        item.quantity(),
                        Math::addExact);

            } catch (ArithmeticException e) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Product quantity is too high");
            }
        }

        BigDecimal total = BigDecimal.ZERO;

        List<OrderItem> orderItems = new ArrayList<>();

        // Urunleri kontrol et ve stoklari azalt
        for (Map.Entry<Long, Integer> entry :
                quantities.entrySet()) {

            Long productId = entry.getKey();
            int quantity = entry.getValue();

            Product product = productRepository
                    .findByIdForUpdate(productId)
                    .orElseThrow(() ->
                            new ResponseStatusException(
                                    HttpStatus.NOT_FOUND,
                                    "Product not found"));

            if (product.getStock() < quantity) {

                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        product.getName() +
                        ": insufficient stock");
            }

            // Gercek fiyati veritabanindan al
            BigDecimal unitPrice = product.getPrice();

            if (unitPrice == null ||
                    unitPrice.signum() <= 0) {

                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Invalid product price");
            }

            BigDecimal lineTotal = unitPrice.multiply(
                    BigDecimal.valueOf(quantity));

            total = total.add(lineTotal);

            // Stok miktarini azalt
            product.setStock(
                    product.getStock() - quantity);

            productRepository.save(product);

            OrderItem orderItem = new OrderItem();

            orderItem.setProduct(product);
            orderItem.setQuantity(quantity);
            orderItem.setUnitPrice(unitPrice);

            orderItems.add(orderItem);
        }

        // Siparis kaydi olustur
        CustomerOrder order = new CustomerOrder();

        order.setUser(user);
        order.setTotalAmount(total);
        order.setStatus("CONFIRMED");

        order = orderRepository.save(order);

        // Siparisteki urunleri kaydet
        for (OrderItem item : orderItems) {
            item.setOrder(order);
        }

        itemRepository.saveAll(orderItems);

        return toResponse(order, orderItems);
    }

    // Musterinin kendi siparislerini getir
    @Transactional(readOnly = true)
    public List<OrderResponse> getMyOrders(
            String firebaseUid) {

        AppUser user = requireCustomer(firebaseUid);

        return orderRepository
                .findByUserIdOrderByCreatedAtDesc(
                        user.getId())
                .stream()
                .map(order -> toResponse(
                        order,
                        itemRepository.findByOrderId(
                                order.getId())))
                .toList();
    }

    // Kullanici ve CUSTOMER yetkisini kontrol et
    private AppUser requireCustomer(String firebaseUid) {

        if (firebaseUid == null ||
                firebaseUid.isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Login required");
        }

        AppUser user = userRepository
                .findByFirebaseUid(firebaseUid)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.UNAUTHORIZED,
                                "User not found"));

        if (!"CUSTOMER".equals(user.getRole())) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Customer access required");
        }

        return user;
    }

    // Entity verisini DTO'ya cevir
    private OrderResponse toResponse(
            CustomerOrder order,
            List<OrderItem> items) {

        List<OrderItemResponse> itemResponses = items
                .stream()
                .map(item -> new OrderItemResponse(
                        item.getProduct().getId(),
                        item.getProduct().getName(),
                        item.getQuantity(),
                        item.getUnitPrice(),
                        item.getUnitPrice().multiply(
                                BigDecimal.valueOf(
                                        item.getQuantity()))
                ))
                .toList();

        return new OrderResponse(
                order.getId(),
                order.getTotalAmount(),
                order.getStatus(),
                order.getCreatedAt(),
                itemResponses
        );
    }
}
