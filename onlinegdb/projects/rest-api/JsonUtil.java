package com.booksapi;

import java.util.List;

public class JsonUtil {

    public static String toJson(Book b) {
        return String.format(
            "{\"id\":%d,\"title\":\"%s\",\"author\":\"%s\"}",
            b.getId(), b.getTitle(), b.getAuthor()
        );
    }

    public static String toJson(List<Book> books) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < books.size(); i++) {
            sb.append(toJson(books.get(i)));
            if (i < books.size() - 1) sb.append(",");
        }
        sb.append("]");
        return sb.toString();
    }

    public static String parseField(String json, String field) {
        String key = "\"" + field + "\":\"";
        int start = json.indexOf(key);
        if (start == -1) return null;
        start += key.length();
        int end = json.indexOf("\"", start);
        return end == -1 ? null : json.substring(start, end);
    }
}