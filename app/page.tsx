"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type Book = {
  id: string;
  title: string;
  author: string;
  genre: string;
  synopsis: string;
  status: "concept" | "drafting" | "editing" | "published";
  createdAt: string;
};

const STORAGE_KEY = "book-creator::books";

const genreOptions = [
  "Fantasy",
  "Science Fiction",
  "Mystery",
  "Thriller",
  "Romance",
  "Historical",
  "Non-fiction",
  "Young Adult",
  "Horror",
  "Other"
];

const statusLabels: Record<Book["status"], string> = {
  concept: "Concept",
  drafting: "Drafting",
  editing: "Editing",
  published: "Published"
};

export default function HomePage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Book[];
      setBooks(
        parsed.map((item) => ({
          ...item,
          createdAt: item.createdAt ?? new Date().toISOString()
        }))
      );
    } catch (error) {
      console.error("Failed to read books from storage", error);
      window.localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
  }, [books]);

  const totalByStatus = useMemo(
    () =>
      books.reduce(
        (acc, book) => ({
          ...acc,
          [book.status]: (acc[book.status] ?? 0) + 1
        }),
        { concept: 0, drafting: 0, editing: 0, published: 0 } as Record<
          Book["status"],
          number
        >
      ),
    [books]
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const title = (formData.get("title") as string).trim();
    const author = (formData.get("author") as string).trim();
    const synopsis = (formData.get("synopsis") as string).trim();
    const genre = (formData.get("genre") as string) || "Other";
    const status = (formData.get("status") as Book["status"]) ?? "concept";

    if (!title || !author || !synopsis) {
      return;
    }

    setIsSaving(true);

    const newBook: Book = {
      id: crypto.randomUUID(),
      title,
      author,
      genre,
      synopsis,
      status,
      createdAt: new Date().toISOString()
    };

    setBooks((prev) => [newBook, ...prev]);
    event.currentTarget.reset();
    setIsSaving(false);
  };

  return (
    <main>
      <h1>Book Creator</h1>
      <form onSubmit={handleSubmit} autoComplete="off">
        <label>
          Title
          <input
            name="title"
            type="text"
            placeholder="The Secret Archive"
            required
            maxLength={90}
          />
        </label>
        <label>
          Author
          <input
            name="author"
            type="text"
            placeholder="Ada Lovelace"
            required
            maxLength={90}
          />
        </label>
        <label>
          Genre
          <select name="genre" defaultValue="Fantasy">
            {genreOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
        <label>
          Status
          <select name="status" defaultValue="concept">
            {Object.entries(statusLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Synopsis
          <textarea
            name="synopsis"
            rows={5}
            placeholder="Summarize your book idea..."
            required
            maxLength={1000}
          />
        </label>
        <button type="submit" disabled={isSaving}>
          {isSaving ? "Saving..." : "Create Book"}
        </button>
      </form>
      <section className="book-list" aria-label="Saved books">
        {books.length === 0 ? (
          <div className="empty-state">
            <p>No books yet. Add your first idea above.</p>
          </div>
        ) : (
          <>
            <div className="book-card" style={{ borderStyle: "dashed" }}>
              <strong>Progress snapshot</strong>
              <div style={{ display: "grid", gap: "6px" }}>
                {Object.entries(statusLabels).map(([status, label]) => (
                  <div key={status} style={{ display: "flex", gap: "8px" }}>
                    <span style={{ width: "120px" }}>{label}</span>
                    <span>{totalByStatus[status as Book["status"]]}</span>
                  </div>
                ))}
              </div>
            </div>
            {books.map((book) => (
              <article key={book.id} className="book-card">
                <header>
                  <h2>{book.title}</h2>
                  <span>by {book.author}</span>
                </header>
                <p>{book.synopsis}</p>
                <footer style={{ display: "flex", justifyContent: "space-between" }}>
                  <small>{book.genre}</small>
                  <small>{statusLabels[book.status]}</small>
                </footer>
              </article>
            ))}
          </>
        )}
      </section>
    </main>
  );
}
