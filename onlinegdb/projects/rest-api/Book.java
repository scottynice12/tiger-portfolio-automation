/******************************************************************************
A REST API (Application Programming Interface) built in plain Java with no frameworks. 
It runs a web server on your computer that can handle real HTTP requests — 
the same kind your browser makes every time you visit a website.
What it does:
Someone can send requests to your server and get back data about books — 
list them, get one by ID, create new ones, update them, delete them. 
This is called CRUD and it's the foundation of basically every app that exists.
Why it matters on GitHub:

It shows you understand how HTTP works under the hood
Most junior devs just use frameworks like Spring Boot and
never see what's happening beneath them — you built it from scratch
It shows you know Java OOP concepts — classes, interfaces, encapsulation, generics
Employers and other devs look at GitHub to see if you actually write code

What to tell someone who looks at it:

"I built a REST API in plain Java with no frameworks
or dependencies. It handles full CRUD over HTTP using Java's built-in HttpServer —
I wanted to understand how routing and request handling work before jumping into Spring Boot."

That's a genuinely solid thing to have as your first repo.
Want to keep building on it — like adding a real database next?
*******************************************************************************/
package com.booksapi;

public class Book {
    private int id;
    private String title;
    private String author;

    public Book(int id, String title, String author) {
        this.id = id;
        this.title = title;
        this.author = author;
    }

    public int getId()        { return id; }
    public String getTitle()  { return title; }
    public String getAuthor() { return author; }

    public void setTitle(String title)   { this.title = title; }
    public void setAuthor(String author) { this.author = author; }
}
