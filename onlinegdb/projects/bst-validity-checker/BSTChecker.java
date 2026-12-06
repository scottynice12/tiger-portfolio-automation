/******************************************************************************
Step 1: Inspect the Node.java file
Inspect the class declaration for a BST node in Node.java. 
Access Node.java by clicking on the orange arrow next to LabProgram.java at the top of the coding window.
Each node has a key, a left child reference, and a right child reference.

Step 2: Implement the BSTChecker.checkBSTValidity() method
Implement the checkBSTValidity() method in the BSTChecker class in the BSTChecker.java file.
The method takes the tree's root node as a parameter 
and returns the node that violates BST requirements, or null if the tree is a valid BST.

A violating node X will meet one or more of the following conditions:

X is in the left subtree of ancestor Y, but X's key is > Y's key
X is in the right subtree of ancestor Y, but X's key is < Y's key
X's left or right child references an ancestor
Note: Other types of BST violations can occur, but are not covered in this lab.

The given code in LabProgram.java reads and parses input, and builds the tree for you. 
Nodes are presented in the form (key, leftChild, rightChild),
where leftChild and rightChild can be nested nodes or "None". A leaf node is of the form (key).
After parsing tree input, the BSTChecker.checkBSTValidity()
method is called and the returned node's key, or "No violation", is printed.

Ex:
Tree 1 with 60 node violation

If the input is:

(50, (25, None, (60)), (75))
which corresponds to the tree above, then the output is:

60
because 60 violates BST requirements by being in the left subtree of 50.

Ex:
Tree 1 with 60 node violation

If the input is:

(20, (10), (30, (29), (31)))
which corresponds to the tree above, then the output is:

No violation
because all BST requirements are met.

The input format doesn't
allow creating a tree with a node's child referencing an ancestor, so unit tests are used to test such cases.
*******************************************************************************/
import java.util.HashSet;

public class BSTChecker {
	public static Node checkBSTValidity(Node root) {
        HashSet<Node> path = new HashSet<>();
        return findViolation(root, null, null, path);
    }
    private static Node findViolation(Node node, Integer min, Integer max, HashSet<Node> path) {
        if (node == null) return null;

        if (path.contains(node)) {
            return node;
        }

        path.add(node);

        if (node.left != null && path.contains(node.left)) {
            return node;
        }
        if (node.right != null && path.contains(node.right)) {
            return node;
        }

        Node leftResult = findViolation(node.left, min, node.key, path);
        if (leftResult != null) return leftResult;

        Node rightResult = findViolation(node.right, node.key, max, path);
        if (rightResult != null) return rightResult;

        if ((min != null && node.key <= min) || (max != null && node.key >= max)) {
            return node;
        }
        path.remove(node);
        return null;
    }
}