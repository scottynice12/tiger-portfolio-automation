/******************************************************************************
Step 1: Complete two files to submit:
ItemToPurchase.java - Class definition
ShoppingCartPrinter.java - Contains main() method
Build the ItemToPurchase class with the following specifications:

Private fields
String itemName - Initialized in default constructor to "none"
int itemPrice - Initialized in default constructor to 0
int itemQuantity - Initialized in default constructor to 0
Default constructor
Public member methods (mutators & accessors)
setName() & getName()(2 pts)
setPrice() & getPrice()(2 pts)
setQuantity() & getQuantity()(2 pts)
Step 2 (2 pts): In main(), prompt the user for two items.
In main(), prompt the user for two items and 
create two objects of the ItemToPurchase class. 
Before prompting for the second item, call scnr.nextLine(); 
to allow the user to input a new string.

Ex:

Item 1
Enter the item name:
Chocolate Chips
Enter the item price:
3
Enter the item quantity:
1

Item 2
Enter the item name:
Bottled Water
Enter the item price:
1
Enter the item quantity:
10
Step 3 (2 pts): Add the costs of the two items together and output the total cost.
Ex:

TOTAL COST
Chocolate Chips 1 @ $3 = $3
Bottled Water 10 @ $1 = $10

Total: $13

*******************************************************************************/
import java.util.Scanner;

public class ShoppingCartPrinter {
   public static void main(String[] args) {
      Scanner scnr = new Scanner(System.in);

      // Create two ItemToPurchase objects
      ItemToPurchase item1 = new ItemToPurchase();
      ItemToPurchase item2 = new ItemToPurchase();

      // ITEM 1 INPUT
      System.out.println("Item 1");
      System.out.println("Enter the item name:");
      String name1 = scnr.nextLine();
      item1.setName(name1);

      System.out.println("Enter the item price:");
      int price1 = scnr.nextInt();
      item1.setPrice(price1);

      System.out.println("Enter the item quantity:");
      int qty1 = scnr.nextInt();
      item1.setQuantity(qty1);

      // ITEM 2 INPUT
      System.out.println();
      System.out.println("Item 2");
      scnr.nextLine(); // Clear newline
      System.out.println("Enter the item name:");
      String name2 = scnr.nextLine();
      item2.setName(name2);

      System.out.println("Enter the item price:");
      int price2 = scnr.nextInt();
      item2.setPrice(price2);

      System.out.println("Enter the item quantity:");
      int qty2 = scnr.nextInt();
      item2.setQuantity(qty2);

      // OUTPUT RESULTS
      System.out.println();
      System.out.println("TOTAL COST");
      System.out.println(item1.getName() + " " + item1.getQuantity() +
                         " @ $" + item1.getPrice() + " = $" +
                         (item1.getPrice() * item1.getQuantity()));

      System.out.println(item2.getName() + " " + item2.getQuantity() +
                         " @ $" + item2.getPrice() + " = $" +
                         (item2.getPrice() * item2.getQuantity()));

      int totalCost = (item1.getPrice() * item1.getQuantity()) +
                      (item2.getPrice() * item2.getQuantity());

      System.out.println();
      System.out.println("Total: $" + totalCost);
   }
}
