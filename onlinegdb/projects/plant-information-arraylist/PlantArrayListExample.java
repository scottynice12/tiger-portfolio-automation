/******************************************************************************
Given a base Plant class and a derived Flower class, 
complete main() to create an ArrayList called myGarden. 
The ArrayList should be able to store 
objects that belong to the Plant class or the Flower class.
Create a method called printArrayList(), 
that uses the printInfo()
methods defined in the respective classes and 
prints each element in myGarden. 
The program should read plants or
flowers from input (ending with -1), 
add each Plant or Flower to the myGarden ArrayList, 
and output each element in myGarden using the printInfo() 
method.

Ex. If the input is:

plant Spirea 10 
flower Hydrangea 30 false lilac 
flower Rose 6 false white
plant Mint 4
-1
the output is:

Plant 1 Information: 
   Plant name: Spirea
   Cost: 10

Plant 2 Information: 
   Plant name: Hydrangea
   Cost: 30
   Annual: false
   Color of flowers: lilac

Plant 3 Information: 
   Plant name: Rose
   Cost: 6
   Annual: false
   Color of flowers: white

Plant 4 Information: 
   Plant name: Mint
   Cost: 4

*******************************************************************************/
import java.util.Scanner;
import java.util.ArrayList;

public class PlantArrayListExample {

   // TODO: Define a printArrayList method that prints an ArrayList of plant (or flower) objects
   public static void printArrayList(ArrayList<Plant> myGarden) {
      for (int i = 0; i < myGarden.size(); i++) {
         System.out.println("Plant " + (i + 1) + " Information: ");
         myGarden.get(i).printInfo();
         System.out.println();
      }
   }

   public static void main(String[] args) {
      Scanner scnr = new Scanner(System.in);

      // TODO: Declare an ArrayList called myGarden that can hold objects of type Plant
      ArrayList<Plant> myGarden = new ArrayList<>();

      // TODO: Declare variables
      String input;
      String plantName;
      String plantCost;
      String colorOfFlowers;
      boolean isAnnual;

      input = scnr.next();

      while (!input.equals("-1")) {

         if (input.equals("plant")) {
            // Read plant name and cost
            plantName = scnr.next();
            plantCost = scnr.next();

            Plant p = new Plant();
            p.setPlantName(plantName);
            p.setPlantCost(plantCost);

            myGarden.add(p);
         }
         else if (input.equals("flower")) {
            // Read flower fields
            plantName = scnr.next();
            plantCost = scnr.next();
            isAnnual = scnr.nextBoolean();
            colorOfFlowers = scnr.next();

            Flower f = new Flower();
            f.setPlantName(plantName);
            f.setPlantCost(plantCost);
            f.setPlantType(isAnnual);
            f.setColorOfFlowers(colorOfFlowers);

            myGarden.add(f);
         }

         input = scnr.next(); // Read next token
      }

      // TODO: Call printArrayList() to print myGarden
      printArrayList(myGarden);
   }
}
