package service.Cart;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import service.core.ShopItem;

@Entity
@Table(name="UserCartItems")
public class CartItemEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String userId;

    
    @Column(nullable = false)
    private int itemId;
    
    @Column(nullable = false)
    private String itemName;
    
    @Column(nullable = false)
    private double itemPrice;
    
    @Column(nullable = false)
    private int shopId;
    
    @Column(nullable = false)
    private int quantity;
    
    public CartItemEntity() {}
    
    public CartItemEntity(String userId, ShopItem shopItem) {
        this.userId = userId;
        this.itemId = shopItem.getItem().getId();
        this.itemName = shopItem.getItem().getName();
        this.itemPrice = shopItem.getItem().getPrice();
        this.shopId = shopItem.getShopId();
        this.quantity = shopItem.getQuantity();
    }

    public CartItemEntity(Long entityId, String userId, ShopItem shopItem) {
        this.id = entityId;
        this.userId = userId;
        this.itemId = shopItem.getItem().getId();
        this.itemName = shopItem.getItem().getName();
        this.itemPrice = shopItem.getItem().getPrice();
        this.shopId = shopItem.getShopId();
        this.quantity = shopItem.getQuantity();
    }
    
    public Long getId() {
        return id;
    }
    
    public String getUserId() {
        return userId;
    }
    
    public int getItemId() {
        return itemId;
    }
    
    public String getItemName() {
        return itemName;
    }
    
    public double getItemPrice() {
        return itemPrice;
    }
    
    public int getShopId() {
        return shopId;
    }
    
    public int getQuantity() {
        return quantity;
    }
    
}
