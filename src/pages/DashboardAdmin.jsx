import { useState, useEffect } from "react";

const API_URL = "http://localhost:8080/api/v1";

const obtenerImagenProducto = (producto) => {
  const texto = `${producto.nombre} ${producto.categoria?.nombre || ""}`.toLowerCase();
  if (texto.includes("camara") || texto.includes("cámara") || texto.includes("webcam")) {
    return "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=200&q=80";
  }
  if (texto.includes("teclado") || texto.includes("keyboard")) {
    return "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=200&q=80";
  }
  if (texto.includes("mouse") || texto.includes("raton")) {
    return "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=200&q=80";
  }
  if (texto.includes("hardware")) {
    return "https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?auto=format&fit=crop&w=200&q=80";
  }
  return "https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&w=200&q=80";
};

function DashboardAdmin() {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [boletas, setBoletas] = useState([]);
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [precio, setPrecio] = useState("");
  const [stock, setStock] = useState("");
  const [idCategoria, setIdCategoria] = useState("");
  const [mensaje, setMensaje] = useState("");

  const token = localStorage.getItem("token");
  const rol = sessionStorage.getItem("rol") || "ADMIN";

  const cargarDatos = async () => {
    try {
      const [resProd, resCat] = await Promise.all([
        fetch(`${API_URL}/productos`),
        fetch(`${API_URL}/categorias`),
      ]);
      if (resProd.ok) setProductos(await resProd.json());
      if (resCat.ok) {
        const cats = await resCat.json();
        setCategorias(cats);
        if (cats.length > 0 && !idCategoria) setIdCategoria(cats[0].idCategoria);
      }

      if (token) {
        const resBol = await fetch(`${API_URL}/boletas`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (resBol.ok) setBoletas(await resBol.json());
      }
    } catch (err) {
      console.error("Error cargando datos del backend:", err);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const handleCrearProducto = async (e) => {
    e.preventDefault();
    setMensaje("");
    try {
      const res = await fetch(`${API_URL}/productos`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          nombre,
          descripcion,
          precio: parseFloat(precio),
          stock: parseInt(stock, 10),
          categoria: { idCategoria: parseInt(idCategoria, 10) },
        }),
      });

      if (!res.ok) {
        setMensaje("Error al crear producto (verifica rol ADMIN y token JWT)");
        return;
      }

      setNombre("");
      setDescripcion("");
      setPrecio("");
      setStock("");
      setMensaje("Producto creado en base de datos H2");
      cargarDatos();
    } catch (err) {
      setMensaje("Error de conexión con el servidor");
    }
  };

  const handleEliminarProducto = async (id) => {
    if (!window.confirm("¿Seguro que deseas eliminar este producto?")) return;
    const res = await fetch(`${API_URL}/productos/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      cargarDatos();
    } else {
      alert("No tienes permisos para eliminar productos");
    }
  };

  return (
    <div className="container mt-4 mb-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold">Panel de Gestión Tienda ({rol})</h2>
      </div>

      {/* Tarjetas de Resumen */}
      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="card border-0 rounded-4 bg-primary text-white p-4 shadow-sm">
            <h2 className="fw-bold mb-0">{productos.length}</h2>
            <p className="mb-0 opacity-75">Productos en Catálogo</p>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card border-0 rounded-4 bg-success text-white p-4 shadow-sm">
            <h2 className="fw-bold mb-0">{categorias.length}</h2>
            <p className="mb-0 opacity-75">Categorías Activas</p>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card border-0 rounded-4 bg-warning text-dark p-4 shadow-sm">
            <h2 className="fw-bold mb-0">{boletas.length}</h2>
            <p className="mb-0 opacity-75">Boletas Emitidas</p>
          </div>
        </div>
      </div>

      {/* Formulario Nuevo Producto (Solo ADMIN) */}
      {rol === "ADMIN" && (
        <div className="card border-0 rounded-4 p-4 mb-4 shadow-sm">
          <h5 className="fw-bold mb-3">Agregar Nuevo Producto</h5>
          {mensaje && <div className="alert alert-info py-2">{mensaje}</div>}
          <form onSubmit={handleCrearProducto} className="row g-3">
            <div className="col-md-3">
              <input
                type="text"
                className="form-control"
                placeholder="Nombre producto"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                required
              />
            </div>
            <div className="col-md-3">
              <input
                type="text"
                className="form-control"
                placeholder="Descripción"
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                required
              />
            </div>
            <div className="col-md-2">
              <input
                type="number"
                className="form-control"
                placeholder="Precio"
                value={precio}
                onChange={(e) => setPrecio(e.target.value)}
                required
              />
            </div>
            <div className="col-md-2">
              <input
                type="number"
                className="form-control"
                placeholder="Stock"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                required
              />
            </div>
            <div className="col-md-2">
              <select
                className="form-select"
                value={idCategoria}
                onChange={(e) => setIdCategoria(e.target.value)}
              >
                {categorias.map((c) => (
                  <option key={c.idCategoria} value={c.idCategoria}>
                    {c.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-12">
              <button type="submit" className="btn btn-success rounded-pill px-4 fw-semibold">
                + Guardar Producto en BD
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tabla de Productos */}
      <div className="card border-0 rounded-4 p-4 mb-5 shadow-sm">
        <h4 className="fw-bold mb-3">Catálogo de Productos (H2)</h4>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-dark">
              <tr>
                <th>ID</th>
                <th>Producto</th>
                <th>Categoría</th>
                <th>Precio</th>
                <th>Stock</th>
                {rol === "ADMIN" && <th>Acciones</th>}
              </tr>
            </thead>
            <tbody>
              {productos.map((p) => (
                <tr key={p.idProducto}>
                  <td>{p.idProducto}</td>
                  <td>
                    <div className="d-flex align-items-center gap-3">
                      <img
                        src={obtenerImagenProducto(p)}
                        alt={p.nombre}
                        style={{ width: "44px", height: "44px", objectFit: "cover", borderRadius: "8px" }}
                      />
                      <div>
                        <div className="fw-bold text-capitalize">{p.nombre}</div>
                        <small className="text-muted">{p.descripcion}</small>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="badge bg-info text-dark">
                      {p.categoria?.nombre || "Sin categoría"}
                    </span>
                  </td>
                  <td className="fw-semibold">${p.precio?.toLocaleString("es-CL")}</td>
                  <td>{p.stock}</td>
                  {rol === "ADMIN" && (
                    <td>
                      <button
                        className="btn btn-sm btn-outline-danger rounded-pill px-3"
                        onClick={() => handleEliminarProducto(p.idProducto)}
                      >
                        Eliminar
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tabla de Boletas */}
      <div className="card border-0 rounded-4 p-4 shadow-sm">
        <h4 className="fw-bold mb-3">Boletas Registradas</h4>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-secondary">
              <tr>
                <th>N° Boleta</th>
                <th>Fecha</th>
                <th>Cliente</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {boletas.length === 0 ? (
                <tr>
                  <td colSpan="4" className="text-center text-muted py-3">
                    Aún no hay boletas emitidas
                  </td>
                </tr>
              ) : (
                boletas.map((b) => (
                  <tr key={b.idBoleta}>
                    <td className="fw-bold">#{b.idBoleta}</td>
                    <td>{b.fecha}</td>
                    <td>{b.usuario?.nombre || b.usuario?.email}</td>
                    <td className="fw-bold text-success">${b.total?.toLocaleString("es-CL")}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default DashboardAdmin;
