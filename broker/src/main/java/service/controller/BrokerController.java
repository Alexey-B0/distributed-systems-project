package service.controller;

import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestTemplate;
import service.core.Item;
import service.core.ShopItem;
import service.core.User;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping(value="/broker")
@CrossOrigin(origins = "${frontend.url}")
public class BrokerController {
    RestTemplate restTemplate = new RestTemplate();

    private final Map<Integer, String> SHOP_SERVICES = Map.of(
            1, "http://shop1:8081/shop"
    );

    private final String USER_SERVICE = "http://userservice:8090/users";

    @PostMapping("/addUser")
    public ResponseEntity<Void> addUser(@RequestBody User user) {
        String url = USER_SERVICE + "/addUser";
        HttpEntity<User> requestEntity = new HttpEntity<>(user);

        ResponseEntity<Void> response = restTemplate.exchange(
                url,
                HttpMethod.POST,
                requestEntity,
                Void.class
        );

        if (response.getStatusCode().is2xxSuccessful()) {
            return ResponseEntity.ok().build();
        } else {
            return ResponseEntity.status(500).build();
        }
    }

    @PostMapping("/getUser")
    public ResponseEntity<Void> getUser(@RequestBody User user) {
        String url = USER_SERVICE + "/getUser";
        HttpEntity<User> requestEntity = new HttpEntity<>(user);

        try {
            ResponseEntity<Void> response = restTemplate.exchange(
                    url,
                    HttpMethod.POST,
                    requestEntity,
                    Void.class
            );

            if (response.getStatusCode().is2xxSuccessful()) {
                return ResponseEntity.ok().build();
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }

    }

    @GetMapping("/getAll")
    public ResponseEntity<ArrayList<ShopItem>> getAll() {
        HashMap<Integer, ShopItem> shopItems = new HashMap<>();

        for (Map.Entry<Integer, String> entry : SHOP_SERVICES.entrySet()) {
            String url = entry.getValue() + "/getAll";

            ResponseEntity<ArrayList<ShopItem>> response = restTemplate.exchange(
                    url,
                    HttpMethod.GET,
                    null,
                    new ParameterizedTypeReference<>() {
                    }
            );
            ArrayList<ShopItem> items = response.getBody();

            for (ShopItem item : items) {
                int itemId = item.getItem().getId();
                if (!shopItems.containsKey(itemId) || shopItems.get(itemId).getShopId() > item.getShopId()) {
                    shopItems.put(itemId, item);
                }
            }
        }

        return ResponseEntity.ok(new ArrayList<>(shopItems.values()));
    }

    @GetMapping("/get/{itemId}")
    public ResponseEntity<ArrayList<ShopItem>> get(@PathVariable Integer itemId) {
        ArrayList<ShopItem> shopItems = new ArrayList<>();

        for (Map.Entry<Integer, String> entry : SHOP_SERVICES.entrySet()) {
            String url = entry.getValue() + "/getAll";

            ResponseEntity<ArrayList<ShopItem>> response = restTemplate.exchange(
                    url,
                    HttpMethod.GET,
                    null,
                    new ParameterizedTypeReference<>() {
                    }
            );
            ArrayList<ShopItem> items = response.getBody();

            for (ShopItem item : items) {
                if (item.getItem().getId() == itemId) {
                    shopItems.add(item);
                }
            }
        }

        return ResponseEntity.ok(shopItems);
    }

    @PostMapping("/purchase")
    public ResponseEntity<Void> purchaseBasket(@RequestBody ArrayList<ShopItem> items) {
        int itemsReserved = reserveItems(items);

        if (itemsReserved != items.size()) {
            cancelReservations(new ArrayList<>(items.subList(0, itemsReserved)));
            return ResponseEntity.status(HttpStatus.CONFLICT).build();
        }

        purchaseItems(items);

        return ResponseEntity.ok().build();
    }

    private int reserveItems(ArrayList<ShopItem> items) {
        int i;
        for (i=0; i<items.size(); i++) {
            ShopItem item = items.get(i);
            String url = SHOP_SERVICES.get(item.getShopId()) + "/reserve";

            HttpEntity<Item> requestEntity = new HttpEntity<>(item.getItem());
            ResponseEntity<Boolean> response = restTemplate.exchange(
                    url,
                    HttpMethod.POST,
                    requestEntity,
                    new ParameterizedTypeReference<>() {
                    }
            );

            if (!response.getBody()) {
                return i;
            }
        }

        return i;
    }

    private void purchaseItems(ArrayList<ShopItem> items) {
        for (ShopItem item : items) {
            String url = SHOP_SERVICES.get(item.getShopId()) + "/purchase";

            HttpEntity<Item> requestEntity = new HttpEntity<>(item.getItem());
            restTemplate.exchange(
                    url,
                    HttpMethod.POST,
                    requestEntity,
                    new ParameterizedTypeReference<>() {
                    }
            );
        }
    }

    private void cancelReservations(ArrayList<ShopItem> items) {
        for (ShopItem item : items) {
            String url = SHOP_SERVICES.get(item.getShopId()) + "/cancelReservation";

            HttpEntity<Item> requestEntity = new HttpEntity<>(item.getItem());
            restTemplate.exchange(
                    url,
                    HttpMethod.POST,
                    requestEntity,
                    new ParameterizedTypeReference<>() {
                    }
            );
        }
    }
}
