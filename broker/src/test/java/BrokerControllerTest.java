import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.client.RestTemplate;
import service.controller.BrokerController;
import service.core.Item;
import service.core.ShopItem;

import java.util.ArrayList;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

public class BrokerControllerTest {

    @InjectMocks
    private BrokerController brokerController;

    @Mock
    private RestTemplate restTemplate;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
        ReflectionTestUtils.setField(brokerController, "restTemplate", restTemplate);
    }

    @Test
    void testGetAll() {
        ShopItem shopItem1 = org.mockito.Mockito.mock(ShopItem.class);
        ShopItem shopItem2 = org.mockito.Mockito.mock(ShopItem.class);
        Item innerItem1 = org.mockito.Mockito.mock(Item.class);
        Item innerItem2 = org.mockito.Mockito.mock(Item.class);

        when(shopItem1.getItem()).thenReturn(innerItem1);
        when(innerItem1.getId()).thenReturn(1);
        when(shopItem1.getShopId()).thenReturn(2);

        when(shopItem2.getItem()).thenReturn(innerItem2);
        when(innerItem2.getId()).thenReturn(1);
        when(shopItem2.getShopId()).thenReturn(1);

        ArrayList<ShopItem> serviceResponse = new ArrayList<>(List.of(shopItem1, shopItem2));

        String url = "http://localhost:8081/getAll";
        ResponseEntity<ArrayList<ShopItem>> responseEntity = new ResponseEntity<>(serviceResponse, HttpStatus.OK);
        when(restTemplate.exchange(
                eq(url),
                eq(HttpMethod.GET),
                eq(null),
                any(ParameterizedTypeReference.class)
        )).thenReturn(responseEntity);

        ResponseEntity<ArrayList<ShopItem>> result = brokerController.getAll();

        // Expect only one item (the one with the lower shopId) in the merged result.
        Assertions.assertEquals(1, result.getBody().size());
        ShopItem resultItem = result.getBody().get(0);
        Assertions.assertEquals(1, resultItem.getShopId());
    }

    @Test
    void testGet() {
        ShopItem shopItem = org.mockito.Mockito.mock(ShopItem.class);
        Item innerItem = org.mockito.Mockito.mock(Item.class);

        when(shopItem.getItem()).thenReturn(innerItem);
        when(innerItem.getId()).thenReturn(1);
        when(shopItem.getShopId()).thenReturn(1);

        ArrayList<ShopItem> serviceResponse = new ArrayList<>(List.of(shopItem));

        String url = "http://localhost:8081/getAll";
        ResponseEntity<ArrayList<ShopItem>> responseEntity = new ResponseEntity<>(serviceResponse, HttpStatus.OK);
        when(restTemplate.exchange(
                eq(url),
                eq(HttpMethod.GET),
                eq(null),
                any(ParameterizedTypeReference.class)
        )).thenReturn(responseEntity);

        ResponseEntity<ArrayList<ShopItem>> result = brokerController.get(1);
        Assertions.assertEquals(1, result.getBody().size());
        ShopItem resultItem = result.getBody().get(0);
        Assertions.assertEquals(1, resultItem.getShopId());
    }

    @Test
    void testPurchaseBasketSuccess() {
        // Create a single ShopItem that will successfully reserve and purchase.
        ArrayList<ShopItem> items = new ArrayList<>();
        ShopItem shopItem = org.mockito.Mockito.mock(ShopItem.class);
        Item innerItem = org.mockito.Mockito.mock(Item.class);
        when(shopItem.getItem()).thenReturn(innerItem);
        when(innerItem.getId()).thenReturn(1);
        when(shopItem.getShopId()).thenReturn(1);
        items.add(shopItem);

        String reserveUrl = "http://localhost:8081/reserve";
        ResponseEntity<Boolean> reserveResponse = new ResponseEntity<>(true, HttpStatus.OK);
        when(restTemplate.exchange(
                eq(reserveUrl),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                any(ParameterizedTypeReference.class)
        )).thenReturn(reserveResponse);

        String purchaseUrl = "http://localhost:8081/purchase";
        ResponseEntity<Boolean> purchaseResponse = new ResponseEntity<>(true, HttpStatus.OK);
        when(restTemplate.exchange(
                eq(purchaseUrl),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                any(ParameterizedTypeReference.class)
        )).thenReturn(purchaseResponse);

        ResponseEntity<Void> result = brokerController.purchaseBasket(items);
        Assertions.assertEquals(HttpStatus.OK, result.getStatusCode());

        // Verify that the reserve and purchase endpoints were each called once.
        verify(restTemplate, times(1)).exchange(
                eq(reserveUrl),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                any(ParameterizedTypeReference.class)
        );
        verify(restTemplate, times(1)).exchange(
                eq(purchaseUrl),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                any(ParameterizedTypeReference.class)
        );
    }

    @Test
    void testPurchaseBasketFailure() {
        // Create two ShopItems. First reservation succeeds; second fails.
        ArrayList<ShopItem> items = new ArrayList<>();
        ShopItem shopItem1 = org.mockito.Mockito.mock(ShopItem.class);
        ShopItem shopItem2 = org.mockito.Mockito.mock(ShopItem.class);
        Item innerItem1 = org.mockito.Mockito.mock(Item.class);
        Item innerItem2 = org.mockito.Mockito.mock(Item.class);
        when(shopItem1.getItem()).thenReturn(innerItem1);
        when(innerItem1.getId()).thenReturn(1);
        when(shopItem1.getShopId()).thenReturn(1);
        when(shopItem2.getItem()).thenReturn(innerItem2);
        when(innerItem2.getId()).thenReturn(2);
        when(shopItem2.getShopId()).thenReturn(1);
        items.add(shopItem1);
        items.add(shopItem2);

        String reserveUrl = "http://localhost:8081/reserve";
        // First call returns true, second returns false.
        ResponseEntity<Boolean> reserveResponseTrue = new ResponseEntity<>(true, HttpStatus.OK);
        ResponseEntity<Boolean> reserveResponseFalse = new ResponseEntity<>(false, HttpStatus.OK);
        when(restTemplate.exchange(
                eq(reserveUrl),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                any(ParameterizedTypeReference.class)
        )).thenReturn(reserveResponseTrue, reserveResponseFalse);

        // Stub cancelReservation for the first item.
        String cancelUrl = "http://localhost:8081/cancelReservation";
        ResponseEntity<Boolean> cancelResponse = new ResponseEntity<>(true, HttpStatus.OK);
        when(restTemplate.exchange(
                eq(cancelUrl),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                any(ParameterizedTypeReference.class)
        )).thenReturn(cancelResponse);

        ResponseEntity<Void> result = brokerController.purchaseBasket(items);
        Assertions.assertEquals(HttpStatus.CONFLICT, result.getStatusCode());

        // Verify that reserve was called twice.
        verify(restTemplate, times(2)).exchange(
                eq(reserveUrl),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                any(ParameterizedTypeReference.class)
        );
        // Verify that cancelReservation was called once.
        verify(restTemplate, times(1)).exchange(
                eq(cancelUrl),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                any(ParameterizedTypeReference.class)
        );
        // Ensure that the purchase endpoint was never called.
        verify(restTemplate, never()).exchange(
                org.mockito.ArgumentMatchers.contains("/purchase"),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                any(ParameterizedTypeReference.class)
        );
    }
}
