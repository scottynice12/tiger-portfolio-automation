/* Type code here. */
import java.util.ArrayList;

public class ShoppingCart
{
    private String customerName;
    private String currentDate;
    private ArrayList<ItemToPurchase> cartItems = new ArrayList<ItemToPurchase>();

    public ShoppingCart()
    {
        customerName = "none";
        currentDate = "January 1, 2016";
    }

    public ShoppingCart(String name, String date)
    {
        customerName = name;
        currentDate = date;
    }

    public String getCustomerName()
    {
        return customerName;
    }

    public String getDate()
    {
        return currentDate;
    }

    public void addItem(ItemToPurchase item)
    {
        cartItems.add(item);
    }

    public void removeItem(String name)
    {
        boolean found = false;
        for (ItemToPurchase item : cartItems)
        {
            if (item.getName().equals(name))
            {
                found = true;
                cartItems.remove(item);
                break;
            }
        }

        if (!found)
            {
                System.out.println("Item not found in cart. Nothing removed.");
            }
    }

    public void modifyItem(ItemToPurchase itp)
    {
        boolean found = false;

        for (ItemToPurchase item : cartItems)
        {
            if (item.getName().equals(itp.getName()))
            {
                found = true;
                if (!itp.getDescription().equals("none"))
                {
                    item.setDescription(itp.getDescription());
                }
                if (itp.getPrice() != 0)
                {
                    item.setPrice(itp.getPrice());
                }
                if (itp.getQuantity() != 0)
                {
                    item.setQuantity(itp.getQuantity());
                }
            }
        }

        if (!found)
        {
            System.out.println("Item not found in cart. Nothing modified.");
        }
    }

    public int getNumItemsInCart()
    {
        int totalCount = 0;
        
        for (ItemToPurchase item : cartItems)
        {
            totalCount = totalCount + item.getQuantity();
        }
        return totalCount;
    }

    public int getCostOfCart()
    {
        int totalCost = 0;
        
        for (ItemToPurchase item : cartItems)
        {
            totalCost = totalCost + (item.getQuantity() * item.getPrice());
        }
        return totalCost;
    }

    public void printTotal()
    {
        System.out.println(customerName + "'s Shopping Cart - " + currentDate + 
        "\nNumber of Items: " + getNumItemsInCart() + "\n");

        for (ItemToPurchase item : cartItems)
        {
            item.printItemCost();
        }

        if (getNumItemsInCart() == 0)
        {
            System.out.println("SHOPPING CART IS EMPTY");
        }

        System.out.println("\nTotal: $" + getCostOfCart());
    }

    public void printDescriptions()
    {
        System.out.println(customerName + "'s Shopping Cart - " + currentDate);
        System.out.println("\nItem Descriptions");
        for (ItemToPurchase item : cartItems)
        {
            item.printItemDescription();
        }
    }




}
