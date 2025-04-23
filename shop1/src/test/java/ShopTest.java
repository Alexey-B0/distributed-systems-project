import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.*;

import service.Shop;
import service.ShopItemEntity;
import service.ShopItemRepository;
import service.core.Item;
import service.core.ShopItem;

class ShopTest {

    private ShopItemRepository mockRepository;
    private Shop shop;

    @BeforeEach
    void setup() {
        mockRepository = mock(ShopItemRepository.class);
        shop = new Shop(mockRepository);
    }

    @Test
    void getAll_shouldReturnMappedShopItems() {
        ShopItemEntity entity1 = new ShopItemEntity(new ShopItem(new Item(1, "Item1", 10.0), 22, 5));
        ShopItemEntity entity2 = new ShopItemEntity(new ShopItem(new Item(2, "Item2", 20.0), 22, 3));

        when(mockRepository.findAll()).thenReturn(List.of(entity1, entity2));

        List<ShopItem> result = shop.getAll();

        assertThat(result).hasSize(2);
        assertThat(result.get(0).getItem().getName()).isEqualTo("Item1");
        assertThat(result.get(1).getQuantity()).isEqualTo(3);
    }

    @Test
    void getItem_shouldReturnCorrectShopItem() {
        ShopItemEntity entity = new ShopItemEntity(new ShopItem(new Item(1, "Item1", 10.0), 22, 5));
        when(mockRepository.findById(1)).thenReturn(Optional.of(entity));

        ShopItem result = shop.getItem(1);

        assertThat(result).isNotNull();
        assertThat(result.getItem().getName()).isEqualTo("Item1");
    }

    @Test
    void getItem_shouldReturnNullIfNotFound() {
        when(mockRepository.findById(99)).thenReturn(Optional.empty());

        ShopItem result = shop.getItem(99);

        assertThat(result).isNull();
    }

    @Test
    void reserveItem_shouldSucceedIfStockAvailable() {
        Item item = new Item(1, "Item1", 10.0);
        ShopItem stockItem = new ShopItem(item, 22, 5);
        ShopItem reserveRequest = new ShopItem(item, 22, 2);

        when(mockRepository.findById(1)).thenReturn(Optional.of(new ShopItemEntity(stockItem)));

        boolean result = shop.reserveItem(reserveRequest);

        assertThat(result).isTrue();

        ArgumentCaptor<ShopItemEntity> captor = ArgumentCaptor.forClass(ShopItemEntity.class);
        verify(mockRepository, times(1)).save(captor.capture());

        ShopItemEntity updated = captor.getValue();
        assertThat(updated.getQuantity()).isEqualTo(3); // 5 - 2
    }

    @Test
    void reserveItem_shouldFailIfNotEnoughStock() {
        Item item = new Item(1, "Item1", 10.0);
        ShopItem stockItem = new ShopItem(item, 22, 1);
        ShopItem reserveRequest = new ShopItem(item, 22, 2);

        when(mockRepository.findById(1)).thenReturn(Optional.of(new ShopItemEntity(stockItem)));

        boolean result = shop.reserveItem(reserveRequest);

        assertThat(result).isFalse();
        verify(mockRepository, never()).save(any());
    }

    @Test
    void purchaseItem_shouldReturnReservedItem() {
        Item item = new Item(1, "Item1", 10.0);
        ShopItem reserved = new ShopItem(item, 22, 2);

        when(mockRepository.findById(1)).thenReturn(Optional.of(new ShopItemEntity(
            new ShopItem(item, 22, 10))));
        shop.reserveItem(reserved);

        ShopItem result = shop.purchaseItem(reserved);

        assertThat(result).isEqualTo(reserved);
    }

    @Test
    void purchaseItem_shouldReturnNullIfNotReserved() {
        Item item = new Item(1, "Item1", 10.0);
        ShopItem notReserved = new ShopItem(item, 22, 1);

        ShopItem result = shop.purchaseItem(notReserved);

        assertThat(result).isNull();
    }

    @Test
    void unreserveItem_shouldRestoreQuantity() {
        Item item = new Item(1, "Item1", 10.0);
        ShopItem reserved = new ShopItem(item, 22, 2);
        ShopItem currentStock = new ShopItem(item, 22, 3);

        when(mockRepository.findById(1)).thenReturn(Optional.of(new ShopItemEntity(currentStock)));
        shop.reserveItem(reserved);

        boolean result = shop.unreserveItem(reserved);

        assertThat(result).isTrue();
        verify(mockRepository).save(argThat(entity -> entity.getQuantity() == 5));
    }

    @Test
    void unreserveItem_shouldFailIfNotReserved() {
        Item item = new Item(1, "Item1", 10.0);
        ShopItem notReserved = new ShopItem(item, 22, 1);

        boolean result = shop.unreserveItem(notReserved);

        assertThat(result).isFalse();
    }

    @Test
    void unreserveItem_ItemNotInStock() {
        Item item = new Item(1, "Item1", 10.0);
        ShopItem reserved = new ShopItem(item, 22, 2);
        ShopItem currentStock = new ShopItem(item, 22, 3);

        when(mockRepository.findById(1)).thenReturn(Optional.of(new ShopItemEntity(currentStock)));
        shop.reserveItem(reserved);

        when(mockRepository.findById(1)).thenReturn(Optional.empty());
        boolean result = shop.unreserveItem(reserved);

        assertThat(result).isFalse();
    }
}
