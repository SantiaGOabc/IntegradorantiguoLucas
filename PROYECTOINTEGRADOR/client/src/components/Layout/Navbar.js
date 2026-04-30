import React from "react";
import { Link } from "react-router-dom";
import "./Navbar.css";

const Navbar = () => {
  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="logo">
          <i className="fas fa-church"></i>
          Arquidiocesis de Cochabamba
        </Link>

        <div className="nav-menu">
          <Link to="/" className="nav-link">
            Inicio
          </Link>
          <Link to="/eventos" className="nav-link">
            Eventos
          </Link>
          <Link to="/contactos" className="nav-link">
            Contactos
          </Link>
          <Link to="/mapa" className="nav-link">
            Mapa
          </Link>
          <Link to="/noticias" className="nav-link">
            Noticias
          </Link>
          <Link to="/reservas-misas" className="nav-link">
            Reservar Misa
          </Link>
          <Link to="/Anuncios" className="nav-link">
            Anuncios
          </Link>
          <Link to="/AdminLecturas" className="nav-link">
            Lectura
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
