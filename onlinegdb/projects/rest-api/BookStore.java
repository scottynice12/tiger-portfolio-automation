package com.booksapi;

import java.util.*;

public class BookStore {
    private static int nextId = 1;
    private Map<Integer, Book> books = new HashMap<>();

    public BookStore() {
        add("The Pragmatic Programmer", "David Thomas & Andrew Hunt");
        add("Clean Code", "Robert C. Martin");
        add("Effective Java", "Joshua Bloch");
    }

    public List<Book> getAll() { return new ArrayList<>(books.values()); }

    public Book getById(int id) { return books.get(id); }

    public Book add(String title, String author) {
        Book book = new Book(nextId++, title, author);
        books.put(book.getId(), book);
        return book;
    }

    public Book update(int id, String title, String author) {
        Book book = books.get(id);
        if (book == null) return null;
        if (title != null)  book.setTitle(title);
        if (author != null) book.setAuthor(author);
        return book;
    }

    public boolean delete(int id) { return books.remove(id) != null; }
}