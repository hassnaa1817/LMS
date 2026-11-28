import { useAdmin } from "../../context/useAdmin";

function ManageCategories() {
  const { categories, books, loading, error } = useAdmin();
  return (
    <section className="page-section">
      <div className="page-heading"><h1>Kategori</h1></div>
      {loading && <p role="status">Memuat kategori…</p>}
      {error && <p role="alert">{error}</p>}
      <div className="table-card">
        <div className="table-scroll">
          <table className="data-table">
            <thead><tr><th>Nama kategori</th><th>Jumlah buku</th></tr></thead>
            <tbody>
              {categories.map((category) => (
                <tr key={category.id}><td>{category.name}</td><td>{books.filter((book) => book.category === category.name).length}</td></tr>
              ))}
              {!loading && !categories.length && <tr><td colSpan="2">Belum ada kategori di database.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export default ManageCategories;
