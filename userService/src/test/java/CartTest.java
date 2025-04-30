import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.entry;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.Mockito.*;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import service.Cart.Cart;
import service.Cart.CartItemEntity;
import service.Cart.CartItemRepository;
import service.core.Item;
import service.core.ShopItem;

public class CartTest {

    private CartItemRepository mockRepository;
    private Cart cart;
    
    @BeforeEach
    void setup() {
        mockRepository = mock(CartItemRepository.class);
        cart = new Cart(mockRepository);
    }

    @Test
    void testGetCartWithSingleItem() {
        CartItemEntity entity1 = new CartItemEntity("1", new ShopItem(new Item(10, "Item1", 20.0), 22, 2));

        when(mockRepository.findByUserId("1")).thenReturn(List.of(entity1));

        List<ShopItem> result = cart.getCart("1");

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getItem().getName()).isEqualTo("Item1");
    }

    @Test
    void testGetCartWithMultipleItems() {
        CartItemEntity entity1 = new CartItemEntity("1", 
        new ShopItem(new Item(10, "Item1", 20.0), 22, 2));
        CartItemEntity entity2 = new CartItemEntity("1", 
        new ShopItem(new Item(10, "Item2", 10.0), 22, 5));

        when(mockRepository.findByUserId("1")).thenReturn(List.of(entity1, entity2));

        List<ShopItem> result = cart.getCart("1");

        assertThat(result).hasSize(2);
        assertThat(result.get(0).getItem().getName()).isEqualTo("Item1");
        assertThat(result.get(1).getQuantity()).isEqualTo(5);
    }

    @Test
    void testAddToCart() {
        Item item = new Item(10, "Item1", 20.0);
        CartItemEntity entity1 = new CartItemEntity("1", new ShopItem(item, 22, 2));

        when(mockRepository.findByUserIdAndItemIdAndShopId("1", 10, 22)).thenReturn(Optional.of(entity1));

        ShopItem shopItem = new ShopItem(item, 22, 1);

        cart.addToCart("1", shopItem);

        verify(mockRepository).save(argThat(entity -> entity.getUserId().equals("1")));
        verify(mockRepository).save(argThat(entity -> entity.getItemId() == 10));
        verify(mockRepository).save(argThat(entity -> entity.getQuantity() == 3));
    }

    @Test
    void testAddMultipleToCart() {
        Item item = new Item(10, "Item1", 20.0);
        CartItemEntity entity1 = new CartItemEntity("1", new ShopItem(item, 22, 2));

        when(mockRepository.findByUserIdAndItemIdAndShopId("1", 10, 22)).thenReturn(Optional.of(entity1));

        ShopItem shopItem = new ShopItem(item, 22, 6);

        cart.addToCart("1", shopItem);

        verify(mockRepository).save(argThat(entity -> entity.getUserId().equals("1")));
        verify(mockRepository).save(argThat(entity -> entity.getItemId() == 10));
        verify(mockRepository).save(argThat(entity -> entity.getQuantity() == 8));
    }

    @Test
    void testAddToCartNotPresent() {
        Item item = new Item(10, "Item1", 20.0);

        when(mockRepository.findByUserIdAndItemIdAndShopId("1", 10, 22)).thenReturn(Optional.empty());

        ShopItem shopItem = new ShopItem(item, 22, 1);

        cart.addToCart("1", shopItem);

        verify(mockRepository, times(1)).save(argThat(entity -> entity.getItemName().equals("Item1")));
    }

    @Test
    void testRemoveFromCart() {
        Item item = new Item(10, "Item1", 20.0);
        CartItemEntity entity1 = new CartItemEntity("1", new ShopItem(item, 22, 2));

        when(mockRepository.findByUserIdAndItemIdAndShopId("1", 10, 22)).thenReturn(Optional.of(entity1));

        ShopItem shopItem = new ShopItem(item, 22, 1);

        cart.removeFromCart("1", shopItem);

        verify(mockRepository).save(argThat(entity -> entity.getUserId().equals("1")));
        verify(mockRepository).save(argThat(entity -> entity.getItemId() == 10));
        verify(mockRepository).save(argThat(entity -> entity.getQuantity() == 1));
    }

    @Test
    void testRemoveMultipleFromCart() {
        Item item = new Item(10, "Item1", 20.0);
        CartItemEntity entity1 = new CartItemEntity("1", new ShopItem(item, 22, 6));

        when(mockRepository.findByUserIdAndItemIdAndShopId("1", 10, 22)).thenReturn(Optional.of(entity1));

        ShopItem shopItem = new ShopItem(item, 22, 3);

        cart.removeFromCart("1", shopItem);

        verify(mockRepository).save(argThat(entity -> entity.getUserId().equals("1")));
        verify(mockRepository).save(argThat(entity -> entity.getItemId() == 10));
        verify(mockRepository).save(argThat(entity -> entity.getQuantity() == 3));
    }

    @Test
    void testRemoveTooMuchFromCart() {
        Item item = new Item(10, "Item1", 20.0);
        CartItemEntity entity1 = new CartItemEntity("1", new ShopItem(item, 22, 6));

        when(mockRepository.findByUserIdAndItemIdAndShopId("1", 10, 22)).thenReturn(Optional.of(entity1));

        ShopItem shopItem = new ShopItem(item, 22, 10);

        cart.removeFromCart("1", shopItem);


        verify(mockRepository, never()).save(any());
    }

    @Test
    void testRemoveExactAmountFromCart() {
        Item item = new Item(10, "Item1", 20.0);
        CartItemEntity entity1 = new CartItemEntity("1", new ShopItem(item, 22, 6));

        when(mockRepository.findByUserIdAndItemIdAndShopId("1", 10, 22)).thenReturn(Optional.of(entity1));

        ShopItem shopItem = new ShopItem(item, 22, 6);

        cart.removeFromCart("1", shopItem);


        verify(mockRepository, times(1)).delete(any());
    }

    @Test
    void testRemoveFromCartNotPresent() {
        Item item = new Item(10, "Item1", 20.0);

        when(mockRepository.findByUserIdAndItemIdAndShopId("1", 10, 22)).thenReturn(Optional.empty());

        ShopItem shopItem = new ShopItem(item, 22, 1);

        cart.removeFromCart("1", shopItem);

        verify(mockRepository, never()).save(any());
    }

    @Test
    void testEmptyCart() {
        cart.emptyCart("1");

        verify(mockRepository, times(1)).deleteByUserId("1");
    }
}
