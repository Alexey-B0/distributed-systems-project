package service.core;

public class ShopItem {
    private Item item;
    private int shopId;
    private int quantity;

    public ShopItem(Item item, int shopId, int quantity) {
        this.item = item;
        this.shopId = shopId;
        this.quantity = quantity;
    }

    public Item getItem() {
        return item;
    }

    public int getShopId() {
        return shopId;
    }

    public int getQuantity() {
        return quantity;
    }

    @Override
    public boolean equals(Object obj) {
        if (obj == this) {
            return true;
        }
        if (!(obj instanceof ShopItem shopItem)) {
            return false;
        }
        return shopItem.item.equals(item) && shopItem.shopId == shopId && shopItem.quantity == quantity;
    }

    @Override
    public String toString() {
        return "ShopItem{item=" + item + ", shopId=" + shopId + ", quantity=" + quantity + "}";
    }

    public void setItem(Item item) {
        this.item = item;
    }

    public void setShopId(int shopId) {
        this.shopId = shopId;
    }

    public void setQuantity(int quantity) {
        this.quantity = quantity;
    }

    public ShopItem() {}
}
