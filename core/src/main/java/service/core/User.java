package service.core;

import java.util.Objects;

public class User {
    private String username;
    private String password;

    public User (String username, String password) {
        this.username = username;
        this.password = password;
    }

    public User() {}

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
