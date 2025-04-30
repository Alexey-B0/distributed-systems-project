package service.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import service.Cart.Cart;
import service.core.ShopItem;

@RestController
@RequestMapping(value="/users")
public class CartController {
    
    @Autowired
    private Cart cart;

    @Value("${server.port}")
    private int serverPort;

    @GetMapping("/getCart/{userId}")
    public ResponseEntity<List<ShopItem>> getCart(@PathVariable String userId) {
        return ResponseEntity.ok(cart.getCart(userId));
    }

    @DeleteMapping("/emptyCart/{userId}")
    public ResponseEntity<Void> emptyCart(@PathVariable String userId) {
        if (cart.emptyCart(userId)) {
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.badRequest().build();
    } 

    @PostMapping("/addToCart/{userId}")
    public ResponseEntity<Void> addToCart(@PathVariable String userId, @RequestBody ShopItem shopItem) {
        if (cart.addToCart(userId, shopItem)) {
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.badRequest().build();
    }

    @DeleteMapping("removeFromCart/{userId}")
    public ResponseEntity<Void> removeFromCart(@PathVariable String userId, @RequestBody ShopItem shopItem) {
        if (cart.removeFromCart(userId, shopItem)) {
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.badRequest().build();
    }


}
