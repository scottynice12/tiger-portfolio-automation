package com.booksapi;

import com.sun.net.httpserver.*;
import java.io.*;
import java.nio.charset.StandardCharsets;

public class BookHandler implements HttpHandler {
    private final BookStore store = new BookStore();

    @Override
    public void handle(HttpExchange ex) throws IOException {
        String method = ex.getRequestMethod();
        String path   = ex.getRequestURI().getPath();

        ex.getResponseHeaders().add("Access-Control-Allow-Origin", "*");
        ex.getResponseHeaders().add("Content-Type", "application/json");

        if (method.equals("GET") && path.equals("/books")) {
            handleGetAll(ex);
        } else if (method.equals("GET") && path.matches("/books/\\d+")) {
            handleGetOne(ex, extractId(path));
        } else if (method.equals("POST") && path.equals("/books")) {
            handleCreate(ex);
        } else if (method.equals("PUT") && path.matches("/books/\\d+")) {
            handleUpdate(ex, extractId(path));
        } else if (method.equals("DELETE") && path.matches("/books/\\d+")) {
            handleDelete(ex, extractId(path));
        } else {
            sendResponse(ex, 404, "{\"error\":\"Not found\"}");
        }
    }

    private void handleGetAll(HttpExchange ex) throws IOException {
        sendResponse(ex, 200, JsonUtil.toJson(store.getAll()));
    }

    private void handleGetOne(HttpExchange ex, int id) throws IOException {
        Book book = store.getById(id);
        if (book == null) sendResponse(ex, 404, "{\"error\":\"Not found\"}");
        else sendResponse(ex, 200, JsonUtil.toJson(book));
    }

    private void handleCreate(HttpExchange ex) throws IOException {
        String body   = readBody(ex);
        String title  = JsonUtil.parseField(body, "title");
        String author = JsonUtil.parseField(body, "author");
        if (title == null || author == null) {
            sendResponse(ex, 400, "{\"error\":\"title and author required\"}");
            return;
        }
        sendResponse(ex, 201, JsonUtil.toJson(store.add(title, author)));
    }

    private void handleUpdate(HttpExchange ex, int id) throws IOException {
        String body   = readBody(ex);
        Book updated  = store.update(id, JsonUtil.parseField(body, "title"), JsonUtil.parseField(body, "author"));
        if (updated == null) sendResponse(ex, 404, "{\"error\":\"Not found\"}");
        else sendResponse(ex, 200, JsonUtil.toJson(updated));
    }

    private void handleDelete(HttpExchange ex, int id) throws IOException {
        if (!store.delete(id)) sendResponse(ex, 404, "{\"error\":\"Not found\"}");
        else { ex.sendResponseHeaders(204, -1); ex.close(); }
    }

    private String readBody(HttpExchange ex) throws IOException {
        return new String(ex.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
    }

    private void sendResponse(HttpExchange ex, int status, String body) throws IOException {
        byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
        ex.sendResponseHeaders(status, bytes.length);
        try (OutputStream os = ex.getResponseBody()) { os.write(bytes); }
    }

    private int extractId(String path) {
        return Integer.parseInt(path.split("/")[2]);
    }
}