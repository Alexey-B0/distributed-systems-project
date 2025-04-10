package service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.stereotype.Service;

import jakarta.annotation.PostConstruct;
import service.core.Item;
import service.core.ShopItem;

@Service
public class Shop {

    private final ShopItemRepository shopItemRepository;

    private List<ShopItem> reservationList = new ArrayList<>();
    private int shopID = 22;

    public Shop(ShopItemRepository shopItemRepository) {
        this.shopItemRepository = shopItemRepository;
    }

    @PostConstruct
    public void init() {
        shopItemRepository.save(new ShopItemEntity(new ShopItem(new Item(1, "Luke's Lightweight Laptops", 300), shopID, 50)));
        shopItemRepository.save(new ShopItemEntity(new ShopItem(new Item(2, "Fionns's Fabulous Flannels", 60), shopID, 350)));
        shopItemRepository.save(new ShopItemEntity(new ShopItem(new Item(3, "Alexey's Articulated Animalistic Aardvark", 15), 22, 1000)));
    }

    public List<ShopItem> getAll() {
        List<ShopItemEntity> entityList = shopItemRepository.findAll();
        List<ShopItem> itemList = new ArrayList<>();
        for (ShopItemEntity entity : entityList) {
            itemList.add(new ShopItem(
                new Item(entity.getItemID(), entity.getItemName(), entity.getItemPrice()), 
                entity.getShopID(), 
                entity.getQuantity()));
        }
        return itemList;
    }

    public ShopItem getItem(int itemID) {
        Optional<ShopItemEntity> entityOptional = shopItemRepository.findById(itemID);
        if (entityOptional.isPresent()) {
            ShopItemEntity entity = entityOptional.get();
            return new ShopItem(new Item(entity.getItemID(), entity.getItemName(), entity.getItemPrice()), 
            entity.getShopID(), entity.getQuantity());
        }
        return null;
    }

    public ShopItem purchaseItem(ShopItem itemToPurchase) {
        int reservationIndex = reservationList.indexOf(itemToPurchase);
        if (reservationIndex == -1) return null;
        ShopItem purchasedItem = reservationList.remove(reservationIndex);
        System.out.println("purchased: " + purchasedItem.toString());
        return purchasedItem;
    }

    public boolean reserveItem(ShopItem itemToReserve) {
        int itemId = itemToReserve.getItem().getId();
        int reserveQuantity = itemToReserve.getQuantity();

        ShopItem itemStock = getItem(itemId);
        if (itemStock != null) {
            int newQuantity = itemStock.getQuantity() - reserveQuantity;
            if (newQuantity >= 0) {
                ShopItem remainingStock = new ShopItem(itemStock.getItem(), itemStock.getShopId(), newQuantity);
                addItem(remainingStock);
                reservationList.add(itemToReserve);
                
                System.out.println("reserved: " + itemToReserve.toString());

                System.out.println(reservationList);
                return true;
            }
            return false;
        }
        return false;
    }

    public boolean unreserveItem(ShopItem itemToUnreseve) {
        if (!reservationList.contains(itemToUnreseve)) {
            return false;
        }
        ShopItem currentItemStock = getItem(itemToUnreseve.getItem().getId());
        if (currentItemStock != null) {
            ShopItem newItemStock = new ShopItem(currentItemStock.getItem(), 
            currentItemStock.getShopId(), 
            currentItemStock.getQuantity() + itemToUnreseve.getQuantity());
            addItem(newItemStock);
            reservationList.remove(itemToUnreseve);
            
            System.out.println("unreserved: " + itemToUnreseve.toString());
            return true;
        }
        return false;
    }

    private void addItem(ShopItem shopItem) {
        shopItemRepository.save(new ShopItemEntity(shopItem));
    }
}
