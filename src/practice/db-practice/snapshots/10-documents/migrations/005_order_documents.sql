-- Orders as documents (Lesson 10): each order, with its customer and lines, as one JSON text in one row.
-- json_valid() makes sure only well-formed JSON goes in; SQLite's JSON functions query inside it.
CREATE TABLE order_documents (
  id   INTEGER PRIMARY KEY,
  body TEXT    NOT NULL CHECK (json_valid(body))
) STRICT;
