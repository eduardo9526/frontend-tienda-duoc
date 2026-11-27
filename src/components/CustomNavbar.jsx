import { Link, useNavigate } from "react-router-dom";
import { logoutUser } from "../utils/localStorage";

function CustomNavbar({ nombreSitio = "Tienda Tech" }) {
  const navigate = useNavigate();
  const usuario = sessionStorage.getItem("usuario");
  const rol = sessionStorage.getItem("rol");

  const handleLogout = () => {
    logoutUser();
    localStorage.removeItem("token");
    sessionStorage.removeItem("usuario");
    sessionStorage.removeItem("rol");
    navigate("/login");
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark shadow-sm">
      <div className="container">
        <Link className="navbar-brand fw-bold" to="/">
          🛒 {nombreSitio}
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav me-auto">
            <li className="nav-item">
              <Link className="nav-link" to="/">
                Catálogo y Carrito
              </Link>
            </li>
            {(rol === "ADMIN" || rol === "VENDEDOR") && (
              <li className="nav-item">
                <Link className="nav-link" to="/admin">
                  Panel {rol === "ADMIN" ? "Administrador" : "Ventas"}
                </Link>
              </li>
            )}
          </ul>

          <div className="d-flex align-items-center gap-2">
            {usuario ? (
              <>
                <span className="text-light small me-2">
                  Hola, <strong>{usuario}</strong> ({rol})
                </span>
                <button
                  className="btn btn-outline-light btn-sm"
                  onClick={handleLogout}
                >
                  Cerrar Sesión
                </button>
              </>
            ) : (
              <Link className="btn btn-primary btn-sm" to="/login">
                Iniciar Sesión
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default CustomNavbar;
