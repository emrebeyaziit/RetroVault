
package com.retrovault.backend.repository;

import com.retrovault.backend.entity.Product;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long> {

    // Urun arama ve filtreleme
    @Query("""
        SELECT p FROM Product p
        WHERE (CAST(:categoryId AS long) IS NULL
               OR p.category.id = :categoryId)
          AND (CAST(:era AS string) IS NULL
               OR LOWER(p.era) = LOWER(CAST(:era AS string)))
          AND (CAST(:search AS string) IS NULL
               OR LOWER(p.name) LIKE
               CONCAT('%', LOWER(CAST(:search AS string)), '%'))
        """)
    List<Product> searchProducts(
            @Param("categoryId") Long categoryId,
            @Param("era") String era,
            @Param("search") String search
    );

    // Siparis sirasinda urunu kilitle
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT p FROM Product p WHERE p.id = :id")
    Optional<Product> findByIdForUpdate(
            @Param("id") Long id
    );

    // Uyumlu oyun ve aksesuarlari getir
    @Query("""
        SELECT p FROM Product p
        WHERE p.id <> :productId
          AND UPPER(p.platform) = UPPER(:platform)
          AND p.stock > 0
          AND LOWER(p.category.name) IN ('games', 'accessories')
        ORDER BY
          CASE
            WHEN LOWER(p.category.name) = 'accessories'
            THEN 0
            ELSE 1
          END,
          p.id ASC
        """)
    List<Product> findRecommendations(
            @Param("productId") Long productId,
            @Param("platform") String platform
    );
}
