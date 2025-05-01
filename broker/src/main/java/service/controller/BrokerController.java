package service.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cloud.client.ServiceInstance;
import org.springframework.cloud.client.discovery.DiscoveryClient;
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
import org.springframework.web.bind.annotation.PutMapping;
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

    private final String SELF_URL = "http://localhost:8080/broker";

    @Autowired
    private DiscoveryClient discoveryClient;

    public Map<Integer, String> getShopServices(){
        Map<Integer, String> SHOP_SERVICES = new HashMap<>();
        List<ServiceInstance> instances = new ArrayList<>();
        List<String> serviceIds = discoveryClient.getServices();

        for (String serviceId : serviceIds) {
            String lowerCaseId = serviceId.toLowerCase();
            if (lowerCaseId.contains("shop")) {
                instances.addAll(discoveryClient.getInstances(serviceId));
            }
        }

        if (instances.isEmpty()) {
            throw new RuntimeException("No shop instances found");
        }

        for (ServiceInstance instance : instances) {
            String url = instance.getUri().toString() + "/shop/getShopId";
            ResponseEntity<Integer> response = restTemplate.exchange(
                    url,
                    HttpMethod.GET,
                    null,
                    new ParameterizedTypeReference<>() {
                    }
            );
            int shopId = response.getBody();

            SHOP_SERVICES.put(shopId, instance.getUri().toString() + "/shop");
        }
        return SHOP_SERVICES;
    }

    public String getUserService() {
        List<ServiceInstance> instances = discoveryClient.getInstances("userservice");
        
        if (instances.isEmpty()) {
            throw new RuntimeException("No userserivce instances found");
        }

        return instances.get(0).getUri().toString() + "/users";
    }


    @GetMapping("")
    public ResponseEntity<RepresentationModel<?>> brokerLinks() {
        RepresentationModel<?> model = new RepresentationModel<>();

        model.add(Link.of(SELF_URL).withSelfRel());
        model.add(Link.of(SELF_URL + "/addUser").withRel("addUser"));
        model.add(Link.of(SELF_URL + "/verifyUser").withRel("verifyUser"));
        model.add(Link.of(SELF_URL + "/getAll").withRel("getAll"));
        model.add(Link.of(SELF_URL + "/get/{itemId}").withRel("getItem"));
        model.add(Link.of(SELF_URL + "/purchase").withRel("purchase"));
        model.add(Link.of(SELF_URL + "/addToCart/{userId}").withRel("addToCart"));
        model.add(Link.of(SELF_URL + "/removeFromCart/{userId}").withRel("removeFromCart"));
        model.add(Link.of(SELF_URL + "/getCart/{userId}").withRel("getCart"));
        model.add(Link.of(SELF_URL + "/emptyCart/{userId}").withRel("emptyCart"));

        return ResponseEntity.ok(model);
    }

    @PostMapping("/addToCart/{userId}")
    public ResponseEntity<RepresentationModel<?>> addToCart(@RequestBody ShopItem item, @PathVariable String userId) {
        String url = getUserService() + "/addToCart/" + userId;
        HttpEntity<ShopItem> requestEntity = new HttpEntity<>(item);

        ResponseEntity<Void> response = restTemplate.exchange(
                url,
                HttpMethod.POST,
                requestEntity,
                Void.class
        );

        if (response.getStatusCode().is2xxSuccessful()) {
            RepresentationModel<?> model = new RepresentationModel<>();
            model.add(Link.of(SELF_URL + "/addToCart/" + userId).withSelfRel());
            return ResponseEntity.ok(model);
        } else {
            return ResponseEntity.status(response.getStatusCode()).build();
        }
    }

    @PutMapping("/removeFromCart/{userId}")
    public ResponseEntity<RepresentationModel<?>> removeFromCart(@RequestBody ShopItem item, @PathVariable String userId) {
        String url = getUserService() + "/removeFromCart/" + userId;
        HttpEntity<ShopItem> requestEntity = new HttpEntity<>(item);

        ResponseEntity<Void> response = restTemplate.exchange(
                url,
                HttpMethod.DELETE,
                requestEntity,
                Void.class
        );

        if (response.getStatusCode().is2xxSuccessful()) {
            RepresentationModel<?> model = new RepresentationModel<>();
            model.add(Link.of(SELF_URL + "/removeFromCart/" + userId).withSelfRel());
            return ResponseEntity.ok(model);
        } else {
            return ResponseEntity.status(response.getStatusCode()).build();
        }
    }

    @GetMapping("/getCart/{userId}")
    public ResponseEntity<CollectionModel<EntityModel<ShopItem>>> getCart(@PathVariable String userId) {
        String url = getUserService() + "/getCart/" + userId;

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
                        Link.of(SELF_URL + "/get/" + item.getItem().getId()).withSelfRel(),
                        Link.of(SELF_URL + "/purchase").withRel("purchase")))
                .collect(Collectors.toList());

        return ResponseEntity.ok(CollectionModel.of(itemModels,
                Link.of(SELF_URL + "/getCart/" + userId).withSelfRel()));
    }

    @DeleteMapping("/emptyCart/{userId}")
    public ResponseEntity<RepresentationModel<?>> emptyCart(@PathVariable String userId) {
        String url = getUserService() + "/emptyCart/" + userId;

        ResponseEntity<Void> response = restTemplate.exchange(
                url,
                HttpMethod.DELETE,
                null,
                Void.class
        );

        if (response.getStatusCode().is2xxSuccessful()) {
            RepresentationModel<?> model = new RepresentationModel<>();
            model.add(Link.of(SELF_URL + "/emptyCart/" + userId).withSelfRel());
            return ResponseEntity.ok(model);
        } else {
            return ResponseEntity.status(response.getStatusCode()).build();
        }
    }

    @PostMapping("/addUser")
    public ResponseEntity<RepresentationModel<?>> addUser(@RequestBody User user) {
        String url = getUserService() + "/addUser";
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
                model.add(Link.of(SELF_URL + "/addUser").withSelfRel());
                model.add(Link.of(SELF_URL + "/verifyUser").withRel("verifyUser"));

                return ResponseEntity.ok(model);
            } else {
                return ResponseEntity.status(response.getStatusCode()).build();
            }
        } catch (HttpClientErrorException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PostMapping("/verifyUser")
    public ResponseEntity<EntityModel<User>> verifyUser(@RequestBody User user) {
        String url = getUserService() + "/verifyUser";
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
                entityModel.add(Link.of(SELF_URL + "/verifyUser").withSelfRel());
                entityModel.add(Link.of(SELF_URL + "/addUser").withRel("addUser"));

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
        Map<Integer, String> SHOP_SERVICES = getShopServices();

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
                        Link.of(SELF_URL + "/get/" + item.getItem().getId()).withSelfRel(),
                        Link.of(SELF_URL + "/purchase").withRel("purchase")))
                .collect(Collectors.toList());

        return ResponseEntity.ok(CollectionModel.of(itemModels,
                Link.of(SELF_URL + "/getAll").withSelfRel()));
    }

    @GetMapping("/get/{itemId}")
    public ResponseEntity<CollectionModel<EntityModel<ShopItem>>> get(@PathVariable Integer itemId) {
        List<EntityModel<ShopItem>> shopItemModels = new ArrayList<>();
        Map<Integer, String> SHOP_SERVICES = getShopServices();

        for (Map.Entry<Integer, String> entry : SHOP_SERVICES.entrySet()) {
            try {
                String url = entry.getValue() + "/getItems/" + itemId;

                ResponseEntity<List<ShopItem>> response = restTemplate.exchange(
                        url,
                        HttpMethod.GET,
                        null,
                        new ParameterizedTypeReference<>() {
                        }
                );
                List<ShopItem> items = response.getBody();
    
                for (ShopItem item : items) {
                    if (item.getItem().getId() == itemId) {
                        EntityModel<ShopItem> model = EntityModel.of(item,
                                Link.of(SELF_URL + "/get/" + itemId).withSelfRel(),
                                Link.of(SELF_URL + "/purchase").withRel("purchase"));
                        shopItemModels.add(model);
                    }
                }
            } catch (Exception e) {
                System.out.println("No such item sold at this shop! itemId: " + itemId + " shopId: " + entry.getKey());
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
        model.add(Link.of(SELF_URL + "/purchase").withSelfRel());
        model.add(Link.of(SELF_URL + "/getAll").withRel("browse"));

        return ResponseEntity.ok(model);
    }

    private int reserveItems(ArrayList<ShopItem> items) {
        int i;
        Map<Integer, String> SHOP_SERVICES = getShopServices();

        System.out.println("Shop services reserve: " + SHOP_SERVICES);

        for (i=0; i<items.size(); i++) {
            ShopItem item = items.get(i);
            System.out.println("item id: " + item.getItem().getId());
            System.out.println("item: " + item);
            String url = SHOP_SERVICES.get(item.getShopId()) + "/reserveItem";

            System.out.println("reserve url: " + url);

            HttpEntity<ShopItem> requestEntity = new HttpEntity<>(item);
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
        Map<Integer, String> SHOP_SERVICES = getShopServices();

        System.out.println("Shop services purchase: " + SHOP_SERVICES);

        for (ShopItem item : items) {
            String url = SHOP_SERVICES.get(item.getShopId()) + "/purchaseItem";

            System.out.println("purchase url: " + url);

            HttpEntity<ShopItem> requestEntity = new HttpEntity<>(item);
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
        Map<Integer, String> SHOP_SERVICES = getShopServices();

        System.out.println("Shop services cancel reserve: " + SHOP_SERVICES);

        for (ShopItem item : items) {
            String url = SHOP_SERVICES.get(item.getShopId()) + "/cancelReservation";

            System.out.println("cancel reserve url: " + url);

            HttpEntity<ShopItem> requestEntity = new HttpEntity<>(item);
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
