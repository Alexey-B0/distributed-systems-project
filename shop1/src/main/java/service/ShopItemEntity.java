package service;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import service.core.Item;
import service.core.ShopItem;

@Entity
@Table(name="Shop1Items")
public class ShopItemEntity {
    @Id
    private int itemID;
    @Column(nullable = false)
    private String itemName;
    @Column(nullable = false)
    private double itemPrice;
    @Column(nullable = false)
    private int shopID;
    @Column(nullable = false)
    private int quantity;

    public ShopItemEntity() {}

    public ShopItemEntity(ShopItem shopItem) {
        Item item = shopItem.getItem();
        this.itemID = item.getId();
        this.itemName = item.getName();
        this.itemPrice = item.getPrice();
        this.shopID = shopItem.getShopId();
        this.quantity = shopItem.getQuantity();
    }

    public int getItemID() {
        return itemID;
    }

    public String getItemName() {
        return itemName;
    }

    public double getItemPrice() {
        return itemPrice;
    }

    public int getQuantity() {
        return quantity;
    }

    public int getShopID() {
        return shopID;
    }
}
