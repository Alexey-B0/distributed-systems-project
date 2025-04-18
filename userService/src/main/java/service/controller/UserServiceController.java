package service.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import service.UserEntity;
import service.UserService;
import service.core.User;

@RestController
@RequestMapping("/users")
public class UserServiceController {
    private final UserService service;

    public UserServiceController(UserService userService) {
        this.service = userService;
    }

    @PostMapping("/addUser")
    public ResponseEntity<Void> addUser(@RequestBody User user) {
        UserEntity userEntity = new UserEntity(user);
        service.addUser(userEntity);

        // A failed user addition will throw a DataIntegrityViolationException, that will be handled by broker
        return ResponseEntity.ok().build();
    }

    @PostMapping("/getUser")
    public ResponseEntity<Void> getUser(@RequestBody User user) {
        UserEntity userEntity = new UserEntity(user);

        if (service.getUser(userEntity).isPresent()) {
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }
}
