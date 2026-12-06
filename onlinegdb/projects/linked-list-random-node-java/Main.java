/******************************************************************************
Given a singly linked list, return a random node's value from the linked list. 
Each node must have the same probability of being chosen.
Implement the Solution class:Solution(ListNode head) 
Initializes the object with the head of the singly-linked list.int getRandom() 
Chooses a node randomly from the list and returns its value.
All nodes should have an equal chance of being selected.
Input:
["Solution", "getRandom", "getRandom", "getRandom", "getRandom", "getRandom"]
[[[1, 2, 3]], [], [], [], [], []]

Output:
[null, 1, 3, 2, 2, 3]

Explanation:
Solution solution = new Solution([1, 2, 3]);

// getRandom() should return either 1, 2, or 3 randomly. 
// Each element should have a probability of exactly 1/3.
solution.getRandom(); // returns 1
solution.getRandom(); // returns 3
solution.getRandom(); // returns 2
solution.getRandom(); // returns 2
solution.getRandom(); // returns 3

*******************************************************************************/
import java.util.Random;

// Definition for singly-linked list
class ListNode {
    int val;
    ListNode next;
    ListNode() {}
    ListNode(int val) { this.val = val; }
    ListNode(int val, ListNode next) { this.val = val; this.next = next; }
}

// Reservoir Sampling Solution
class Solution {
    private ListNode head;
    private Random rand;

    public Solution(ListNode head) {
        this.head = head;
        this.rand = new Random();
    }
    
    public int getRandom() {
        ListNode current = this.head;
        int choice = current.val;
        int index = 1;
        
        while (current != null) {
            if (rand.nextInt(index) == 0) {
                choice = current.val;
            }
            index++;
            current = current.next;
        }
        return choice;
    }
}

// Main class to run and test the program
public class Main {
    public static void main(String[] args) {
        // Create a linked list: 10 -> 20 -> 30 -> 40 -> 50
        ListNode head = new ListNode(10);
        head.next = new ListNode(20);
        head.next.next = new ListNode(30);
        head.next.next.next = new ListNode(40);
        head.next.next.next.next = new ListNode(50);
        
        // Initialize the solution
        Solution obj = new Solution(head);
        
        // Pick a random node 10 times to test uniform distribution
        System.out.println("Picking 10 random nodes:");
        for (int i = 0; i < 10; i++) {
            System.out.print(obj.getRandom() + " ");
        }
        System.out.println();
    }
}
