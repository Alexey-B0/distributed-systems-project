import org.junit.jupiter.api.Test;
import service.core.User;

import static org.junit.jupiter.api.Assertions.*;

public class UserTest {

    @Test
    void testDefaultConstructor() {
        User user = new User();
        assertNotNull(user);
    }

    @Test
    void testUserConstructorAndGetters() {
        User user = new User("alice", "secure123");

        assertEquals("alice", user.getUsername());
        assertEquals("secure123", user.getPassword());
    }

    @Test
    void testSetUsername() {
        User user = new User();
        user.setUsername("bob");
        assertEquals("bob", user.getUsername());
    }

    @Test
    void testSetPassword() {
        User user = new User();
        user.setPassword("pass");
        assertEquals("pass", user.getPassword());
    }

    @Test
    void testEqualsSameObject() {
        User user = new User("charlie", "1234");
        assertEquals(user, user);
    }

    @Test
    void testEqualsEqualObject() {
        User user1 = new User("dave", "pass");
        User user2 = new User("dave", "pass");
        assertEquals(user1, user2);
    }

    @Test
    void testEqualsDifferentObject() {
        User user1 = new User("eve", "1234");
        User user2 = new User("frank", "5678");
        assertNotEquals(user1, user2);
    }

    @Test
    void testEqualsNull() {
        User user = new User("grace", "password");
        assertNotEquals(null, user);
    }

    @Test
    void testEqualsDifferentClass() {
        User user = new User("heidi", "pass123");
        String notAUser = "Not a user";
        assertNotEquals(user, notAUser);
    }

    @Test
    void testEqualsSameUsernameDifferentPassword() {
        User user1 = new User("isaac", "pass1");
        User user2 = new User("isaac", "pass2");
        assertNotEquals(user1, user2);
    }

    @Test
    void testEqualsDifferentUsernameSamePassword() {
        User user1 = new User("john", "pass123");
        User user2 = new User("jack", "pass123");
        assertNotEquals(user1, user2);
    }

    @Test
    void testEqualsWithNullFields() {
        User user1 = new User(null, null);
        User user2 = new User(null, null);
        assertEquals(user1, user2);
    }
}
