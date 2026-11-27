import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import CustomNavbar from './components/CustomNavbar';
import Footer from './components/Footer';
import Categorias from './pages/Categorias';
import Login from './pages/Login';
import DashboardAdmin from './pages/DashboardAdmin';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <Router>
      <CustomNavbar nombreSitio="Tienda Tech Duoc" />
      <Routes>
        <Route path="/" element={<Categorias />} />
        <Route path="/tienda" element={<Categorias />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <DashboardAdmin />
            </ProtectedRoute>
          }
        />
      </Routes>
      <Footer nombre="Tienda Tech Duoc" github="https://github.com/pedrohacker20" />
    </Router>
  );
}

export default App;
