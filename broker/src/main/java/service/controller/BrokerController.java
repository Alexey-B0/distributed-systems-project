package service.controller;

import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestTemplate;
import service.core.ShopItem;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.Map;

@RestController
public class BrokerController {
    RestTemplate restTemplate = new RestTemplate();

    private final Map<String, String> SHOP_SERVICES = Map.of(
            "Shop1", "http://localhost:8081"
    );

    @GetMapping("/getAll")
    public ResponseEntity<ArrayList<ShopItem>> getAll() {
        HashMap<Integer, ShopItem> shopItems = new HashMap<>();

        for (Map.Entry<String, String> entry : SHOP_SERVICES.entrySet()) {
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
    public ResponseEntity<ArrayList<ShopItem>> get(int itemId) {
        ArrayList<ShopItem> shopItems = new ArrayList<>();

        for (Map.Entry<String, String> entry : SHOP_SERVICES.entrySet()) {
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
}
