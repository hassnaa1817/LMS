function BookCover({ book, large = false }) {
  if (book.coverUrl) {
    return (
      <div
        aria-label={`Cover artwork for ${book.title}`}
        className={`book-art book-art--uploaded${large ? " book-art--large" : ""}`}
        role="img"
      >
        <img alt="" className="book-art__image" src={book.coverUrl} />
      </div>
    );
  }

  return (
    <div
      aria-label={`Cover artwork for ${book.title}`}
      className={`book-art book-art--${book.tone}${large ? " book-art--large" : ""}`}
      role="img"
    >
      <span className="book-art__series">PRESIDENT UNIVERSITY · LIBRARY EDITION</span>
      <span className="book-art__ornament" aria-hidden="true" />
      <span className="book-art__title">{book.title}</span>
      <span className="book-art__author">{book.author}</span>
      <span className="book-art__category">{book.category}</span>
    </div>
  );
}

export default BookCover;
