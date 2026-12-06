import java.util.ArrayList;

public class InsertAtCommand extends UndoCommand {
    private ArrayList<String> sourceList;
    private int index;
    private String item;

    public InsertAtCommand(ArrayList<String> lst, int idx, String removedItem) {
        this.sourceList = lst;
        this.index = idx;
        this.item = removedItem;
    }

    @Override
    public void execute() {
        sourceList.add(index, item);
    }
}