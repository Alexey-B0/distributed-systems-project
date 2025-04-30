package service.controllers;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import service.Shop;
import service.core.ShopItem;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping(value="/shop")
@CrossOrigin(origins="${frontend.url}")
public class Shop2Controller {
    private static final int SHOP_ID = 2;

    @Autowired
    private Shop shop;

    @Value("${server.port}")
    private int serverPort;

    @GetMapping("/getShopId")
    public ResponseEntity<Integer> getShopId() {
        return ResponseEntity.ok(SHOP_ID);
    }
    
    @GetMapping("/getAll")
    public ResponseEntity<List<ShopItem>> getAll() {
        return ResponseEntity.ok(new ArrayList<>(shop.getAll()));
    }

    @GetMapping("/getItem/{id}")
    public ResponseEntity<ShopItem> getItem(@PathVariable int id) {
        ShopItem item = shop.getItem(id);
        if (item != null) {
            return ResponseEntity
                .status(HttpStatus.OK)
                .body(item);
        }
        return ResponseEntity
            .status(HttpStatus.NOT_FOUND)
            .build();
    }

    @GetMapping("/getItems/{id}")
    public ResponseEntity<List<ShopItem>> getItems(@PathVariable int id) {
        List<ShopItem> items = shop.getItems(id);
        if (!items.isEmpty()) {
            return ResponseEntity
                    .status(HttpStatus.OK)
                    .body(items);
        }
        return ResponseEntity
                .status(HttpStatus.NOT_FOUND)
                .build();
    }

    @PostMapping("/purchaseItem")
    public ResponseEntity<ShopItem> purchaseItem(@RequestBody ShopItem itemToPurchase) {
        ShopItem purchasedItem = shop.purchaseItem(itemToPurchase);
        if (purchasedItem != null) {
            return ResponseEntity
                .status(HttpStatus.OK)
                .body(purchasedItem);
        }
        return ResponseEntity
            .status(HttpStatus.BAD_REQUEST)
            .build();
    }

    @PostMapping("/reserveItem")
    public ResponseEntity<Boolean> reserveItem(@RequestBody ShopItem itemToReserve) {
        boolean isReserved = shop.reserveItem(itemToReserve);
        return ResponseEntity.ok(isReserved);
    }

    @PostMapping("/unreserveItem")
    public ResponseEntity<Void> unreserveItem(@RequestBody ShopItem itemToUnreserve) {
        boolean isUnreserved = shop.unreserveItem(itemToUnreserve);
        if (isUnreserved) {
            return ResponseEntity
                .status(HttpStatus.OK)
                .build();
        }
        return ResponseEntity
            .status(HttpStatus.BAD_REQUEST)
            .build();
    }

    // private String getHost() {
    //     try {
    //         InetAddress host = InetAddress.getLocalHost();
    //         return "%s:%d".formatted(host.getHostAddress(), serverPort);
    //     } catch (UnknownHostException unknownHostException) {
    //         unknownHostException.printStackTrace();
    //         return "unknown:0";
    //     }
    // }
}
