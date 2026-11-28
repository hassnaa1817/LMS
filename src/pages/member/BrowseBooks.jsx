import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import BookCover from "../../components/BookCover";
import Icon from "../../components/Icon";
import { useLibrary } from "../../context/useLibrary";

function BrowseBooks() {
  const { books, categories: categoryRows, availableCopies, loading, error } = useLibrary();
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("search") ?? "";
  const setQuery = (value) => {
    const nextParams = new URLSearchParams(searchParams);
    if (value.trim()) nextParams.set("search", value);
    else nextParams.delete("search");
    setSearchParams(nextParams, { replace: true });
  };
  const [category, setCategory] = useState("All books");
  const [availability, setAvailability] = useState("all");
  const [view, setView] = useState("grid");
  const categories = useMemo(() => ["All books", ...categoryRows.map((categoryItem) => categoryItem.name)], [categoryRows]);
  const visibleBooks = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return books.filter((book) => {
      const matchesQuery =
        !needle ||
        `${book.title} ${book.author} ${book.category}`.toLowerCase().includes(needle);
      const matchesCategory =
        category === "All books" || book.category === category;
      const copies = availableCopies(book);
      const matchesAvailability =
        availability === "all" ||
        (availability === "available" ? copies > 0 : copies === 0);
      return matchesQuery && matchesCategory && matchesAvailability;
    });
  }, [availability, availableCopies, books, category, query]);

  return (
    <div className="page-stack">
      {loading && <p role="status">Loading books…</p>}
      {error && <div className="form-alert form-alert--error" role="alert">{error}</div>}
      <header className="page-title-row">
        <div>
          <span className="eyebrow">THE COLLECTION</span>
          <h1>Find your next chapter.</h1>
          <p>Thoughtful reads for every kind of curious mind.</p>
        </div>
        <span className="collection-count">
          <strong>{books.length}</strong> titles to explore
        </span>
      </header>

      <section aria-label="Book search and filters" className="catalog-tools">
        <label className="catalog-search">
          <Icon name="search" size={18} />
          <span className="visually-hidden">Search titles, authors, or topics</span>
          <input
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search titles, authors, or topics..."
            type="search"
            value={query}
          />
          {query && (
            <button
              aria-label="Clear search"
              className="icon-button"
              onClick={() => setQuery("")}
              type="button"
            >
              <Icon name="close" size={15} />
            </button>
          )}
        </label>
        <label className="availability-select">
          <Icon name="filter" size={17} />
          <span className="visually-hidden">Availability</span>
          <select
            onChange={(event) => setAvailability(event.target.value)}
            value={availability}
          >
            <option value="all">Any availability</option>
            <option value="available">Available now</option>
            <option value="unavailable">Currently borrowed</option>
          </select>
        </label>
        <div aria-label="Catalog view" className="view-switch">
          <button
            aria-label="Grid view"
            aria-pressed={view === "grid"}
            className={view === "grid" ? "view-switch__active" : ""}
            onClick={() => setView("grid")}
            type="button"
          >
            <Icon name="grid" size={17} />
          </button>
          <button
            aria-label="List view"
            aria-pressed={view === "list"}
            className={view === "list" ? "view-switch__active" : ""}
            onClick={() => setView("list")}
            type="button"
          >
            <Icon name="list" size={18} />
          </button>
        </div>
      </section>

      <div aria-label="Filter by category" className="category-tabs" role="group">
        {categories.map((item) => (
          <button
            aria-pressed={category === item}
            className={category === item ? "category-tab category-tab--active" : "category-tab"}
            key={item}
            onClick={() => setCategory(item)}
            type="button"
          >
            {item}
          </button>
        ))}
      </div>

      <div className="catalog-results">
        <p>
          Showing <strong>{visibleBooks.length}</strong> of {books.length} titles
          {category !== "All books" ? ` in ${category}` : ""}
        </p>
        {visibleBooks.length > 0 && (
          <span className="catalog-results__sort">
            Curated for President University <Icon name="sparkles" size={14} />
          </span>
        )}
      </div>

      {visibleBooks.length ? (
        <div className={`book-grid ${view === "list" ? "book-grid--list" : ""}`}>
          {visibleBooks.map((book) => {
            const available = availableCopies(book);
            return (
              <article className="catalog-book" key={book.id}>
                <Link
                  aria-label={`View details for ${book.title}`}
                  className="catalog-book__cover"
                  to={`/books/${book.id}`}
                >
                  <BookCover book={book} />
                  <span
                    className={`availability-badge ${
                      available > 0
                        ? "availability-badge--available"
                        : "availability-badge--borrowed"
                    }`}
                  >
                    <span />
                    {available > 0 ? `${available} available` : "All borrowed"}
                  </span>
                </Link>
                <div className="catalog-book__info">
                  <span className="catalog-book__category">{book.category}</span>
                  <Link className="catalog-book__title" to={`/books/${book.id}`}>
                    {book.title}
                  </Link>
                  <span className="catalog-book__author">{book.author}</span>
                  <div className="catalog-book__footer">
                    <span>{book.year}</span>
                    <Link
                      aria-label={`Details for ${book.title}`}
                      className="catalog-book__more"
                      to={`/books/${book.id}`}
                    >
                      Details <Icon name="arrow" size={14} />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <section className="empty-state">
          <span className="empty-state__icon">
            <Icon name="search" size={24} />
          </span>
          <h2>No titles found</h2>
          <p>Try a different title, author, or category.</p>
          <button
            className="button button--secondary"
            onClick={() => {
              setQuery("");
              setCategory("All books");
              setAvailability("all");
            }}
            type="button"
          >
            Clear filters
          </button>
        </section>
      )}
    </div>
  );
}

export default BrowseBooks;
