import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const API_URL = "http://localhost:8080/api/v1";

const obtenerImagenProducto = (producto) => {
  const texto = `${producto.nombre} ${producto.categoria?.nombre || ""}`.toLowerCase();
  if (texto.includes("camara") || texto.includes("cámara") || texto.includes("webcam")) {
    return "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=600&q=80";
  }
  if (texto.includes("teclado") || texto.includes("keyboard")) {
    return "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=600&q=80";
  }
  if (texto.includes("mouse") || texto.includes("raton")) {
    return "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=600&q=80";
  }
  if (texto.includes("monitor") || texto.includes("pantalla")) {
    return "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=600&q=80";
  }
  if (texto.includes("audifono") || texto.includes("auricular") || texto.includes("headset")) {
    return "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80";
  }
  if (texto.includes("notebook") || texto.includes("laptop") || texto.includes("pc")) {
    return "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=600&q=80";
  }
  if (texto.includes("hardware")) {
    return "https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?auto=format&fit=crop&w=600&q=80";
  }
  return "https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&w=600&q=80";
};

function Categorias() {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState("TODAS");
  const [carrito, setCarrito] = useState([]);
  const [mensaje, setMensaje] = useState("");
  const navigate = useNavigate();

  const cargarDatos = async () => {
    try {
      const [resProd, resCat] = await Promise.all([
        fetch(`${API_URL}/productos`),
        fetch(`${API_URL}/categorias`),
      ]);
      if (resProd.ok) setProductos(await resProd.json());
      if (resCat.ok) setCategorias(await resCat.json());
    } catch (err) {
      console.error("Error cargando catálogo:", err);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const agregarAlCarrito = (producto) => {
    setCarrito((prev) => {
      const existe = prev.find((item) => item.idProducto === producto.idProducto);
      if (existe) {
        if (existe.cantidad >= producto.stock) return prev;
        return prev.map((item) =>
          item.idProducto === producto.idProducto
            ? { ...item, cantidad: item.cantidad + 1 }
            : item
        );
      }
      return [...prev, { ...producto, cantidad: 1 }];
    });
  };

  const cambiarCantidad = (idProducto, delta) => {
    setCarrito((prev) =>
      prev
        .map((item) => {
          if (item.idProducto !== idProducto) return item;
          const nuevaCant = item.cantidad + delta;
          if (nuevaCant > item.stock) return item;
          return { ...item, cantidad: nuevaCant };
        })
        .filter((item) => item.cantidad > 0)
    );
  };

  const totalCarrito = carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);
  const totalUnidades = carrito.reduce((acc, item) => acc + item.cantidad, 0);

  const finalizarCompra = async () => {
    const auth = JSON.parse(localStorage.getItem("blog_auth_user") || "null");
    const token = localStorage.getItem("token");

    if (!auth || !token) {
      alert("Debes iniciar sesión como cliente para finalizar tu compra.");
      navigate("/login");
      return;
    }

    try {
      const res = await fetch(`${API_URL}/boletas`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          idUsuario: auth.idUsuario,
          total: totalCarrito,
          detalles: carrito.map((i) => ({
            idProducto: i.idProducto,
            cantidad: i.cantidad,
            precioUnitario: i.precio,
          })),
        }),
      });

      if (res.ok) {
        const boleta = await res.json();
        setCarrito([]);
        setMensaje(`✅ Compra realizada con éxito. Boleta #${boleta.idBoleta} generada por $${boleta.total.toLocaleString("es-CL")}`);
        cargarDatos();
      } else {
        setMensaje(`❌ Error al procesar la compra (Código ${res.status}). Verifica que tu sesión de cliente siga activa.`);
      }
    } catch (err) {
      setMensaje("❌ No se pudo conectar con el servidor backend (puerto 8080).");
    }
  };

  const productosFiltrados =
    categoriaSeleccionada === "TODAS"
      ? productos
      : productos.filter((p) => p.categoria?.nombre === categoriaSeleccionada);

  return (
    <div className="container mt-4 mb-5">
      <div className="hero-banner p-4 p-md-5 mb-4 shadow-sm d-flex flex-column flex-md-row justify-content-between align-items-md-center">
        <div>
          <span className="badge bg-info text-dark mb-2">Envío Rápido & Stock en Tiempo Real</span>
          <h1 className="fw-bold mb-1">Tecnología y Hardware</h1>
          <p className="mb-0 text-light opacity-75">
            Selecciona tus productos favoritos y genera tu boleta electrónica al instante.
          </p>
        </div>
        <div className="mt-3 mt-md-0 text-md-end">
          <div className="fs-4 fw-bold">{productos.length} Productos</div>
          <small className="opacity-75">Disponibles en catálogo</small>
        </div>
      </div>

      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <h4 className="fw-bold mb-0">Explorar Catálogo</h4>
        <div className="d-flex flex-wrap gap-2">
          <button
            className={`btn btn-sm rounded-pill px-3 ${
              categoriaSeleccionada === "TODAS" ? "btn-primary fw-semibold" : "btn-outline-secondary"
            }`}
            onClick={() => setCategoriaSeleccionada("TODAS")}
          >
            Todas
          </button>
          {categorias.map((c) => (
            <button
              key={c.idCategoria}
              className={`btn btn-sm rounded-pill px-3 ${
                categoriaSeleccionada === c.nombre ? "btn-primary fw-semibold" : "btn-outline-secondary"
              }`}
              onClick={() => setCategoriaSeleccionada(c.nombre)}
            >
              {c.nombre}
            </button>
          ))}
        </div>
      </div>

      {mensaje && (
        <div className={`alert ${mensaje.startsWith("✅") ? "alert-success" : "alert-danger"} shadow-sm rounded-3 fw-semibold`}>
          {mensaje}
        </div>
      )}

      <div className="row g-4">
        <div className="col-lg-8">
          <div className="row g-4">
            {productosFiltrados.map((p) => (
              <div key={p.idProducto} className="col-md-6">
                <div className="card product-card h-100 shadow-sm">
                  <div className="product-img-wrapper">
                    <img
                      src={obtenerImagenProducto(p)}
                      alt={p.nombre}
                      className="product-img"
                    />
                    <span
                      className={`badge position-absolute top-0 end-0 m-3 ${
                        p.stock > 0 ? "bg-dark bg-opacity-75" : "bg-danger"
                      }`}
                    >
                      {p.stock > 0 ? `${p.stock} disponibles` : "Agotado"}
                    </span>
                  </div>

                  <div className="card-body d-flex flex-column p-4">
                    <div className="mb-2">
                      <span className="badge bg-primary bg-opacity-10 text-primary fw-semibold">
                        {p.categoria?.nombre || "General"}
                      </span>
                    </div>
                    <h5 className="card-title fw-bold text-capitalize mb-1">{p.nombre}</h5>
                    <p className="card-text text-muted small mb-3">{p.descripcion}</p>

                    <div className="mt-auto pt-3 border-top d-flex justify-content-between align-items-center">
                      <div>
                        <small className="text-muted d-block">Precio</small>
                        <span className="fs-4 fw-bold text-dark">
                          ${p.precio?.toLocaleString("es-CL")}
                        </span>
                      </div>
                      <button
                        className="btn btn-primary rounded-pill px-4 fw-semibold"
                        disabled={p.stock <= 0}
                        onClick={() => agregarAlCarrito(p)}
                      >
                        {p.stock > 0 ? "+ Agregar" : "Sin Stock"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card cart-card p-4 shadow-sm sticky-top" style={{ top: "20px" }}>
            <div className="d-flex justify-content-between align-items-center border-bottom pb-3 mb-3">
              <h5 className="fw-bold mb-0">Carrito de Compras</h5>
              <span className="badge bg-primary rounded-pill">{totalUnidades} items</span>
            </div>

            {carrito.length === 0 ? (
              <div className="text-center py-4 text-muted">
                <p className="mb-1 fw-semibold">Tu carrito está vacío</p>
                <small>Agrega productos del catálogo para comenzar tu pedido.</small>
              </div>
            ) : (
              <>
                <div className="d-flex flex-column gap-3 mb-4">
                  {carrito.map((item) => (
                    <div
                      key={item.idProducto}
                      className="d-flex align-items-center gap-3 p-2 rounded-3 bg-light"
                    >
                      <img
                        src={obtenerImagenProducto(item)}
                        alt={item.nombre}
                        style={{ width: "54px", height: "54px", objectFit: "cover", borderRadius: "10px" }}
                      />
                      <div className="flex-grow-1">
                        <div className="fw-semibold text-capitalize small">{item.nombre}</div>
                        <div className="text-primary fw-bold small">
                          ${(item.precio * item.cantidad).toLocaleString("es-CL")}
                        </div>
                      </div>
                      <div className="d-flex align-items-center gap-1">
                        <button
                          className="btn btn-sm btn-outline-secondary px-2 py-0"
                          onClick={() => cambiarCantidad(item.idProducto, -1)}
                        >
                          -
                        </button>
                        <span className="px-2 fw-bold small">{item.cantidad}</span>
                        <button
                          className="btn btn-sm btn-outline-secondary px-2 py-0"
                          onClick={() => cambiarCantidad(item.idProducto, 1)}
                          disabled={item.cantidad >= item.stock}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-top pt-3 mb-3">
                  <div className="d-flex justify-content-between text-muted small mb-1">
                    <span>Subtotal</span>
                    <span>${totalCarrito.toLocaleString("es-CL")}</span>
                  </div>
                  <div className="d-flex justify-content-between fs-5 fw-bold text-dark">
                    <span>Total a Pagar</span>
                    <span>${totalCarrito.toLocaleString("es-CL")}</span>
                  </div>
                </div>

                <button
                  className="btn btn-success btn-lg w-100 rounded-pill fw-semibold shadow-sm"
                  onClick={finalizarCompra}
                >
                  Confirmar Compra
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Categorias;
