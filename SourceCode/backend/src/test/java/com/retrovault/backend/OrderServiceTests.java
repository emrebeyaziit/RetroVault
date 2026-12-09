
package com.retrovault.backend;

import com.retrovault.backend.dto.OrderRequest;
import com.retrovault.backend.dto.OrderItemRequest;
import com.retrovault.backend.repository.AppUserRepository;
import com.retrovault.backend.repository.ProductRepository;
import com.retrovault.backend.repository.CustomerOrderRepository;
import com.retrovault.backend.repository.OrderItemRepository;
import com.retrovault.backend.service.OrderService;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class OrderServiceTests {

    @Autowired
    private OrderService orderService;

    @Autowired
    private AppUserRepository userRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private CustomerOrderRepository orderRepository;

    @Autowired
    private OrderItemRepository itemRepository;

    @Test
    void failedOrderShouldRollback() {

        // Test icin CUSTOMER hesabini bul
        var customer = userRepository.findAll()
                .stream()
                .filter(user ->
                        "CUSTOMER".equals(user.getRole()))
                .findFirst()
                .orElseThrow();

        // Siparis oncesindeki stoklar
        int nintendoStock = productRepository
                .findById(2L)
                .orElseThrow()
                .getStock();

        int playstationStock = productRepository
                .findById(3L)
                .orElseThrow()
                .getStock();

        assertTrue(nintendoStock > 0);
        assertTrue(playstationStock < Integer.MAX_VALUE);

        long orderCount = orderRepository.count();
        long itemCount = itemRepository.count();

        // Birinci urunun stoku yeterli,
        // ikinci urunun stoku yetersiz
        OrderRequest request = new OrderRequest(
                List.of(
                        new OrderItemRequest(2L, 1),
                        new OrderItemRequest(
                                3L, playstationStock + 1)
                )
        );

        // Siparisin reddedilmesini bekle
        ResponseStatusException exception =
                assertThrows(
                        ResponseStatusException.class,
                        () -> orderService.createOrder(
                                request,
                                customer.getFirebaseUid())
                );

        assertEquals(
                HttpStatus.CONFLICT,
                exception.getStatusCode()
        );

        // Stoklar degismemeli
        assertEquals(
                nintendoStock,
                productRepository.findById(2L)
                        .orElseThrow()
                        .getStock()
        );

        assertEquals(
                playstationStock,
                productRepository.findById(3L)
                        .orElseThrow()
                        .getStock()
        );

        // Yeni siparis kaydi olusmamali
        assertEquals(
                orderCount,
                orderRepository.count()
        );

        assertEquals(
                itemCount,
                itemRepository.count()
        );

        System.out.println(
                "ROLLBACK TESTI BASARILI"
        );
    }
}
