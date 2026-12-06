/******************************************************************************
Program Specifications Write a program to play an 
automated dice game that uses two dice (GVDie class provided). 
The player rolls both dice and either wins one credit, loses one credit, 
or sets a goal for future rolls. Current round ends when player wins or loses a credit. 
Game ends when credits are zero.

Note: this program is designed for incremental development. 
Complete each step and submit for grading before starting the next step.
Only a portion of tests pass after each step but confirm progress.

Step 0. Read starter template and do not change the provided code. Two GVDie objects are created. 
A random seed is read from input and passed to a die. This supports
automated testing and creates predictable results that would otherwise
be random. Starting credits is read from input.

Step 1 (3 pts). Roll both dice. Player wins one credit 
by rolling 7 or 11. Player losses one credit by rolling 2, 3, or 12. 
Otherwise, credits do not change and the player's goal is set to the dice total.
The player's goal must be repeated in Step #2 to win a credit. GVDie class includes roll() and getValue() methods.
Output dice total and credits. Submit for grading to confirm 3 tests pass.
Ex: If input is:

24 10
Sample output is:

Dice total: 7
Credits: 11

Step 2 (4 pts). If player did not win or lose in step 1 (i.e. a goal was set), 
continue rolling both dice until one of two outcomes: 1) player rolls a 7 and loses one credit or 2)
player rolls the goal value and wins one credit. Current round ends. Set goal to -1 and output credits.
Submit for grading to confirm 5 tests pass.
Ex: If input is:

33 7
Sample output is:

Dice total: 8
Dice total: 12
Dice total: 7
Credits: 6

Step 3 (3 pts). Add a loop to repeat steps 1 and 2 until credits are zero. 
Count and output the number of rounds when game is over. 
Submit for grading to confirm all tests pass.
Ex: If input is:

43 4
Sample output ends with:

Credits: 2
Dice total: 8
Dice total: 7
Credits: 1
Dice total: 5
Dice total: 6
Dice total: 6
Dice total: 4
Dice total: 7
Credits: 0
Rounds: 162
*******************************************************************************/
import java.util.Scanner;

public class LabProgram {
   public static void main(String args[]) {
      Scanner scnr = new Scanner(System.in);
      int credits;
      int seed;
      GVDie die1, die2; //declares two objects using custom GVDie class 

      die1 = new GVDie();
      die2 = new GVDie();

      // Read random seed to support testing (do not alter)
      seed = scnr.nextInt();
      die1.setSeed(seed); //seed is for number random generator

      // Read starting credits
      credits = scnr.nextInt();

      int rounds = 0; //keeping track of how many full games are played before going broke.

      while (credits > 0) { //master loop until you are out of credit
         rounds++;
         int goal = -1; //resets goal for new round 

         // Step 1 roll
         die1.roll();
         die2.roll(); //activates random roll for both dice 
         int total = die1.getValue() + die2.getValue(); //adds two dice together for a result 
         System.out.println("Dice total: " + total);

         if (total == 7 || total == 11) {
            credits++;
            System.out.println("Credits: " + credits);
            continue; //winning side 
         }
         else if (total == 2 || total == 3 || total == 12) {
            credits--;
            System.out.println("Credits: " + credits);
            continue; //losing side 
         }
         else {
            goal = total;
         }

         // Step 2 rolls
         while (true) {
            die1.roll();
            die2.roll(); //infinite loops until you hit 7
            total = die1.getValue() + die2.getValue();
            System.out.println("Dice total: " + total);

            if (total == 7) {
               credits--;
               break;
            }
            else if (total == goal) {
               credits++;
               break; //if you win you're done 
            }
         }

         System.out.println("Credits: " + credits);
      }

      // Game over
      System.out.println("Rounds: " + rounds);
   }
}
