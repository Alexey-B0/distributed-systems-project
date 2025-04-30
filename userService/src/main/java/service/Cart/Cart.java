package service.Cart;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

import service.core.Item;
import service.core.ShopItem;

@Service
public class Cart {

    private final CartItemRepository cartItemRepository;

    public Cart(CartItemRepository cartItemRepository) {
        this.cartItemRepository = cartItemRepository;
    }

    public List<ShopItem> getCart(String userId) {
        List<CartItemEntity> userCartItemEntities = cartItemRepository.findByUserId(userId);

        List<ShopItem> userShopItems = userCartItemEntities.stream().map(
            entity -> new ShopItem(
                new Item(
                    entity.getItemId(), 
                    entity.getItemName(), 
                    entity.getItemPrice()), 
                entity.getShopId(), 
                entity.getQuantity())
        ).toList();

        return userShopItems;
    }
    
    public boolean addToCart(String userId, ShopItem shopItem) {
        Optional<CartItemEntity> entityOptional = cartItemRepository.
        findByUserIdAndItemIdAndShopId(userId, shopItem.getItem().getId(), shopItem.getShopId());

        if (entityOptional.isPresent()) {
            CartItemEntity cartItemEntity = entityOptional.get();
            int newQuantity = cartItemEntity.getQuantity() + shopItem.getQuantity();

            updateEntity(userId, cartItemEntity, newQuantity);
        } else {
            cartItemRepository.save(new CartItemEntity(userId, shopItem));
        }
        return true;
    }

    public boolean removeFromCart(String userId, ShopItem shopItem) {
        Optional<CartItemEntity> entityOptional = cartItemRepository.
        findByUserIdAndItemIdAndShopId(userId, shopItem.getItem().getId(), shopItem.getShopId());

        if (entityOptional.isPresent()) {
            CartItemEntity cartItemEntity = entityOptional.get();
            int newQuantity = cartItemEntity.getQuantity() - shopItem.getQuantity();
            if (newQuantity > 0) {
                updateEntity(userId, cartItemEntity, newQuantity);
                return true;
            } else if (newQuantity == 0) {
                cartItemRepository.delete(cartItemEntity);
                return true;
            }
        }
        return false;
    }

    public boolean emptyCart(String userId) {
        cartItemRepository.deleteByUserId(userId);
        return true;
    }

    private void updateEntity(String userId, CartItemEntity cartItemEntity, int quantity) {
        CartItemEntity newEntity = new CartItemEntity(
            cartItemEntity.getId(),
            userId, 
            new ShopItem(
                new Item(
                    cartItemEntity.getItemId(),
                    cartItemEntity.getItemName(),
                    cartItemEntity.getItemPrice()
                ), 
                cartItemEntity.getShopId(), 
                quantity
                )
        );
        cartItemRepository.save(newEntity);
    }

    
}
