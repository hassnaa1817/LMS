import { Link } from "react-router-dom";

function Navbar() {
  return (
    <header className="app-mobile-nav">
      <Link className="app-brand" to="/">
        <span className="brand-mark">P</span>
        Pustaka
      </Link>
    </header>
  );
}

export default Navbar;
