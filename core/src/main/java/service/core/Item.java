package service.core;

public class Item {
    private final int id;
    private final String name;
    private final double price;

    public Item(int id, String name, double price) {
        this.id = id;
        this.name = name;
        this.price = price;
    }

    public int getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public double getPrice() {
        return price;
    }

    @Override
    public boolean equals(Object obj) {
        if (obj == this) {
            return true;
        }
        if (!(obj instanceof Item item)) {
            return false;
        }
        return item.id == id && item.name.equals(name) && item.price == price;
    }
}