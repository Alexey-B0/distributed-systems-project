package service.controller;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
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
    public ResponseEntity<User> addUser(@RequestBody User user) {
        try {
            service.addUser(user.getUsername(), user.getPassword());
            return ResponseEntity.ok(user);
        } catch (DataIntegrityViolationException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).build();
        }
    }

    @PostMapping("/verifyUser")
    public ResponseEntity<User> verifyUser(@RequestBody User user) {
        if (service.authenticate(user.getUsername(), user.getPassword())) {
            return ResponseEntity.ok(user);
        }
        return ResponseEntity.notFound().build();
    }
}
