import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import service.Shop;
import service.controllers.Shop1Controller;
import service.core.Item;
import service.core.ShopItem;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class Shop1ControllerTest {

    @InjectMocks
    private Shop1Controller controller;

    @Mock
    private Shop shop1;

    @Test
    void getAllItems_success() {
        Item item = new Item(42, "Item", 99.99);
        ShopItem s1 = new ShopItem(item, 1, 20);
        ShopItem s2 = new ShopItem(item, 1, 30);

        when(shop1.getAll()).thenReturn(List.of(s1, s2));

        ResponseEntity<List<ShopItem>> resp = controller.getAll();

        assertEquals(HttpStatus.OK, resp.getStatusCode());
        assertNotNull(resp.getBody());
        assertEquals(2, resp.getBody().size());
    }

    @Test
    void getItemById_success() {
        Item item = new Item(42, "Item", 99.99);
        ShopItem shopItem = new ShopItem(item, 1, 20);

        when(shop1.getItem(42)).thenReturn(shopItem);

        ResponseEntity<ShopItem> resp = controller.getItem(42);

        assertEquals(HttpStatus.OK, resp.getStatusCode());
        assertNotNull(resp.getBody());
        assertEquals(42, resp.getBody().getItem().getId());
    }

    @Test
    void getItemById_notFound() {
        when(shop1.getItem(999)).thenReturn(null);

        ResponseEntity<ShopItem> resp = controller.getItem(999);

        assertEquals(HttpStatus.NOT_FOUND, resp.getStatusCode());
        assertNull(resp.getBody());
    }

    @Test
    void purchaseItem_success() {
        Item item = new Item(100, "Item", 5.0);
        ShopItem input = new ShopItem(item, 1, 10);
        ShopItem result = new ShopItem(item, 1, 9);

        when(shop1.purchaseItem(input)).thenReturn(result);

        ResponseEntity<ShopItem> resp = controller.purchaseItem(input);

        assertEquals(HttpStatus.OK, resp.getStatusCode());
        assertNotNull(resp.getBody());
        assertEquals(100, resp.getBody().getItem().getId());
    }

    @Test
    void purchaseItem_failure() {
        Item item = new Item(101, "Item", 5.0);
        ShopItem input = new ShopItem(item, 1, 0);

        when(shop1.purchaseItem(input)).thenReturn(null);

        ResponseEntity<ShopItem> resp = controller.purchaseItem(input);

        assertEquals(HttpStatus.BAD_REQUEST, resp.getStatusCode());
        assertNull(resp.getBody());
    }

    @Test
    void reserveItem_success() {
        Item item = new Item(200, "Item", 20.0);
        ShopItem input = new ShopItem(item, 1, 5);

        when(shop1.reserveItem(input)).thenReturn(true);

        ResponseEntity<Void> resp = controller.reserveItem(input);

        assertEquals(HttpStatus.OK, resp.getStatusCode());
    }

    @Test
    void reserveItem_failure() {
        Item item = new Item(201, "Item", 15.0);
        ShopItem input = new ShopItem(item, 1, 0);

        when(shop1.reserveItem(input)).thenReturn(false);

        ResponseEntity<Void> resp = controller.reserveItem(input);

        assertEquals(HttpStatus.BAD_REQUEST, resp.getStatusCode());
    }

    @Test
    void unreserveItem_success() {
        Item item = new Item(300, "Item", 30.0);
        ShopItem input = new ShopItem(item, 1, 2);

        when(shop1.unreserveItem(input)).thenReturn(true);

        ResponseEntity<Void> resp = controller.unreserveItem(input);

        assertEquals(HttpStatus.OK, resp.getStatusCode());
    }

    @Test
    void unreserveItem_failure() {
        Item item = new Item(301, "Item", 12.0);
        ShopItem input = new ShopItem(item, 1, 0);

        when(shop1.unreserveItem(input)).thenReturn(false);

        ResponseEntity<Void> resp = controller.unreserveItem(input);

        assertEquals(HttpStatus.BAD_REQUEST, resp.getStatusCode());
    }
}
