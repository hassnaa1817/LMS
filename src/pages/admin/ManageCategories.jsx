function ManageCategories() {
  const categories = [
    { name: "Fiksi", total: 38 },
    { name: "Pengembangan Diri", total: 27 },
    { name: "Teknologi", total: 42 },
    { name: "Sejarah", total: 19 },
    { name: "Ekonomi", total: 15 },
  ];

  return (
    <section className="page-section">
      <div className="page-heading">
        <h1>Kategori</h1>
      </div>
      <div className="table-card">
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Nama kategori</th>
                <th>Jumlah buku</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((category) => (
                <tr key={category.name}>
                  <td>{category.name}</td>
                  <td>{category.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export default ManageCategories;
