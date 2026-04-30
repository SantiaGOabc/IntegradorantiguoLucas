import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Layout/Navbar";
import AdminDashboard from "./pages/Home";
import Contactos from "./pages/Contactos";
import Eventos from "./pages/Eventos";
import Mapa from "./pages/Mapa";
import Noticias from "./pages/Noticias";
import ReservasMisas from "./pages/ReservasMisas";
import "./App.css";
import AdminLecturas from "./pages/AdminLecturas";
import Anuncios from "./pages/Anuncios";

function App() {
  return (
    <Router>
      <div className="App">
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<AdminDashboard />} />
            <Route path="/contactos" element={<Contactos />} />
            <Route path="/eventos" element={<Eventos />} />
            <Route path="/mapa" element={<Mapa />} />
            <Route path="/noticias" element={<Noticias />} />
            <Route
              path="/reservas-misas"
              element={<ReservasMisas userId={1} />}
            />
            <Route path="/Anuncios" element={<Anuncios />} />
            <Route path="/AdminLecturas" element={<AdminLecturas />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
