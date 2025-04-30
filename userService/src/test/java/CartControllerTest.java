import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.when;

import java.util.ArrayList;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import service.Cart.Cart;
import service.controller.CartController;
import service.core.Item;
import service.core.ShopItem;

@ExtendWith(MockitoExtension.class)
public class CartControllerTest {
    
    @InjectMocks
    private CartController controller;

    @Mock
    private Cart cart;

    @Test
    void testEmptyGetCart() {
        when(cart.getCart("1")).thenReturn(new ArrayList<>());

        ResponseEntity<List<ShopItem>> response = controller.getCart("1");

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertThat(response.getBody().size()).isEqualTo(0);
    }

    @Test
    void testGetCart() {
        Item item = new Item(42, "Item1", 99.99);
        ShopItem shopItem = new ShopItem(item, 22, 20);
        when(cart.getCart("1")).thenReturn(List.of(shopItem));

        ResponseEntity<List<ShopItem>> response = controller.getCart("1");

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertThat(response.getBody().size()).isEqualTo(1);
        assertThat(response.getBody().get(0).getItem().getName()).isEqualTo("Item1");
    }

    @Test
    void testGetCartMultiple() {
        Item item1 = new Item(42, "Item1", 99.99);
        ShopItem shopItem1 = new ShopItem(item1, 22, 20);
        Item item2 = new Item(44, "Item2", 49.99);
        ShopItem shopItem2 = new ShopItem(item2, 22, 10);
        when(cart.getCart("1")).thenReturn(List.of(shopItem1, shopItem2));

        ResponseEntity<List<ShopItem>> response = controller.getCart("1");

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertThat(response.getBody().size()).isEqualTo(2);
        assertThat(response.getBody().get(0).getItem().getName()).isEqualTo("Item1");
        assertThat(response.getBody().get(1).getItem().getName()).isEqualTo("Item2");
    }

    @Test
    void testAddToCart() {
        Item item = new Item(42, "Item1", 99.99);
        ShopItem shopItem = new ShopItem(item, 22, 20);
        when(cart.addToCart("1", shopItem)).thenReturn(true);

        ResponseEntity<Void> response = controller.addToCart("1", shopItem);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNull(response.getBody());
    }

    @Test
    void testAddToInvalidCart() {
        Item item = new Item(42, "Item1", 99.99);
        ShopItem shopItem = new ShopItem(item, 22, 20);
        when(cart.addToCart("1", shopItem)).thenReturn(false);

        ResponseEntity<Void> response = controller.addToCart("1", shopItem);

        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertNull(response.getBody());
    }

    @Test
    void testRemoveFromCart() {
        Item item = new Item(42, "Item1", 99.99);
        ShopItem shopItem = new ShopItem(item, 22, 20);
        when(cart.removeFromCart("1", shopItem)).thenReturn(true);

        ResponseEntity<Void> response = controller.removeFromCart("1", shopItem);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNull(response.getBody());
    }

    @Test
    void testRemoveFromInvalidCart() {
        Item item = new Item(42, "Item1", 99.99);
        ShopItem shopItem = new ShopItem(item, 22, 20);
        when(cart.removeFromCart("1", shopItem)).thenReturn(false);

        ResponseEntity<Void> response = controller.removeFromCart("1", shopItem);

        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertNull(response.getBody());
    }

    @Test
    void testEmptyCart() {
        when(cart.emptyCart("1")).thenReturn(true);

        ResponseEntity<Void> response = controller.emptyCart("1");

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNull(response.getBody());
    }

    @Test
    void testEmptyInvalidCart() {
        when(cart.emptyCart("1")).thenReturn(false);

        ResponseEntity<Void> response = controller.emptyCart("1");

        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertNull(response.getBody());
    }
}
