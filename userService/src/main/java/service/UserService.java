package service;

import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class UserService {
    private final UserEntityRepository repo;

    public UserService(UserEntityRepository repo) {
        this.repo = repo;
    }

    public UserEntity addUser(UserEntity user) {
        return repo.save(user);
    }

    public Optional<UserEntity> getUser(UserEntity user) {
        return repo.findByUsernameAndPassword(user.getUsername(), user.getPassword());
    }
}
