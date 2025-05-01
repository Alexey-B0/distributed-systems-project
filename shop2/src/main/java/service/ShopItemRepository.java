package service;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;


public interface ShopItemRepository extends JpaRepository<ShopItemEntity, Integer> {
    List<ShopItemEntity> findAllByItemID(int itemID);
}
