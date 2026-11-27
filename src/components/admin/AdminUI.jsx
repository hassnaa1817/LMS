import Icon from "../Icon";

function AdminPageIntro({ eyebrow, title, description, action }) {
  return (
    <div className="admin-page-intro">
      <div>
        {eyebrow && <span className="admin-eyebrow">{eyebrow}</span>}
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  );
}

function AdminStatus({ children, status = children }) {
  const key = String(status).toLowerCase().replace(/\s+/g, "-");
  return <span className={`admin-status admin-status--${key}`}>{children}</span>;
}

function AdminAvatar({ name = "Member", tone = 0, image, className = "" }) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  return (
    <span className={`admin-avatar admin-avatar--tone-${tone % 5} ${className}`}>
      {image ? <img alt="" src={image} /> : initials}
    </span>
  );
}

function AdminStatCard({ label, value, icon, change, tone = "teal" }) {
  return (
    <article className={`admin-stat-card admin-stat-card--${tone}`}>
      <span className="admin-stat-card__icon">
        <Icon name={icon} size={19} />
      </span>
      <span className="admin-stat-card__label">{label}</span>
      <strong>{value}</strong>
      <span className="admin-stat-card__change">
        <Icon name="activity" size={13} /> {change}
      </span>
    </article>
  );
}

function AdminPagination({ page, pages, total, pageSize, onChange }) {
  if (pages <= 1) return null;
  const first = (page - 1) * pageSize + 1;
  const last = Math.min(page * pageSize, total);
  return (
    <div className="admin-pagination">
      <span>
        Showing <strong>{first}–{last}</strong> of {total}
      </span>
      <div>
        <button
          aria-label="Previous page"
          className="admin-page-button"
          disabled={page === 1}
          onClick={() => onChange(page - 1)}
          type="button"
        >
          <Icon name="chevron" size={15} className="admin-chevron-left" />
        </button>
        {Array.from({ length: pages }, (_, index) => index + 1)
          .filter((number) => number === 1 || number === pages || Math.abs(number - page) <= 1)
          .map((number, index, visible) => (
            <span className="admin-page-number-wrap" key={number}>
              {index > 0 && visible[index - 1] !== number - 1 && <span className="admin-page-ellipsis">…</span>}
              <button
                aria-current={page === number ? "page" : undefined}
                className={`admin-page-button${page === number ? " admin-page-button--active" : ""}`}
                onClick={() => onChange(number)}
                type="button"
              >
                {number}
              </button>
            </span>
          ))}
        <button
          aria-label="Next page"
          className="admin-page-button"
          disabled={page === pages}
          onClick={() => onChange(page + 1)}
          type="button"
        >
          <Icon name="chevron" size={15} />
        </button>
      </div>
    </div>
  );
}

function AdminEmpty({ title, description, action }) {
  return (
    <div className="admin-empty">
      <span className="admin-empty__icon"><Icon name="search" size={20} /></span>
      <strong>{title}</strong>
      <span>{description}</span>
      {action}
    </div>
  );
}

export {
  AdminAvatar,
  AdminEmpty,
  AdminPageIntro,
  AdminPagination,
  AdminStatCard,
  AdminStatus,
};
