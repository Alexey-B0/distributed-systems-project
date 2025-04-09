package service;

import org.springframework.data.jpa.repository.JpaRepository;


public interface ShopItemRepository extends JpaRepository<ShopItemEntity, Integer> {
    
}
