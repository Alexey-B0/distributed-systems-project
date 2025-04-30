package service.Cart;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;

import jakarta.transaction.Transactional;

public interface CartItemRepository extends JpaRepository<CartItemEntity, Long> {

    List<CartItemEntity> findByUserId(String userId);
    Optional<CartItemEntity> findByUserIdAndItemIdAndShopId(String userId, int itemId, int shopId);
    @Transactional
    @Modifying
    void deleteByUserId(String userId);
}
