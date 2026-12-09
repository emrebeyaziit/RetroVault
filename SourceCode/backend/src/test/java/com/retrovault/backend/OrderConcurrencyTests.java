
package com.retrovault.backend;

import com.retrovault.backend.dto.OrderRequest;
import com.retrovault.backend.dto.OrderItemRequest;

import com.retrovault.backend.entity.AppUser;
import com.retrovault.backend.entity.Product;

import com.retrovault.backend.repository.AppUserRepository;
import com.retrovault.backend.repository.ProductRepository;
import com.retrovault.backend.repository.CategoryRepository;
import com.retrovault.backend.repository.CustomerOrderRepository;
import com.retrovault.backend.repository.OrderItemRepository;

import com.retrovault.backend.service.OrderService;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.*;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class OrderConcurrencyTests {

    @Autowired
    private OrderService orderService;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private AppUserRepository userRepository;

    @Autowired
    private CustomerOrderRepository orderRepository;

    @Autowired
    private OrderItemRepository itemRepository;

    @Test
    void onlyOneCustomerShouldBuyLastProduct()
            throws Exception {

        ExecutorService executor =
                Executors.newFixedThreadPool(2);

        CountDownLatch ready = new CountDownLatch(2);
        CountDownLatch start = new CountDownLatch(1);

        AppUser customerA = null;
        AppUser customerB = null;
        Product product = null;

        try {

            // Gecici musteriler
            customerA = createTestCustomer();
            customerB = createTestCustomer();

            // Stogu 1 olan gecici urun
            product = new Product();

            product.setName(
                    "Concurrency Test " + UUID.randomUUID());

            product.setDescription(
                    "Gecici es zamanli siparis testi");

            product.setPrice(new BigDecimal("100.00"));
            product.setStock(1);
            product.setEra("RETRO");

            product.setCategory(
                    categoryRepository.findAll()
                            .stream()
                            .findFirst()
                            .orElseThrow()
            );

            product = productRepository.save(product);

            Long productId = product.getId();

            String uidA = customerA.getFirebaseUid();
            String uidB = customerB.getFirebaseUid();

            OrderRequest request = new OrderRequest(
                    List.of(
                            new OrderItemRequest(productId, 1)
                    )
            );

            // Birinci musteri
            Future<Integer> resultA = executor.submit(() -> {

                ready.countDown();
                start.await();

                return placeOrder(request, uidA);
            });

            // Ikinci musteri
            Future<Integer> resultB = executor.submit(() -> {

                ready.countDown();
                start.await();

                return placeOrder(request, uidB);
            });

            // Iki is parcaciginin hazir olmasini bekle
            assertTrue(
                    ready.await(10, TimeUnit.SECONDS)
            );

            // Iki istegi birlikte baslat
            start.countDown();

            int statusA = resultA.get(
                    30, TimeUnit.SECONDS);

            int statusB = resultB.get(
                    30, TimeUnit.SECONDS);

            System.out.println(
                    "Musteri A HTTP: " + statusA);

            System.out.println(
                    "Musteri B HTTP: " + statusB);

            // Sadece bir siparis basarili olmali
            assertTrue(
                    (statusA == 201 && statusB == 409) ||
                    (statusA == 409 && statusB == 201)
            );

            // Son stok sifir olmali
            int finalStock = productRepository
                    .findById(productId)
                    .orElseThrow()
                    .getStock();

            assertEquals(0, finalStock);

            // Toplam bir siparis olusmali
            int orderCount =
                    orderRepository
                            .findByUserIdOrderByCreatedAtDesc(
                                    customerA.getId())
                            .size()
                    +
                    orderRepository
                            .findByUserIdOrderByCreatedAtDesc(
                                    customerB.getId())
                            .size();

            assertEquals(1, orderCount);

            System.out.println(
                    "Son stok: " + finalStock);

            System.out.println(
                    "Olusan siparis sayisi: " + orderCount);

            System.out.println(
                    "CONCURRENCY TESTI BASARILI");

        } finally {

            start.countDown();

            executor.shutdownNow();

            if (!executor.awaitTermination(
                    30, TimeUnit.SECONDS)) {

                throw new IllegalStateException(
                        "Test islemleri durmadi. " +
                        "Gecici kayitlar kontrol edilmeli.");
            }

            // Gecici siparisleri ve musterileri temizle
            if (customerA != null) {
                cleanupCustomer(customerA);
            }

            if (customerB != null) {
                cleanupCustomer(customerB);
            }

            // Gecici urunu temizle
            if (product != null &&
                    product.getId() != null) {

                productRepository.deleteById(
                        product.getId());
            }
        }
    }

    private AppUser createTestCustomer() {

        String uniqueId = UUID.randomUUID().toString();

        AppUser user = new AppUser();

        user.setFirebaseUid(
                "concurrency-test-" + uniqueId);

        user.setEmail(
                uniqueId + "@example.com");

        user.setRole("CUSTOMER");

        return userRepository.save(user);
    }

    private int placeOrder(
            OrderRequest request,
            String firebaseUid) {

        try {

            orderService.createOrder(
                    request, firebaseUid);

            return HttpStatus.CREATED.value();

        } catch (ResponseStatusException e) {

            return e.getStatusCode().value();
        }
    }

    private void cleanupCustomer(AppUser customer) {

        var orders = orderRepository
                .findByUserIdOrderByCreatedAtDesc(
                        customer.getId());

        for (var order : orders) {

            var items = itemRepository
                    .findByOrderId(order.getId());

            itemRepository.deleteAll(items);

            orderRepository.deleteById(order.getId());
        }

        userRepository.deleteById(customer.getId());
    }
}
