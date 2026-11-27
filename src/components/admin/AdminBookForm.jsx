import { useState } from "react";
import { books as initialBooks } from "../../data/books";
import Icon from "../Icon";
import Modal from "../Modal";

const categories = [...new Set(initialBooks.map((book) => book.category))];

function AdminBookForm({ book, onClose, onSave }) {
  const [coverName, setCoverName] = useState(book?.coverName ?? "");
  const [coverUrl, setCoverUrl] = useState(book?.coverUrl ?? "");
  const [error, setError] = useState("");

  function chooseCover(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Choose a supported image file for the book cover.");
      event.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Choose a cover image smaller than 5 MB.");
      event.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setCoverName(file.name);
        setCoverUrl(reader.result);
        setError("");
      }
    };
    reader.onerror = () => setError("The cover image couldn't be read. Try another file.");
    reader.readAsDataURL(file);
  }

  function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const result = onSave({
      ...(book ?? {}),
      id: book?.id,
      title: String(form.get("title")).trim(),
      author: String(form.get("author")).trim(),
      isbn: String(form.get("isbn")).trim(),
      category: String(form.get("category")),
      publisher: String(form.get("publisher")).trim(),
      year: Number(form.get("year")),
      description: String(form.get("description")).trim(),
      synopsis: String(form.get("description")).trim(),
      stock: Number(form.get("stock")),
      tone: book?.tone ?? "sage",
      coverName,
      coverUrl,
    });
    if (result?.ok === false) setError(result.message);
  }

  return (
    <Modal
      className="admin-form-modal"
      onClose={onClose}
      title={book ? "Edit book details" : "Add a new book"}
      footer={null}
    >
      <form className="admin-form" onSubmit={submit}>
        {error && <div className="admin-form-alert" role="alert">{error}</div>}
        <div className="admin-form-grid">
          <label className="admin-field admin-field--wide">
            <span>Book title</span>
            <input defaultValue={book?.title ?? ""} name="title" required />
          </label>
          <label className="admin-field">
            <span>Author</span>
            <input defaultValue={book?.author ?? ""} name="author" required />
          </label>
          <label className="admin-field">
            <span>ISBN</span>
            <input
              defaultValue={book?.isbn ?? ""}
              name="isbn"
              placeholder="978-0000000000"
              required
            />
          </label>
          <label className="admin-field">
            <span>Category</span>
            <select defaultValue={book?.category ?? categories[0]} name="category">
              {categories.map((category) => <option key={category}>{category}</option>)}
              <option>Education</option>
              <option>Social Sciences</option>
            </select>
          </label>
          <label className="admin-field">
            <span>Publisher</span>
            <input
              defaultValue={book?.publisher ?? "President University Press"}
              name="publisher"
              required
            />
          </label>
          <label className="admin-field">
            <span>Publication year</span>
            <input
              defaultValue={book?.year ?? new Date().getFullYear()}
              max="2100"
              min="1000"
              name="year"
              required
              type="number"
            />
          </label>
          <label className="admin-field">
            <span>Total quantity</span>
            <input
              defaultValue={book?.stock ?? 1}
              min="0"
              name="stock"
              required
              type="number"
            />
          </label>
          <label className="admin-field admin-field--wide">
            <span>Description</span>
            <textarea
              defaultValue={book?.description ?? book?.synopsis ?? ""}
              name="description"
              required
              rows="3"
            />
          </label>
          <label className="admin-field admin-field--wide admin-upload">
            <span>Book cover</span>
            <span className="admin-upload__control">
              <Icon name="upload" size={18} />
              <span>
                <strong>{coverName || "Choose a cover image"}</strong>
                <small>JPG or PNG · The cover is saved with this demo record</small>
              </span>
              <input
                accept="image/png,image/jpeg,image/webp"
                onChange={chooseCover}
                type="file"
              />
            </span>
          </label>
        </div>
        <div className="admin-form__footer">
          <button className="admin-button admin-button--quiet" onClick={onClose} type="button">
            Cancel
          </button>
          <button className="admin-button admin-button--primary" type="submit">
            <Icon name="check" size={15} /> Save book
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default AdminBookForm;
