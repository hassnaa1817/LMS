import { useLibrary } from "../../context/useLibrary";
import { formatDate } from "../../utils/date";

function Payments() {
  const { fines, loading, error } = useLibrary();
  const unpaid = fines.filter((fine) => fine.status === "unpaid");
  const total = unpaid.reduce((sum, fine) => sum + Number(fine.amount || 0), 0);
  return (
    <section className="page-section">
      <div className="page-heading"><h1>Pembayaran</h1></div>
      {loading && <p role="status">Memuat riwayat denda…</p>}
      {error && <p className="form-alert form-alert--error" role="alert">{error}</p>}
      <article className="payment-summary">
        <span className="eyebrow">Total denda belum dibayar</span>
        <strong>{new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(total)}</strong>
        <p>Bayar denda di meja layanan pustakawan.</p>
      </article>
      <div className="section-title"><h2>Riwayat denda</h2></div>
      <div className="table-card">
        <div className="table-scroll">
          <table className="data-table">
            <thead><tr><th>Keterangan</th><th>Tanggal</th><th>Jumlah</th><th>Status</th></tr></thead>
            <tbody>
              {fines.map((fine) => (
                <tr key={fine.id}>
                  <td>{fine.reason}</td>
                  <td>{formatDate(String(fine.created_at).slice(0, 10))}</td>
                  <td>{new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(Number(fine.amount))}</td>
                  <td><span className={`status-badge ${fine.status === "unpaid" ? "status-danger" : ""}`}>{fine.status}</span></td>
                </tr>
              ))}
              {!loading && !fines.length && <tr><td colSpan="4">Belum ada riwayat denda.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export default Payments;
