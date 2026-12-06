/******************************************************************************
Given the IntNode class, implement the indexOf() method in 
the CustomLinkedList class that 
returns the index of parameter target or returns -1 if not found.

Note: The first index after the head node is 0.

Ex: If the list contains:

head -> 14 -> 191 -> 22 -> 99
indexOf(headObj, 22) returns 2.

Ex: If the list contains:

head -> 
indexOf(headObj, 22) returns -1.
*******************************************************************************/
public class CustomLinkedList {
   
   // TODO: Return index of target item
   public static int indexOf(IntNode headObj, int target) {
      /* insert your code here */   
   IntNode currObj = headObj.getNext(); // start after head
   int index = 0;

   while (currObj != null) {
      if (currObj.getNodeData() == target) {
         return index;
      }
      currObj = currObj.getNext();
      index++;
   }

   return -1; // target not found
}
   
   
   public static void main(String[] args) {
      IntNode headObj; 
      IntNode currObj;
      IntNode lastObj;
      int i; 
      int index;
      
      // Create head node
      headObj = new IntNode(-1); 
      lastObj = headObj;
      
      // Add nodes to the list
      for (i = 0; i < 20; ++i) { 
         currObj = new IntNode(i);         
         lastObj.insertAfter(currObj); 
         lastObj = currObj;
      }    
      
      index = indexOf(headObj, 15);
      System.out.println(index);
   }
   }
   
