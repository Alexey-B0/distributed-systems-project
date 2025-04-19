package service.core;

import org.springframework.hateoas.RepresentationModel;

import java.util.Objects;

public class User extends RepresentationModel<User> {
    private String username;
    private String password;

    public User (String username, String password) {
        this.username = username;
        this.password = password;
    }

    public User() {}

    public void setUsername(String username) {
        this.username = username;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    @Override
    public boolean equals(Object o) {
        if (!(o instanceof User user)) return false;
        return Objects.equals(username, user.username) && Objects.equals(password, user.password);
    }

    public String getUsername() {
        return username;
    }

    public String getPassword() {
        return password;
    }
}
