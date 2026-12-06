import java.util.ArrayList;

public class SwapCommand extends UndoCommand {
    private ArrayList<String> sourceList;
    private int index1;
    private int index2;

    public SwapCommand(ArrayList<String> lst, int i1, int i2) {
        this.sourceList = lst;
        this.index1 = i1;
        this.index2 = i2;
    }

    @Override
    public void execute() {
        String temp = sourceList.get(index1);
        sourceList.set(index1, sourceList.get(index2));
        sourceList.set(index2, temp);
    }
}