import org.junit.jupiter.api.Test;

import service.core.Item;
import service.core.ShopItem;

import static org.junit.jupiter.api.Assertions.*;

public class ShopItemTest {

    @Test
    void testDefaultConstructor() {
        ShopItem shopItem = new ShopItem();
        assertNotNull(shopItem);
    }

    @Test
    public void testShopItemConstructorAndGetters() {
        Item item = new Item(1, "Potion", 10.0);
        ShopItem shopItem = new ShopItem(item, 100, 50);

        assertEquals(item, shopItem.getItem());
        assertEquals(100, shopItem.getShopId());
        assertEquals(50, shopItem.getQuantity());
    }

    @Test
    public void testShopItemEqualsSameObject() {
        ShopItem shopItem = new ShopItem(new Item(1, "Potion", 10.0), 100, 50);
        assertEquals(shopItem, shopItem);
    }

    @Test
    public void testShopItemEqualsEqualObject() {
        Item item1 = new Item(1, "Potion", 10.0);
        Item item2 = new Item(1, "Potion", 10.0);
        ShopItem shopItem1 = new ShopItem(item1, 100, 50);
        ShopItem shopItem2 = new ShopItem(item2, 100, 50);
        assertEquals(shopItem1, shopItem2);
    }

    @Test
    public void testShopItemEqualsDifferentObject() {
        ShopItem shopItem1 = new ShopItem(new Item(1, "Potion", 10.0), 100, 50);
        ShopItem shopItem2 = new ShopItem(new Item(2, "Elixir", 25.0), 200, 10);
        assertNotEquals(shopItem1, shopItem2);
    }

    @Test
    public void testShopItemEqualsNull() {
        ShopItem shopItem = new ShopItem(new Item(1, "Potion", 10.0), 100, 50);
        assertNotEquals(null, shopItem);
    }

    @Test
    public void testShopItemEqualsDifferentClass() {
        ShopItem shopItem = new ShopItem(new Item(1, "Potion", 10.0), 100, 50);
        String notAShopItem = "Not a shop item";
        assertNotEquals(shopItem, notAShopItem);
    }

    @Test
    public void testEqualsSameItemDifferentShopId() {
        Item item = new Item(1, "Potion", 10.0);
        ShopItem shopItem1 = new ShopItem(item, 100, 50);
        ShopItem shopItem2 = new ShopItem(item, 200, 50);
        assertNotEquals(shopItem1, shopItem2);
    }
    
    @Test
    public void testEqualsSameItemDifferentQuantity() {
        Item item = new Item(1, "Potion", 10.0);
        ShopItem shopItem1 = new ShopItem(item, 100, 50);
        ShopItem shopItem2 = new ShopItem(item, 100, 30);
        assertNotEquals(shopItem1, shopItem2);
    }

    @Test
    void testToString() {
        Item item = new Item(1, "Potion", 10.0);
        ShopItem shopItem = new ShopItem(item, 109, 12);
        String expected = "ShopItem{item=" + item.toString() + ", shopId=109, quantity=12}";

        assertEquals(expected, shopItem.toString());
    }
}
