import org.junit.jupiter.api.Test;

import service.core.Item;
import service.core.ShopItem;

import static org.junit.jupiter.api.Assertions.*;

public class ItemTest {

    @Test
    void testDefaultConstructor() {
        Item item = new Item();
        assertNotNull(item);
    }

    @Test
    public void testItemConstructorAndGetters() {
        Item item = new Item(1, "Sword", 99.99);

        assertEquals(1, item.getId());
        assertEquals("Sword", item.getName());
        assertEquals(99.99, item.getPrice(), 0.0001);
    }

    @Test
    public void testItemEqualsSameObject() {
        Item item = new Item(1, "Sword", 99.99);
        assertEquals(item, item);
    }

    @Test
    public void testItemEqualsEqualObject() {
        Item item1 = new Item(1, "Sword", 99.99);
        Item item2 = new Item(1, "Sword", 99.99);
        assertEquals(item1, item2);
    }

    @Test
    public void testItemEqualsDifferentObject() {
        Item item1 = new Item(1, "Sword", 99.99);
        Item item2 = new Item(2, "Shield", 49.99);
        assertNotEquals(item1, item2);
    }

    @Test
    public void testItemEqualsNull() {
        Item item = new Item(1, "Sword", 99.99);
        assertNotEquals(null, item);
    }

    @Test
    public void testItemEqualsDifferentClass() {
        Item item = new Item(1, "Sword", 99.99);
        String notAnItem = "Not an item";
        assertNotEquals(item, notAnItem);
    }

    @Test
    public void testItemEqualsDifferentName() {
        Item item1 = new Item(1, "Potion", 10.0);
        Item item2 = new Item(1, "Sword", 10.0);
        assertNotEquals(item1, item2);
    }
    
    @Test
    public void testItemEqualsDifferentPrice() {
        Item item1 = new Item(1, "Potion", 10.0);
        Item item2 = new Item(1, "Potion", 50.0);
        assertNotEquals(item1, item2);
    }

    @Test
    void testToString() {
        Item item = new Item(1, "Potion", 10.0);
        String expected = "Item{id=1, name='Potion', price=10.0}";

        assertEquals(expected, item.toString());
    }
}
