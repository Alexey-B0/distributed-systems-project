package service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class UserService {
    private final UserEntityRepository repo;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserEntityRepository repo, PasswordEncoder passwordEncoder) {
        this.repo = repo;
        this.passwordEncoder = passwordEncoder;
    }

    public UserEntity addUser(String username, String rawPassword) {
        String hashedPassword = passwordEncoder.encode(rawPassword);
        return repo.save(new UserEntity(username, hashedPassword));
    }

    public boolean authenticate(String username, String rawPassword) {
        return repo.findByUsername(username)
                .map(u -> passwordEncoder.matches(rawPassword, u.getPassword()))
                .orElse(false);
    }
}
