// Library manager: books and DVDs share an abstract Item, members borrow through a Library
// that tracks loans in a HashMap and waitlists in a queue.
import java.util.*;

abstract class Item {
    private final String id, title;
    Item(String id, String title) { this.id = id; this.title = title; }
    public String getId() { return id; }
    public String getTitle() { return title; }
    abstract int loanDays();
}

class Book extends Item {
    Book(String id, String t) { super(id, t); }
    @Override int loanDays() { return 21; }
}

class Dvd extends Item {
    Dvd(String id, String t) { super(id, t); }
    @Override int loanDays() { return 7; }
}

interface Notifier { void send(String member, String msg); }

class Library {
    private final Map<String, Item> catalog = new HashMap<>();
    private final Map<String, String> loans = new HashMap<>();
    private final Map<String, Queue<String>> waitlist = new HashMap<>();
    private final Notifier notifier;

    Library(Notifier n) { this.notifier = n; }
    void add(Item i) { catalog.put(i.getId(), i); }

    void borrow(String member, String id) {
        if (!catalog.containsKey(id)) throw new IllegalArgumentException("No item " + id);
        if (loans.containsKey(id)) {
            waitlist.computeIfAbsent(id, k -> new ArrayDeque<>()).add(member);
            notifier.send(member, "Added to waitlist for " + catalog.get(id).getTitle());
            return;
        }
        loans.put(id, member);
        notifier.send(member, "Due in " + catalog.get(id).loanDays() + " days");
    }

    void giveBack(String id) {
        loans.remove(id);
        Queue<String> q = waitlist.get(id);
        if (q != null && !q.isEmpty()) borrow(q.poll(), id);
    }
}

public class Main {
    public static void main(String[] args) {
        Library lib = new Library((m, msg) -> System.out.println(m + ": " + msg));
        lib.add(new Book("B1", "Clean Code"));
        lib.add(new Dvd("D1", "Interstellar"));
        lib.borrow("Ava", "B1");
        lib.borrow("Ben", "B1");
        lib.giveBack("B1");
        try { lib.borrow("Cal", "X9"); }
        catch (IllegalArgumentException e) { System.out.println("Error: " + e.getMessage()); }
    }
}
