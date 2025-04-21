package service.controller;

import org.springframework.core.ParameterizedTypeReference;
import org.springframework.hateoas.CollectionModel;
import org.springframework.hateoas.EntityModel;
import org.springframework.hateoas.Link;
import org.springframework.hateoas.RepresentationModel;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestTemplate;
import service.core.Item;
import service.core.ShopItem;
import service.core.User;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping(value="/broker")
@CrossOrigin(origins = "${frontend.url}")
public class BrokerController {
    RestTemplate restTemplate = new RestTemplate();

    private final Map<Integer, String> SHOP_SERVICES = Map.of(
            1, "http://shop1:8081/shop"
    );

    private final String USER_SERVICE = "http://userservice:8090/users";

    @GetMapping("")
    public ResponseEntity<RepresentationModel<?>> brokerLinks() {
        RepresentationModel<?> model = new RepresentationModel<>();

        model.add(Link.of("http://localhost:8080/broker").withSelfRel());
        model.add(Link.of("http://localhost:8080/broker/addUser").withRel("addUser"));
        model.add(Link.of("http://localhost:8080/broker/verifyUser").withRel("verifyUser"));
        model.add(Link.of("http://localhost:8080/broker/getAll").withRel("browseItems"));
        model.add(Link.of("http://localhost:8080/broker/get/{itemId}").withRel("getItem"));
        model.add(Link.of("http://localhost:8080/broker/purchase").withRel("purchase"));

        return ResponseEntity.ok(model);
    }

    @PostMapping("/addToCart/{userId}")
    public ResponseEntity<RepresentationModel<?>> addToCart(@RequestBody ShopItem item, @PathVariable String userId) {
        String url = USER_SERVICE + "/addToCart/" + userId;
        HttpEntity<ShopItem> requestEntity = new HttpEntity<>(item);

        ResponseEntity<Void> response = restTemplate.exchange(
                url,
                HttpMethod.POST,
                requestEntity,
                Void.class
        );

        if (response.getStatusCode().is2xxSuccessful()) {
            RepresentationModel<?> model = new RepresentationModel<>();
            model.add(Link.of("http://localhost:8080/broker/addToCart/" + userId).withSelfRel());
            return ResponseEntity.ok(model);
        } else {
            return ResponseEntity.status(response.getStatusCode()).build();
        }
    }

    @DeleteMapping("/removeFromCart/{userId}")
    public ResponseEntity<RepresentationModel<?>> removeFromCart(@RequestBody ShopItem item, @PathVariable String userId) {
        String url = USER_SERVICE + "/removeFromCart/" + userId;
        HttpEntity<ShopItem> requestEntity = new HttpEntity<>(item);

        ResponseEntity<Void> response = restTemplate.exchange(
                url,
                HttpMethod.DELETE,
                requestEntity,
                Void.class
        );

        if (response.getStatusCode().is2xxSuccessful()) {
            RepresentationModel<?> model = new RepresentationModel<>();
            model.add(Link.of("http://localhost:8080/broker/removeFromCart/" + userId).withSelfRel());
            return ResponseEntity.ok(model);
        } else {
            return ResponseEntity.status(response.getStatusCode()).build();
        }
    }

    @GetMapping("/getCart/{userId}")
    public ResponseEntity<CollectionModel<EntityModel<ShopItem>>> getCart(@PathVariable String userId) {
        String url = USER_SERVICE + "/getCart/" + userId;

        ResponseEntity<ArrayList<ShopItem>> response = restTemplate.exchange(
                url,
                HttpMethod.GET,
                null,
                new ParameterizedTypeReference<>() {
                }
        );

        ArrayList<ShopItem> items = response.getBody();

        List<EntityModel<ShopItem>> itemModels = items.stream()
                .map(item -> EntityModel.of(item,
                        Link.of("http://localhost:8080/broker/get/" + item.getItem().getId()).withSelfRel(),
                        Link.of("http://localhost:8080/broker/purchase").withRel("purchase")))
                .collect(Collectors.toList());

        return ResponseEntity.ok(CollectionModel.of(itemModels,
                Link.of("http://localhost:8080/broker/getCart/" + userId).withSelfRel()));
    }

    @DeleteMapping("/emptyCart/{userId}")
    public ResponseEntity<RepresentationModel<?>> emptyCart(@PathVariable String userId) {
        String url = USER_SERVICE + "/emptyCart/" + userId;

        ResponseEntity<Void> response = restTemplate.exchange(
                url,
                HttpMethod.DELETE,
                null,
                Void.class
        );

        if (response.getStatusCode().is2xxSuccessful()) {
            RepresentationModel<?> model = new RepresentationModel<>();
            model.add(Link.of("http://localhost:8080/broker/emptyCart/" + userId).withSelfRel());
            return ResponseEntity.ok(model);
        } else {
            return ResponseEntity.status(response.getStatusCode()).build();
        }
    }

    @PostMapping("/addUser")
    public ResponseEntity<RepresentationModel<?>> addUser(@RequestBody User user) {
        String url = USER_SERVICE + "/addUser";
        HttpEntity<User> requestEntity = new HttpEntity<>(user);

        try {
            ResponseEntity<Void> response = restTemplate.exchange(
                    url,
                    HttpMethod.POST,
                    requestEntity,
                    Void.class
            );

            if (response.getStatusCode().is2xxSuccessful()) {
                RepresentationModel<?> model = new RepresentationModel<>();
                model.add(Link.of("http://localhost:8080/broker/addUser").withSelfRel());
                model.add(Link.of("http://localhost:8080/broker/verifyUser").withRel("verifyUser"));

                return ResponseEntity.ok(model);
            } else {
                return ResponseEntity.status(response.getStatusCode()).build();
            }
        } catch (HttpClientErrorException.Conflict e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PostMapping("/verifyUser")
    public ResponseEntity<EntityModel<User>> verifyUser(@RequestBody User user) {
        String url = USER_SERVICE + "/verifyUser";
        HttpEntity<User> requestEntity = new HttpEntity<>(user);

        try {
            ResponseEntity<User> response = restTemplate.exchange(
                    url,
                    HttpMethod.POST,
                    requestEntity,
                    User.class
            );

            if (response.getStatusCode().is2xxSuccessful()) {
                User userResponse = response.getBody();

                EntityModel<User> entityModel = EntityModel.of(userResponse);
                entityModel.add(Link.of("http://localhost:8080/broker/verifyUser").withSelfRel());
                entityModel.add(Link.of("http://localhost:8080/broker/addUser").withRel("addUser"));

                return ResponseEntity.ok(entityModel);
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/getAll")
    public ResponseEntity<CollectionModel<EntityModel<ShopItem>>> getAll() {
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

        List<EntityModel<ShopItem>> itemModels = shopItems.values().stream()
                .map(item -> EntityModel.of(item,
                        Link.of("http://localhost:8080/broker/get/" + item.getItem().getId()).withSelfRel(),
                        Link.of("http://localhost:8080/broker/purchase").withRel("purchase")))
                .collect(Collectors.toList());

        return ResponseEntity.ok(CollectionModel.of(itemModels,
                Link.of("http://localhost:8080/broker/getAll").withSelfRel()));
    }

    @GetMapping("/get/{itemId}")
    public ResponseEntity<CollectionModel<EntityModel<ShopItem>>> get(@PathVariable Integer itemId) {
        List<EntityModel<ShopItem>> shopItemModels = new ArrayList<>();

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
                    EntityModel<ShopItem> model = EntityModel.of(item,
                            Link.of("http://localhost:8080/broker/get/" + itemId).withSelfRel(),
                            Link.of("http://localhost:8080/broker/purchase").withRel("purchase"));
                    shopItemModels.add(model);
                }
            }
        }

        return ResponseEntity.ok(CollectionModel.of(shopItemModels));
    }

    @PostMapping("/purchase")
    public ResponseEntity<RepresentationModel<?>> purchaseBasket(@RequestBody ArrayList<ShopItem> items) {
        int itemsReserved = reserveItems(items);

        if (itemsReserved != items.size()) {
            cancelReservations(new ArrayList<>(items.subList(0, itemsReserved)));
            return ResponseEntity.status(HttpStatus.CONFLICT).build();
        }

        purchaseItems(items);

        RepresentationModel<?> model = new RepresentationModel<>();
        model.add(Link.of("http://localhost:8080/broker/purchase").withSelfRel());
        model.add(Link.of("http://localhost:8080/broker/getAll").withRel("browse"));

        return ResponseEntity.ok(model);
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
