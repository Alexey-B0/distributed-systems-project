import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.hateoas.CollectionModel;
import org.springframework.hateoas.EntityModel;
import org.springframework.hateoas.RepresentationModel;
import org.springframework.http.*;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestTemplate;
import service.controller.BrokerController;
import service.core.Item;
import service.core.ShopItem;
import service.core.User;

import java.util.ArrayList;
import java.util.List;
import java.util.Iterator;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BrokerControllerTest {

    @InjectMocks
    private BrokerController controller;

    @Mock
    private RestTemplate restTemplate;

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

        ResponseEntity<RepresentationModel<?>> resp = controller.addUser(u);

        assertEquals(HttpStatus.OK, resp.getStatusCode());
        assertTrue(resp.getBody().getLinks().hasLink("self"));
        assertTrue(resp.getBody().getLinks().hasLink("verifyUser"));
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

        ResponseEntity<RepresentationModel<?>> resp = controller.addUser(u);

        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, resp.getStatusCode());
    }

    @Test
    void verifyUser_success() {
        User u = new User("alice","pw");
        User returned = new User("alice","pw");
        when(restTemplate.exchange(
                eq(USER_BASE + "/verifyUser"),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                eq(User.class)
        )).thenReturn(new ResponseEntity<>(returned, HttpStatus.OK));

        ResponseEntity<EntityModel<User>> resp = controller.verifyUser(u);

        assertEquals(HttpStatus.OK, resp.getStatusCode());
        EntityModel<User> body = resp.getBody();
        assertNotNull(body);
        assertEquals(returned, body.getContent());
        assertTrue(body.getLinks().hasLink("self"));
        assertTrue(body.getLinks().hasLink("addUser"));
    }

    @Test
    void verifyUser_notFound() {
        User u = new User("alice","wrong");
        when(restTemplate.exchange(
                eq(USER_BASE + "/verifyUser"),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                eq(User.class)
        )).thenThrow(new HttpClientErrorException(HttpStatus.NOT_FOUND));

        ResponseEntity<EntityModel<User>> resp = controller.verifyUser(u);

        assertEquals(HttpStatus.NOT_FOUND, resp.getStatusCode());
    }

    @Test
    void getAll_returnsAggregated() {
        Item shared = mock(Item.class);
        when(shared.getId()).thenReturn(42);

        ShopItem s1 = mock(ShopItem.class);
        when(s1.getItem()).thenReturn(shared);
        when(s1.getShopId()).thenReturn(2);

        ShopItem s2 = mock(ShopItem.class);
        when(s2.getItem()).thenReturn(shared);
        when(s2.getShopId()).thenReturn(1);

        List<ShopItem> list = List.of(s1, s2);
        when(restTemplate.exchange(
                eq(SHOP_BASE + "/getAll"),
                eq(HttpMethod.GET),
                isNull(),
                any(ParameterizedTypeReference.class)
        )).thenReturn(new ResponseEntity<>(new ArrayList<>(list), HttpStatus.OK));

        ResponseEntity<CollectionModel<EntityModel<ShopItem>>> resp = controller.getAll();

        assertEquals(HttpStatus.OK, resp.getStatusCode());
        CollectionModel<EntityModel<ShopItem>> body = resp.getBody();
        assertNotNull(body);
        assertTrue(body.getLinks().hasLink("self"));
        assertEquals(1, body.getContent().size());
        ShopItem surviving = body.getContent().iterator().next().getContent();
        assertEquals(1, surviving.getShopId());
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

        List<ShopItem> list = List.of(s1, s2);
        when(restTemplate.exchange(
                eq(SHOP_BASE + "/getAll"),
                eq(HttpMethod.GET),
                isNull(),
                any(ParameterizedTypeReference.class)
        )).thenReturn(new ResponseEntity<>(new ArrayList<>(list), HttpStatus.OK));

        ResponseEntity<CollectionModel<EntityModel<ShopItem>>> resp = controller.get(2);

        assertEquals(HttpStatus.OK, resp.getStatusCode());
        CollectionModel<EntityModel<ShopItem>> body = resp.getBody();
        assertNotNull(body);
        assertEquals(1, body.getContent().size());
        ShopItem found = body.getContent().iterator().next().getContent();
        assertEquals(2, found.getItem().getId());
    }

    @Test
    void purchaseBasket_allReserved() {
        Item item = mock(Item.class);
        ShopItem si = mock(ShopItem.class);
        when(si.getItem()).thenReturn(item);
        when(si.getShopId()).thenReturn(1);
        List<ShopItem> basket = List.of(si);

        when(restTemplate.exchange(
                eq(SHOP_BASE + "/reserve"),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                any(ParameterizedTypeReference.class)
        )).thenReturn(ResponseEntity.ok(true));
        when(restTemplate.exchange(
                eq(SHOP_BASE + "/purchase"),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                any(ParameterizedTypeReference.class)
        )).thenReturn(new ResponseEntity<>(HttpStatus.OK));

        ResponseEntity<RepresentationModel<?>> resp = controller.purchaseBasket(new ArrayList<>(basket));

        assertEquals(HttpStatus.OK, resp.getStatusCode());
        assertTrue(resp.getBody().getLinks().hasLink("self"));
        assertTrue(resp.getBody().getLinks().hasLink("browse"));
    }

    @Test
    void purchaseBasket_partialFailure() {
        Item item1 = mock(Item.class);
        ShopItem si1 = mock(ShopItem.class);
        when(si1.getItem()).thenReturn(item1);
        when(si1.getShopId()).thenReturn(1);

        Item item2 = mock(Item.class);
        ShopItem si2 = mock(ShopItem.class);
        when(si2.getItem()).thenReturn(item2);
        when(si2.getShopId()).thenReturn(1);

        List<ShopItem> basket = List.of(si1, si2);

        when(restTemplate.exchange(
                eq(SHOP_BASE + "/reserve"),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                any(ParameterizedTypeReference.class)
        )).thenReturn(ResponseEntity.ok(true))
                .thenReturn(ResponseEntity.ok(false));

        ResponseEntity<RepresentationModel<?>> resp = controller.purchaseBasket(new ArrayList<>(basket));

        assertEquals(HttpStatus.CONFLICT, resp.getStatusCode());
        verify(restTemplate, times(1)).exchange(
                eq(SHOP_BASE + "/cancelReservation"),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                any(ParameterizedTypeReference.class)
        );
    }
}
