import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.*;
import org.springframework.cloud.client.ServiceInstance;
import org.springframework.cloud.client.discovery.DiscoveryClient;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.hateoas.*;
import org.springframework.http.*;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestTemplate;
import service.controller.BrokerController;
import service.core.*;

import java.net.URI;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class BrokerControllerTest {

    private BrokerController controller;

    @Mock
    private DiscoveryClient discoveryClient;

    @Mock
    private RestTemplate restTemplate;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
        controller = new BrokerController();
        // inject mocks
        ReflectionTestUtils.setField(controller, "discoveryClient", discoveryClient);
        ReflectionTestUtils.setField(controller, "restTemplate", restTemplate);
    }

    // ===== getShopServices / getUserService =====

    @Test
    void getShopServices_success() {
        // discoveryClient.getServices contains one "shop-service"
        when(discoveryClient.getServices()).thenReturn(List.of("shop-service", "other"));
        ServiceInstance shopInstance = mock(ServiceInstance.class);
        when(shopInstance.getUri()).thenReturn(URI.create("http://shop1"));
        when(discoveryClient.getInstances("shop-service")).thenReturn(List.of(shopInstance));
        // stub GET /shop/getShopId → 42
        when(restTemplate.exchange(
                eq("http://shop1/shop/getShopId"),
                eq(HttpMethod.GET),
                isNull(),
                any(ParameterizedTypeReference.class)))
                .thenReturn(new ResponseEntity<>(42, HttpStatus.OK));

        Map<Integer, String> services = controller.getShopServices();
        assertEquals(1, services.size());
        assertEquals("http://shop1/shop", services.get(42));
    }

    @Test
    void getShopServices_noShops_throws() {
        when(discoveryClient.getServices()).thenReturn(List.of("foo", "bar"));
        assertThrows(RuntimeException.class, () -> controller.getShopServices());
    }

    @Test
    void getUserService_success() {
        ServiceInstance userInstance = mock(ServiceInstance.class);
        when(userInstance.getUri()).thenReturn(URI.create("http://usersvc"));
        when(discoveryClient.getInstances("userservice")).thenReturn(List.of(userInstance));

        String url = controller.getUserService();
        assertEquals("http://usersvc/users", url);
    }

    @Test
    void getUserService_none_throws() {
        when(discoveryClient.getInstances("userservice")).thenReturn(Collections.emptyList());
        assertThrows(RuntimeException.class, () -> controller.getUserService());
    }

    // ===== brokerLinks =====

    @Test
    void brokerLinks_containsAllRels() {
        ResponseEntity<RepresentationModel<?>> resp = controller.brokerLinks();
        assertEquals(HttpStatus.OK, resp.getStatusCode());
        RepresentationModel<?> body = resp.getBody();
        assertNotNull(body);
        List<String> rels = body.getLinks().stream().map(Link::getRel).map(LinkRelation::value).toList();
        assertTrue(rels.containsAll(List.of("self", "addUser", "verifyUser", "getAll", "getItem", "purchase", "addToCart", "removeFromCart", "getCart", "emptyCart")));
    }

    // ===== addToCart / removeFromCart =====

    @Test
    void addToCart_success() {
        // prepare user service
        ServiceInstance userInstance = mock(ServiceInstance.class);
        when(userInstance.getUri()).thenReturn(URI.create("http://usersvc"));
        when(discoveryClient.getInstances("userservice")).thenReturn(List.of(userInstance));
        // stub POST → 200
        ShopItem dummy = mock(ShopItem.class);
        when(restTemplate.exchange(
                eq("http://usersvc/users/addToCart/alice"),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                eq(Void.class)))
                .thenReturn(ResponseEntity.ok().build());

        var resp = controller.addToCart(dummy, "alice");
        assertEquals(HttpStatus.OK, resp.getStatusCode());
        assertTrue(resp.getBody().getLinks().stream()
                .anyMatch(l -> l.getRel().value().equals("self") &&
                        l.getHref().endsWith("/addToCart/alice")));
    }

    @Test
    void addToCart_failureForwardsStatus() {
        ServiceInstance userInstance = mock(ServiceInstance.class);
        when(userInstance.getUri()).thenReturn(URI.create("http://u"));
        when(discoveryClient.getInstances("userservice")).thenReturn(List.of(userInstance));
        when(restTemplate.exchange(anyString(), eq(HttpMethod.POST), any(), eq(Void.class)))
                .thenReturn(new ResponseEntity<>(HttpStatus.BAD_REQUEST));

        var resp = controller.addToCart(mock(ShopItem.class), "bob");
        assertEquals(HttpStatus.BAD_REQUEST, resp.getStatusCode());
    }

    @Test
    void removeFromCart_success() {
        ServiceInstance u = mock(ServiceInstance.class);
        when(u.getUri()).thenReturn(URI.create("http://u"));
        when(discoveryClient.getInstances("userservice")).thenReturn(List.of(u));
        when(restTemplate.exchange(
                contains("/removeFromCart/jane"),
                eq(HttpMethod.DELETE),
                any(HttpEntity.class),
                eq(Void.class)))
                .thenReturn(ResponseEntity.ok().build());

        var resp = controller.removeFromCart(mock(ShopItem.class), "jane");
        assertEquals(HttpStatus.OK, resp.getStatusCode());
        assertTrue(resp.getBody().getLinks().stream()
                .anyMatch(l -> l.getHref().endsWith("/removeFromCart/jane")));
    }

    @Test
    void removeFromCart_failure() {
        ServiceInstance u = mock(ServiceInstance.class);
        when(u.getUri()).thenReturn(URI.create("http://u"));
        when(discoveryClient.getInstances("userservice")).thenReturn(List.of(u));
        when(restTemplate.exchange(anyString(), eq(HttpMethod.DELETE), any(), eq(Void.class)))
                .thenReturn(new ResponseEntity<>(HttpStatus.NOT_FOUND));

        var resp = controller.removeFromCart(mock(ShopItem.class), "joe");
        assertEquals(HttpStatus.NOT_FOUND, resp.getStatusCode());
    }

    // ===== getCart =====

    @Test
    void getCart_returnsItemsWithLinks() {
        ServiceInstance u = mock(ServiceInstance.class);
        when(u.getUri()).thenReturn(URI.create("http://u"));
        when(discoveryClient.getInstances("userservice")).thenReturn(List.of(u));

        ShopItem si = mock(ShopItem.class);
        Item item = mock(Item.class);
        when(item.getId()).thenReturn(7);
        when(si.getItem()).thenReturn(item);
        when(si.getShopId()).thenReturn(99);

        List<ShopItem> list = List.of(si);
        when(restTemplate.exchange(
                contains("/getCart/bob"),
                eq(HttpMethod.GET),
                isNull(),
                any(ParameterizedTypeReference.class)))
                .thenReturn(new ResponseEntity<>(new ArrayList<>(list), HttpStatus.OK));

        var resp = controller.getCart("bob");
        assertEquals(HttpStatus.OK, resp.getStatusCode());
        CollectionModel<EntityModel<ShopItem>> cm = resp.getBody();
        assertNotNull(cm);
        assertEquals(1, cm.getContent().size());
        EntityModel<ShopItem> em = cm.getContent().iterator().next();
        assertSame(si, em.getContent());
        assertTrue(cm.getLinks().stream().anyMatch(l -> l.getHref().endsWith("/getCart/bob")));
    }

    // ===== emptyCart =====

    @Test
    void emptyCart_success() {
        ServiceInstance u = mock(ServiceInstance.class);
        when(u.getUri()).thenReturn(URI.create("http://u"));
        when(discoveryClient.getInstances("userservice")).thenReturn(List.of(u));
        when(restTemplate.exchange(
                contains("/emptyCart/alex"),
                eq(HttpMethod.DELETE),
                isNull(),
                eq(Void.class)))
                .thenReturn(ResponseEntity.ok().build());

        var resp = controller.emptyCart("alex");
        assertEquals(HttpStatus.OK, resp.getStatusCode());
        assertTrue(resp.getBody().getLinks().stream()
                .anyMatch(l -> l.getHref().endsWith("/emptyCart/alex")));
    }

    @Test
    void emptyCart_failure() {
        ServiceInstance u = mock(ServiceInstance.class);
        when(u.getUri()).thenReturn(URI.create("http://u"));
        when(discoveryClient.getInstances("userservice")).thenReturn(List.of(u));
        when(restTemplate.exchange(anyString(), eq(HttpMethod.DELETE), any(), eq(Void.class)))
                .thenReturn(new ResponseEntity<>(HttpStatus.BAD_GATEWAY));

        var resp = controller.emptyCart("sam");
        assertEquals(HttpStatus.BAD_GATEWAY, resp.getStatusCode());
    }

    // ===== addUser =====

    @Test
    void addUser_success() {
        ServiceInstance u = mock(ServiceInstance.class);
        when(u.getUri()).thenReturn(URI.create("http://u"));
        when(discoveryClient.getInstances("userservice")).thenReturn(List.of(u));
        when(restTemplate.exchange(
                eq("http://u/users/addUser"),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                eq(Void.class)))
                .thenReturn(ResponseEntity.ok().build());

        User usr = mock(User.class);
        var resp = controller.addUser(usr);
        assertEquals(HttpStatus.OK, resp.getStatusCode());
        List<String> rels = resp.getBody().getLinks().stream().map(Link::getRel).map(LinkRelation::value).toList();
        assertTrue(rels.containsAll(List.of("self","verifyUser")));
    }

    @Test
    void addUser_conflict() {
        ServiceInstance u = mock(ServiceInstance.class);
        when(u.getUri()).thenReturn(URI.create("http://u"));
        when(discoveryClient.getInstances("userservice")).thenReturn(List.of(u));
        when(restTemplate.exchange(anyString(), eq(HttpMethod.POST), any(), eq(Void.class)))
                .thenThrow(new HttpClientErrorException(HttpStatus.CONFLICT));

        var resp = controller.addUser(mock(User.class));
        assertEquals(HttpStatus.CONFLICT, resp.getStatusCode());
    }

    @Test
    void addUser_otherError() {
        ServiceInstance u = mock(ServiceInstance.class);
        when(u.getUri()).thenReturn(URI.create("http://u"));
        when(discoveryClient.getInstances("userservice")).thenReturn(List.of(u));
        when(restTemplate.exchange(anyString(), eq(HttpMethod.POST), any(), eq(Void.class)))
                .thenThrow(new RuntimeException("oops"));

        var resp = controller.addUser(mock(User.class));
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, resp.getStatusCode());
    }

    // ===== verifyUser =====

    @Test
    void verifyUser_success() {
        ServiceInstance u = mock(ServiceInstance.class);
        when(u.getUri()).thenReturn(URI.create("http://u"));
        when(discoveryClient.getInstances("userservice")).thenReturn(List.of(u));

        User usr = mock(User.class);
        when(restTemplate.exchange(
                eq("http://u/users/verifyUser"),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                eq(User.class)))
                .thenReturn(new ResponseEntity<>(usr, HttpStatus.OK));

        var resp = controller.verifyUser(usr);
        assertEquals(HttpStatus.OK, resp.getStatusCode());
        EntityModel<User> em = resp.getBody();
        assertSame(usr, em.getContent());
        List<String> rels = em.getLinks().stream().map(Link::getRel).map(LinkRelation::value).toList();
        assertTrue(rels.containsAll(List.of("self","addUser")));
    }

    @Test
    void verifyUser_notFound_on400() {
        ServiceInstance u = mock(ServiceInstance.class);
        when(u.getUri()).thenReturn(URI.create("http://u"));
        when(discoveryClient.getInstances("userservice")).thenReturn(List.of(u));
        when(restTemplate.exchange(anyString(), eq(HttpMethod.POST), any(), eq(User.class)))
                .thenReturn(new ResponseEntity<>(HttpStatus.NOT_FOUND));

        var resp = controller.verifyUser(mock(User.class));
        assertEquals(HttpStatus.NOT_FOUND, resp.getStatusCode());
    }

    @Test
    void verifyUser_notFound_onException() {
        ServiceInstance u = mock(ServiceInstance.class);
        when(u.getUri()).thenReturn(URI.create("http://u"));
        when(discoveryClient.getInstances("userservice")).thenReturn(List.of(u));
        when(restTemplate.exchange(anyString(), eq(HttpMethod.POST), any(), eq(User.class)))
                .thenThrow(new RuntimeException("err"));

        var resp = controller.verifyUser(mock(User.class));
        assertEquals(HttpStatus.NOT_FOUND, resp.getStatusCode());
    }

    // ===== getAll =====

    @Test
    void getAll_picksLowestShopIdPerItem() {
        // spy controller to override getShopServices
        var spy = spy(controller);
        Map<Integer,String> services = Map.of(
                1, "http://s1/shop",
                2, "http://s2/shop"
        );
        doReturn(services).when(spy).getShopServices();

        // stub s1 returns item1(shopId=1)
        ShopItem si1 = mock(ShopItem.class);
        when(si1.getShopId()).thenReturn(1);
        Item it1 = mock(Item.class);
        when(it1.getId()).thenReturn(10);
        when(si1.getItem()).thenReturn(it1);
        when(restTemplate.exchange(
                eq("http://s1/shop/getAll"),
                eq(HttpMethod.GET),
                isNull(),
                any(ParameterizedTypeReference.class)))
                .thenReturn(new ResponseEntity<>(new ArrayList<>(List.of(si1)), HttpStatus.OK));

        // stub s2 returns item1(shopId=2) and item2(shopId=2)
        ShopItem si2a = mock(ShopItem.class), si2b = mock(ShopItem.class);
        when(si2a.getShopId()).thenReturn(2);
        when(si2b.getShopId()).thenReturn(2);
        Item it2a = mock(Item.class), it2b = mock(Item.class);
        when(it2a.getId()).thenReturn(10);
        when(it2b.getId()).thenReturn(20);
        when(si2a.getItem()).thenReturn(it2a);
        when(si2b.getItem()).thenReturn(it2b);
        when(restTemplate.exchange(
                eq("http://s2/shop/getAll"),
                eq(HttpMethod.GET),
                isNull(),
                any(ParameterizedTypeReference.class)))
                .thenReturn(new ResponseEntity<>(new ArrayList<>(List.of(si2a, si2b)), HttpStatus.OK));

        var resp = spy.getAll();
        assertEquals(HttpStatus.OK, resp.getStatusCode());
        CollectionModel<EntityModel<ShopItem>> cm = resp.getBody();
        // expect two items: id=10 from shop1, and id=20 from shop2
        assertEquals(2, cm.getContent().size());
        List<Integer> ids = cm.getContent().stream()
                .map(EntityModel::getContent)
                .map(si -> si.getItem().getId())
                .toList();
        assertTrue(ids.containsAll(List.of(10,20)));
    }

    // ===== get(itemId) =====

    @Test
    void getById_aggregatesAllShops() {
        var spy = spy(controller);
        Map<Integer,String> services = Map.of(
                5, "http://s1/shop",
                6, "http://s2/shop"
        );
        doReturn(services).when(spy).getShopServices();
        // s1: returns one matching
        ShopItem a = mock(ShopItem.class);
        when(a.getItem()).thenReturn(mock(Item.class));
        when(a.getItem().getId()).thenReturn(99);
        when(restTemplate.exchange(
                eq("http://s1/shop/getItems/99"),
                eq(HttpMethod.GET),
                isNull(),
                any(ParameterizedTypeReference.class)))
                .thenReturn(new ResponseEntity<>(new ArrayList<>(List.of(a)), HttpStatus.OK));
        // s2: returns empty
        when(restTemplate.exchange(
                eq("http://s2/shop/getItems/99"),
                eq(HttpMethod.GET),
                isNull(),
                any(ParameterizedTypeReference.class)))
                .thenReturn(new ResponseEntity<>(new ArrayList<>(List.of()), HttpStatus.OK));

        var resp = spy.get(99);
        assertEquals(HttpStatus.OK, resp.getStatusCode());
        CollectionModel<EntityModel<ShopItem>> cm = resp.getBody();
        assertEquals(1, cm.getContent().size());
        assertSame(a, cm.getContent().iterator().next().getContent());
    }

    // ===== purchaseBasket =====

    @Test
    void purchaseBasket_allReserved_thenPurchased() {
        var spy = spy(controller);
        Map<Integer,String> services = Map.of(
                1, "http://s1",
                2, "http://s2"
        );
        doReturn(services).when(spy).getShopServices();

        // two items
        ShopItem i1 = mock(ShopItem.class), i2 = mock(ShopItem.class);
        when(i1.getShopId()).thenReturn(1);
        when(i1.getItem()).thenReturn(mock(Item.class));
        when(i2.getShopId()).thenReturn(2);
        when(i2.getItem()).thenReturn(mock(Item.class));
        ArrayList<ShopItem> basket = new ArrayList<>(List.of(i1,i2));

        // reserve: both succeed
        when(restTemplate.exchange(
                contains("/reserve"),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                any(ParameterizedTypeReference.class)))
                .thenReturn(new ResponseEntity<>(true, HttpStatus.OK));

        // purchase calls
        when(restTemplate.exchange(contains("/purchase"),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                any(ParameterizedTypeReference.class)))
                .thenReturn(new ResponseEntity<>(true, HttpStatus.OK));

        var resp = spy.purchaseBasket(basket);
        assertEquals(HttpStatus.OK, resp.getStatusCode());
        // verify reserve called twice
        verify(restTemplate, times(2)).exchange(
                contains("/reserve"),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                any(ParameterizedTypeReference.class));
        // verify purchase called twice
        verify(restTemplate, times(2)).exchange(
                contains("/purchase"),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                any(ParameterizedTypeReference.class));
    }

    @Test
    void purchaseBasket_partialReserveFailure_thenCancelled() {
        var spy = spy(controller);
        Map<Integer,String> services = Map.of(1,"http://s1",2,"http://s2");
        doReturn(services).when(spy).getShopServices();

        ShopItem a = mock(ShopItem.class), b = mock(ShopItem.class);
        when(a.getShopId()).thenReturn(1);
        when(b.getShopId()).thenReturn(2);
        when(a.getItem()).thenReturn(mock(Item.class));
        when(b.getItem()).thenReturn(mock(Item.class));
        ArrayList<ShopItem> basket = new ArrayList<>(List.of(a,b));

        // first reserve OK, second false
        when(restTemplate.exchange(
                contains("/reserve"),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                any(ParameterizedTypeReference.class)))
                .thenReturn(new ResponseEntity<>(true, HttpStatus.OK))
                .thenReturn(new ResponseEntity<>(false, HttpStatus.OK));

        var resp = spy.purchaseBasket(basket);
        assertEquals(HttpStatus.CONFLICT, resp.getStatusCode());
        // verify cancelReservation on only first item
        verify(restTemplate, times(1)).exchange(
                contains("/cancelReservation"),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                any(ParameterizedTypeReference.class));
        // ensure purchase not called
        verify(restTemplate, never()).exchange(
                contains("/purchase"),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                any(ParameterizedTypeReference.class));
    }
}
