import { useState } from "react";

const rooms = [
  { name: "Ruang Diskusi A", capacity: 6, status: "Tersedia" },
  { name: "Ruang Diskusi B", capacity: 4, status: "Tersedia" },
  { name: "Ruang Senyap", capacity: 2, status: "Tersedia" },
  { name: "Ruang Presentasi", capacity: 12, status: "Perawatan" },
];

function StudyRooms() {
  const [bookings, setBookings] = useState([
    {
      id: 1,
      room: "Ruang Diskusi A",
      date: "28 Nov 2026",
      time: "10:00–12:00",
      status: "Dipesan",
    },
  ]);

  function reserveRoom(room) {
    setBookings((currentBookings) => [
      ...currentBookings,
      {
        id: Date.now(),
        room: room.name,
        date: "29 Nov 2026",
        time: "13:00–15:00",
        status: "Dipesan",
      },
    ]);
  }

  return (
    <section className="page-section">
      <div className="page-heading">
        <h1>Ruang belajar</h1>
      </div>
      <div className="room-grid">
        {rooms.map((room) => (
          <article className="room-card" key={room.name}>
            <h2>{room.name}</h2>
            <p>Kapasitas {room.capacity} orang</p>
            <span
              className={`status-badge ${
                room.status === "Tersedia" ? "status-success" : "status-warning"
              }`}
            >
              {room.status}
            </span>
            <button
              className={`button ${
                room.status === "Tersedia"
                  ? "button-primary"
                  : "button-secondary"
              }`}
              disabled={room.status !== "Tersedia"}
              onClick={() => reserveRoom(room)}
              type="button"
            >
              Pesan ruang
            </button>
          </article>
        ))}
      </div>
      <div className="section-title">
        <h2>Pesanan saya</h2>
      </div>
      <div className="table-card">
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Ruang</th>
                <th>Tanggal</th>
                <th>Waktu</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking.id}>
                  <td>{booking.room}</td>
                  <td>{booking.date}</td>
                  <td>{booking.time}</td>
                  <td>
                    <span className="status-badge status-success">
                      {booking.status}
                    </span>
                  </td>
                  <td>
                    <button
                      className="button button-small button-secondary"
                      onClick={() =>
                        setBookings((currentBookings) =>
                          currentBookings.filter((item) => item.id !== booking.id),
                        )
                      }
                      type="button"
                    >
                      Batalkan
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export default StudyRooms;
