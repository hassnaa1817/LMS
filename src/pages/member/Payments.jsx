function Payments() {
  return (
    <section className="page-section">
      <div className="page-heading">
        <h1>Pembayaran</h1>
      </div>
      <article className="payment-summary">
        <span className="eyebrow">Total denda berjalan</span>
        <strong>Rp6.000</strong>
        <p>Bayar denda di meja layanan pustakawan.</p>
      </article>
      <div className="section-title">
        <h2>Riwayat denda</h2>
      </div>
      <div className="table-card">
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Keterangan</th>
                <th>Tanggal</th>
                <th>Jumlah</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Keterlambatan pengembalian · Clean Code</td>
                <td>26 Nov 2026</td>
                <td>Rp6.000</td>
                <td>
                  <span className="status-badge status-danger">Belum dibayar</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export default Payments;
