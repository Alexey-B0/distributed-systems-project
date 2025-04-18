import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.*;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestTemplate;
import service.controller.BrokerController;
import service.core.Item;
import service.core.ShopItem;
import service.core.User;

import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BrokerControllerTest {

    @InjectMocks
    private BrokerController controller;

    @Mock
    private RestTemplate restTemplate;

    // Helper constants
    private static final String USER_BASE = "http://userservice:8090/users";
    private static final String SHOP_BASE = "http://shop1:8081/shop";

    @Test
    void addUser_success() {
        User u = new User("alice","pw");
        when(restTemplate.exchange(
                eq(USER_BASE + "/addUser"),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                eq(Void.class)
        )).thenReturn(new ResponseEntity<>(HttpStatus.OK));

        ResponseEntity<Void> resp = controller.addUser(u);
        assertEquals(HttpStatus.OK, resp.getStatusCode());
    }

    @Test
    void addUser_failure() {
        User u = new User("bob","pw");
        when(restTemplate.exchange(
                eq(USER_BASE + "/addUser"),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                eq(Void.class)
        )).thenReturn(new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR));

        ResponseEntity<Void> resp = controller.addUser(u);
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, resp.getStatusCode());
    }

    @Test
    void getUser_success() {
        User u = new User("alice","pw");
        when(restTemplate.exchange(
                eq(USER_BASE + "/getUser"),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                eq(Void.class)
        )).thenReturn(new ResponseEntity<>(HttpStatus.OK));

        ResponseEntity<Void> resp = controller.getUser(u);
        assertEquals(HttpStatus.OK, resp.getStatusCode());
    }

    @Test
    void getUser_notFound() {
        User u = new User("alice","wrong");
        when(restTemplate.exchange(
                eq(USER_BASE + "/getUser"),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                eq(Void.class)
        )).thenThrow(new HttpClientErrorException(HttpStatus.NOT_FOUND));

        ResponseEntity<Void> resp = controller.getUser(u);
        assertEquals(HttpStatus.NOT_FOUND, resp.getStatusCode());
    }

    @Test
    void getAll_returnsAggregated() {
        // Mock two items with same id but different shopIds
        Item shared = mock(Item.class);
        when(shared.getId()).thenReturn(42);

        ShopItem s1 = mock(ShopItem.class);
        when(s1.getItem()).thenReturn(shared);
        when(s1.getShopId()).thenReturn(2);

        ShopItem s2 = mock(ShopItem.class);
        when(s2.getItem()).thenReturn(shared);
        when(s2.getShopId()).thenReturn(1);

        ArrayList<ShopItem> list = new ArrayList<>(List.of(s1, s2));
        when(restTemplate.exchange(
                eq(SHOP_BASE + "/getAll"),
                eq(HttpMethod.GET),
                isNull(),
                any(ParameterizedTypeReference.class)
        )).thenReturn(new ResponseEntity<>(list, HttpStatus.OK));

        ResponseEntity<ArrayList<ShopItem>> resp = controller.getAll();
        assertEquals(HttpStatus.OK, resp.getStatusCode());
        ArrayList<ShopItem> body = resp.getBody();
        assertNotNull(body);
        // only the ShopItem with the lower shopId (1) should survive
        assertEquals(1, body.size());
        assertEquals(1, body.get(0).getShopId());
    }

    @Test
    void getById_filtersCorrectly() {
        Item i1 = mock(Item.class);
        Item i2 = mock(Item.class);
        when(i2.getId()).thenReturn(2);

        ShopItem s1 = mock(ShopItem.class);
        when(s1.getItem()).thenReturn(i1);
        ShopItem s2 = mock(ShopItem.class);
        when(s2.getItem()).thenReturn(i2);

        ArrayList<ShopItem> list = new ArrayList<>(List.of(s1, s2));
        when(restTemplate.exchange(
                eq(SHOP_BASE + "/getAll"),
                eq(HttpMethod.GET),
                isNull(),
                any(ParameterizedTypeReference.class)
        )).thenReturn(new ResponseEntity<>(list, HttpStatus.OK));

        ResponseEntity<ArrayList<ShopItem>> resp = controller.get(2);
        ArrayList<ShopItem> body = resp.getBody();
        assertNotNull(body);
        assertEquals(1, body.size());
        assertEquals(2, body.get(0).getItem().getId());
    }

    @Test
    void purchaseBasket_allReserved() {
        // One item that’ll be successfully reserved & purchased
        Item item = mock(Item.class);
        ShopItem si = mock(ShopItem.class);
        when(si.getItem()).thenReturn(item);
        when(si.getShopId()).thenReturn(1);
        ArrayList<ShopItem> basket = new ArrayList<>(List.of(si));

        // reserve → true
        when(restTemplate.exchange(
                eq(SHOP_BASE + "/reserve"),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                any(ParameterizedTypeReference.class)
        )).thenReturn(ResponseEntity.ok(true));
        // purchase → OK
        when(restTemplate.exchange(
                eq(SHOP_BASE + "/purchase"),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                any(ParameterizedTypeReference.class)
        )).thenReturn(new ResponseEntity<>(HttpStatus.OK));

        ResponseEntity<Void> resp = controller.purchaseBasket(basket);
        assertEquals(HttpStatus.OK, resp.getStatusCode());
    }

    @Test
    void purchaseBasket_partialFailure() {
        // Two items; first reserves OK, second fails
        Item item1 = mock(Item.class);
        ShopItem si1 = mock(ShopItem.class);
        when(si1.getItem()).thenReturn(item1);
        when(si1.getShopId()).thenReturn(1);

        Item item2 = mock(Item.class);
        ShopItem si2 = mock(ShopItem.class);
        when(si2.getItem()).thenReturn(item2);
        when(si2.getShopId()).thenReturn(1);

        ArrayList<ShopItem> basket = new ArrayList<>(List.of(si1, si2));

        when(restTemplate.exchange(
                eq(SHOP_BASE + "/reserve"),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                any(ParameterizedTypeReference.class)
        )).thenReturn(ResponseEntity.ok(true))   // first
                .thenReturn(ResponseEntity.ok(false)); // second

        ResponseEntity<Void> resp = controller.purchaseBasket(basket);
        assertEquals(HttpStatus.CONFLICT, resp.getStatusCode());

        // verify that cancelReservations was invoked on the first only
        verify(restTemplate, times(1)).exchange(
                eq(SHOP_BASE + "/cancelReservation"),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                any(ParameterizedTypeReference.class)
        );
    }
}
