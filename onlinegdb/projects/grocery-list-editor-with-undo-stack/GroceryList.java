import java.util.*;
import java.io.PrintWriter;

public class GroceryList {
    protected ArrayList<String> listItems = new ArrayList<String>();
    protected Stack<UndoCommand> undoStack = new Stack<UndoCommand>();

    public void addWithUndo(String newItemName) {
        listItems.add(newItemName);
        undoStack.push(new RemoveLastCommand(listItems));
    }

    public void removeAtWithUndo(int removalIndex) {
        // 1. Capture the item before removing it so we can undo it later
        String removedItem = listItems.get(removalIndex);
        
        // 2. Perform the action
        listItems.remove(removalIndex);
        
        // 3. Push the undo command onto the stack
        undoStack.push(new InsertAtCommand(listItems, removalIndex, removedItem));
    }

    public void swapWithUndo(int index1, int index2) {
        // 1. Perform the swap
        String temp = listItems.get(index1);
        listItems.set(index1, listItems.get(index2));
        listItems.set(index2, temp);
        
        // 2. Push the undo command (swapping them back)
        undoStack.push(new SwapCommand(listItems, index1, index2));
    }

    public void executeUndo() {
        if (!undoStack.isEmpty()) {
            UndoCommand lastCommand = undoStack.pop();
            lastCommand.execute();
        }
    }

    // ... (rest of the provided methods: getListSize, print, etc.)
    final int getListSize() {
        return listItems.size();
    }

    final int getUndoStackSize() {
        return undoStack.size();
    }

    public void print(PrintWriter outputStream) {
        for (int i = 0; i < listItems.size(); i++) {
            outputStream.write(i + ". " + listItems.get(i) + "\n");
        }
    }
}