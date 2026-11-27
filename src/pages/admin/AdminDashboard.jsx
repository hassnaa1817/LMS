import { Link } from "react-router-dom";
import { AdminAvatar, AdminStatCard, AdminStatus } from "../../components/admin/AdminUI";
import Icon from "../../components/Icon";
import { useAdmin } from "../../context/useAdmin";
import { addDays, dateKey, formatDate } from "../../utils/date";

const monthlyBorrowing = [
  { month: "Jun", count: 42 },
  { month: "Jul", count: 58 },
  { month: "Aug", count: 51 },
  { month: "Sep", count: 76 },
  { month: "Oct", count: 68 },
  { month: "Nov", count: 91 },
];

function AdminDashboard() {
  const { books, members, loans, activeLoans, availableCopies } = useAdmin();
  const totalCopies = books.reduce((sum, book) => sum + book.stock, 0);
  const availableCount = books.reduce(
    (sum, book) => sum + availableCopies(book),
    0,
  );
  const borrowedCount = activeLoans.length;
  const overdueLoans = activeLoans.filter((loan) => loan.status === "Overdue");
  const pendingReturns = activeLoans.filter(
    (loan) =>
      loan.status === "Borrowed" &&
      loan.dueAt <= dateKey(addDays(new Date(), 3)),
  );
  const borrowedPercent = totalCopies
    ? Math.round((borrowedCount / totalCopies) * 100)
    : 0;
  const booksByPopularity = books
    .map((book) => ({
      ...book,
      borrowed: loans.filter((loan) => loan.bookId === book.id).length,
    }))
    .sort((a, b) => b.borrowed - a.borrowed)
    .slice(0, 4);
  const newestMember = [...members].sort((a, b) =>
    b.joinedAt.localeCompare(a.joinedAt),
  )[0];
  const recentActivities = [
    ...loans.map((loan) => ({
      id: `${loan.id}-${loan.returnedAt ? "returned" : "borrowed"}`,
      name: loan.member?.fullName ?? "Former member",
      book: loan.book?.title ?? "Removed title",
      type: loan.returnedAt ? "Book returned" : "Book borrowed",
      date: loan.returnedAt ?? loan.borrowedAt,
      status: loan.status,
    })),
    ...(newestMember
      ? [{
          id: `member-registration-${newestMember.id}`,
          name: newestMember.fullName,
          book: "Member account",
          type: "New member",
          date: newestMember.joinedAt,
          status: newestMember.status,
        }]
      : []),
  ]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  return (
    <div className="admin-page-stack">
      <section className="admin-welcome">
        <div className="admin-welcome__content">
          <span className="admin-eyebrow admin-eyebrow--light">
            {new Intl.DateTimeFormat("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
            }).format(new Date()).toUpperCase()}
          </span>
          <h2>Welcome back, Admin.</h2>
          <p>
            Here’s what’s happening across your library today. Your community
            has <strong>{borrowedCount} books</strong> currently in circulation.
          </p>
          <div className="admin-welcome__actions">
            <Link className="admin-button admin-button--light" to="/admin/books?new=1">
              <Icon name="plus" size={16} /> Add new book
            </Link>
            <Link className="admin-welcome__link" to="/admin/reports">
              View library report <Icon name="arrow" size={14} />
            </Link>
          </div>
        </div>
        <div aria-hidden="true" className="admin-welcome__art">
          <span className="admin-welcome__orb admin-welcome__orb--one" />
          <span className="admin-welcome__orb admin-welcome__orb--two" />
          <span className="admin-welcome__book">
            <Icon name="books" size={48} />
          </span>
        </div>
        <div className="admin-welcome__foot">
          <span><span /> Collection health is looking good</span>
          <span>Last updated just now</span>
        </div>
      </section>

      <div className="admin-stats-grid">
        <AdminStatCard label="Total books" value={totalCopies.toLocaleString()} icon="books" change={`${books.length} unique titles`} tone="teal" />
        <AdminStatCard label="Available books" value={availableCount.toLocaleString()} icon="bookmark" change={`${totalCopies ? 100 - borrowedPercent : 0}% of collection`} tone="mint" />
        <AdminStatCard label="Borrowed books" value={borrowedCount} icon="history" change={`${borrowedPercent}% currently in circulation`} tone="lavender" />
        <AdminStatCard label="Total members" value={members.length} icon="users" change="Across all departments" tone="blue" />
        <AdminStatCard label="Overdue books" value={overdueLoans.length} icon="warning" change={overdueLoans.length ? "Needs your attention" : "All clear today"} tone="rose" />
        <AdminStatCard label="Pending returns" value={pendingReturns.length} icon="calendar" change="Due within 3 days" tone="sand" />
      </div>

      <div className="admin-dashboard-grid">
        <section className="admin-panel admin-chart-panel admin-chart-panel--wide">
          <div className="admin-panel__heading">
            <div>
              <span className="admin-eyebrow">COLLECTION ACTIVITY</span>
              <h3>Borrowing over time</h3>
            </div>
            <label className="admin-select-compact">
              <span className="visually-hidden">Chart period</span>
              <select defaultValue="6 months">
                <option>6 months</option>
                <option>12 months</option>
                <option>This year</option>
              </select>
            </label>
          </div>
          <div className="admin-chart-summary">
            <strong>386</strong>
            <span>circulations this term</span>
            <span className="admin-trend"><Icon name="activity" size={13} /> 12.8% <small>vs. last term</small></span>
          </div>
          <div className="admin-line-chart">
            <div className="admin-line-chart__labels">
              <span>100</span><span>75</span><span>50</span><span>25</span><span>0</span>
            </div>
            <svg aria-label="Monthly borrowing trend from June to November" role="img" viewBox="0 0 640 220" preserveAspectRatio="none">
              <defs>
                <linearGradient id="adminChartFill" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#69b7b0" stopOpacity=".25" />
                  <stop offset="100%" stopColor="#69b7b0" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d="M0 164 C50 150 56 105 128 128 S204 154 256 84 S334 118 384 68 S460 104 512 46 S590 72 640 22 V220 H0Z" fill="url(#adminChartFill)" />
              <path d="M0 164 C50 150 56 105 128 128 S204 154 256 84 S334 118 384 68 S460 104 512 46 S590 72 640 22" fill="none" stroke="#438d88" strokeWidth="3" vectorEffect="non-scaling-stroke" />
              <g fill="#fff" stroke="#438d88" strokeWidth="2" vectorEffect="non-scaling-stroke">
                <circle cx="0" cy="164" r="4" /><circle cx="128" cy="128" r="4" />
                <circle cx="256" cy="84" r="4" /><circle cx="384" cy="68" r="4" />
                <circle cx="512" cy="46" r="4" /><circle cx="640" cy="22" r="4" />
              </g>
            </svg>
            <div className="admin-line-chart__months">
              {monthlyBorrowing.map((month) => <span key={month.month}>{month.month}</span>)}
            </div>
          </div>
        </section>

        <section className="admin-panel admin-availability-panel">
          <div className="admin-panel__heading">
            <div><span className="admin-eyebrow">YOUR COLLECTION</span><h3>Availability</h3></div>
            <Link aria-label="Manage books" className="admin-panel__link" to="/admin/books"><Icon name="arrow" size={16} /></Link>
          </div>
          <div className="admin-donut-wrap">
            <div
              aria-label={`${availableCount} books available out of ${totalCopies}`}
              className="admin-donut"
              role="img"
              style={{
                "--available-share": `${totalCopies ? (availableCount / totalCopies) * 100 : 0}%`,
                "--loan-share": `${totalCopies ? (borrowedCount / totalCopies) * 100 : 0}%`,
              }}
            >
              <span><strong>{totalCopies ? Math.round((availableCount / totalCopies) * 100) : 0}%</strong><small>available</small></span>
            </div>
            <div className="admin-donut-legend">
              <span><i className="admin-legend-dot admin-legend-dot--teal" />Available <strong>{availableCount}</strong></span>
              <span><i className="admin-legend-dot admin-legend-dot--lavender" />On loan <strong>{borrowedCount}</strong></span>
              <span><i className="admin-legend-dot admin-legend-dot--soft" />Unavailable <strong>{Math.max(0, totalCopies - availableCount - borrowedCount)}</strong></span>
            </div>
          </div>
          <div className="admin-status-breakdown">
            <div className="admin-status-breakdown__heading"><strong>Borrowing status</strong><Link to="/admin/borrowing">View records <Icon name="arrow" size={12} /></Link></div>
            {[
              { label: "On loan", count: activeLoans.filter((loan) => loan.status === "Borrowed").length, tone: "teal" },
              { label: "Overdue", count: overdueLoans.length, tone: "rose" },
              { label: "Returned", count: loans.filter((loan) => loan.status === "Returned").length, tone: "lavender" },
            ].map((item) => (
              <div className="admin-status-breakdown__row" key={item.label}>
                <span>{item.label}</span>
                <i className={`admin-status-breakdown__track admin-status-breakdown__track--${item.tone}`}><b style={{ width: `${loans.length ? Math.max(item.count ? 8 : 0, (item.count / loans.length) * 100) : 0}%` }} /></i>
                <strong>{item.count}</strong>
              </div>
            ))}
          </div>
        </section>

        <section className="admin-panel admin-trend-panel">
          <div className="admin-panel__heading">
            <div><span className="admin-eyebrow">MONTHLY OVERVIEW</span><h3>Borrowing trends</h3></div>
            <span className="admin-panel__period">Jun — Nov</span>
          </div>
          <div className="admin-bar-chart">
            {monthlyBorrowing.map((item, index) => (
              <div className="admin-bar-chart__item" key={item.month}>
                <span className="admin-bar-chart__value">{item.count}</span>
                <span
                  className={`admin-bar-chart__bar${index === monthlyBorrowing.length - 1 ? " admin-bar-chart__bar--active" : ""}`}
                  style={{ height: `${item.count}%` }}
                />
                <small>{item.month}</small>
              </div>
            ))}
          </div>
        </section>

        <section className="admin-panel admin-popular-panel">
          <div className="admin-panel__heading">
            <div><span className="admin-eyebrow">READER FAVORITES</span><h3>Most borrowed books</h3></div>
            <Link className="admin-panel__link-text" to="/admin/books">View all <Icon name="arrow" size={13} /></Link>
          </div>
          <div className="admin-popular-list">
            {booksByPopularity.map((book, index) => (
              <Link className="admin-popular-row" key={book.id} to={`/admin/books/${book.id}`}>
                <span className={`admin-popular-rank${index === 0 ? " admin-popular-rank--top" : ""}`}>{String(index + 1).padStart(2, "0")}</span>
                <span className={`admin-popular-cover admin-popular-cover--${book.tone}`}><Icon name="books" size={16} /></span>
                <span className="admin-popular-title"><strong>{book.title}</strong><small>{book.author}</small></span>
                <span className="admin-popular-count">{book.borrowed}<small> loans</small></span>
              </Link>
            ))}
          </div>
        </section>

        <section className="admin-panel admin-activity-panel">
          <div className="admin-panel__heading">
            <div><span className="admin-eyebrow">HAPPENING IN THE LIBRARY</span><h3>Recent activity</h3></div>
            <Link className="admin-panel__link-text" to="/admin/borrowing">All records <Icon name="arrow" size={13} /></Link>
          </div>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>Member</th><th>Book / activity</th><th>Type</th><th>Date</th><th>Status</th></tr></thead>
              <tbody>
                {recentActivities.map((activity, index) => (
                  <tr key={activity.id}>
                    <td><span className="admin-member-cell"><AdminAvatar name={activity.name} tone={index} /><strong>{activity.name}</strong></span></td>
                    <td>{activity.book}</td>
                    <td>{activity.type}</td>
                    <td>{formatDate(activity.date, { year: undefined })}</td>
                    <td><AdminStatus status={activity.status}>{activity.status}</AdminStatus></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="admin-quick-actions">
          <span className="admin-eyebrow">SHORTCUTS</span>
          <h3>Quick actions</h3>
          <Link to="/admin/books?new=1"><span><Icon name="plus" size={16} /></span><strong>Add a new book</strong><Icon name="chevron" size={14} /></Link>
          <Link to="/admin/members?new=1"><span><Icon name="users" size={16} /></span><strong>Add a new member</strong><Icon name="chevron" size={14} /></Link>
          <Link to="/admin/borrowing"><span><Icon name="history" size={16} /></span><strong>View borrowing records</strong><Icon name="chevron" size={14} /></Link>
          <Link to="/admin/returns"><span><Icon name="return" size={16} /></span><strong>Manage returns</strong><Icon name="chevron" size={14} /></Link>
        </section>
      </div>
    </div>
  );
}

export default AdminDashboard;
