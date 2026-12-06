public class SortedNumberList {
    public Node head;
    public Node tail;

    public SortedNumberList() {
        head = null;
        tail = null;
    }

    // Inserts the number into the list in the correct position
    public void insert(double number) {
        Node newNode = new Node(number);

        // Case 1: List is empty
        if (head == null) {
            head = newNode;
            tail = newNode;
            return;
        }

        // Case 2: Insert at the head (new value is smallest)
        if (number < head.getData()) {
            newNode.setNext(head);
            head.setPrevious(newNode);
            head = newNode;
            return;
        }

        // Case 3: Traverse to find the insertion point
        Node curr = head;
        while (curr != null && curr.getData() < number) {
            curr = curr.getNext();
        }

        // Case 4: Insert at the tail (new value is largest)
        if (curr == null) {
            tail.setNext(newNode);
            newNode.setPrevious(tail);
            tail = newNode;
        } 
        // Case 5: Insert in the middle
        else {
            Node prevNode = curr.getPrevious();
            newNode.setNext(curr);
            newNode.setPrevious(prevNode);
            prevNode.setNext(newNode);
            curr.setPrevious(newNode);
        }
    }

    // Removes the first instance of the specified number
    public boolean remove(double number) {
        Node curr = head;

        // Search for the node
        while (curr != null) {
            if (curr.getData() == number) {
                // Node found, now adjust pointers
                Node successor = curr.getNext();
                Node predecessor = curr.getPrevious();

                if (successor != null) {
                    successor.setPrevious(predecessor);
                } else {
                    // Removing the tail
                    tail = predecessor;
                }

                if (predecessor != null) {
                    predecessor.setNext(successor);
                } else {
                    // Removing the head
                    head = successor;
                }

                return true;
            }
            curr = curr.getNext();
        }

        return false; // Number not found
    }
}