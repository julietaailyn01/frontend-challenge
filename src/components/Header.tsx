import { Link, NavLink } from "react-router-dom";
import "./Header.css";
import { useCart } from "../context/CartContext";

const Header = () => {
  const { count } = useCart();
  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          {/* Logo */}
          <Link to="/" className="logo">
            <div className="logo-icon">
              <span className="material-icons">store</span>
            </div>
            <span className="logo-text p1-medium">SWAG Challenge</span>
          </Link>

          {/* Navigation */}
          <nav className="nav">
            <NavLink
              to="/"
              className={({ isActive }) =>
                `nav-link l1 ${isActive ? "is-active" : ""}`
              }
              end
            >
              <span className="material-icons" aria-hidden="true">
                home
              </span>
              Catálogo
            </NavLink>
            <NavLink
              to="/cart"
              className={({ isActive }) =>
                `nav-link l1 ${isActive ? "is-active" : ""}`
              }
              aria-label={`Carrito. ${count} ${count === 1 ? "item" : "items"}`}
            >
              <span className="material-icons" aria-hidden="true">
                shopping_cart
              </span>
              Carrito
              <span className="badge" aria-hidden="true">
                {count}
              </span>
            </NavLink>
          </nav>

          {/* Actions */}
          <div className="header-actions">
            <button className="btn btn-secondary cta1">
              <span className="material-icons">person</span>
              Iniciar Sesión
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
