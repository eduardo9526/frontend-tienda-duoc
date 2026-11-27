import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser } from "../utils/localStorage";
import api from "../api/axiosConfig";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const { data } = await api.post("/auth/login", { email, password });

      loginUser({
        usuario: data.nombre,
        email: data.email,
        rol: data.rol,
        idUsuario: data.idUsuario,
        token: data.token,
      });
      localStorage.setItem("token", data.token);
      sessionStorage.setItem("usuario", data.nombre);
      sessionStorage.setItem("rol", data.rol);

      if (data.rol === "ADMIN" || data.rol === "VENDEDOR") {
        navigate("/admin");
      } else {
        navigate("/");
      }
    } catch (err) {
      if (err.response) {
        setError("Usuario o contraseña incorrectos");
      } else {
        setError("No se pudo conectar con el servidor backend (puerto 8080)");
      }
    }
  };

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-4">
          <h3 className="text-center mb-4">Iniciar Sesión</h3>
          {error && <div className="alert alert-danger">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">Correo electrónico</label>
              <input
                type="email"
                className="form-control"
                placeholder="admin@duoc.cl"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Contraseña</label>
              <input
                type="password"
                className="form-control"
                placeholder="Ingresa tu contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary w-100">
              Ingresar
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Login;
