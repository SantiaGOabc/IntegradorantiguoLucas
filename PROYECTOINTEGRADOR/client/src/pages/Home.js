import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Link } from 'react-router-dom'; // Para navegar a otras secciones
import api from '../services/api'; 
import './Home.css'; 

// Configuración de iconos de Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

const AdminDashboard = () => {
  const [ubicaciones, setUbicaciones] = useState([]);
  const [stats, setStats] = useState({ total: 0, iglesias: 0, otros: 0 });

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        const response = await api.get('/ubicaciones');
        const data = response.data;
        setUbicaciones(data);
        // Calcular estadísticas simples
        setStats({
          total: data.length,
          iglesias: data.filter(u => u.tipo === 'Iglesia').length,
          otros: data.filter(u => u.tipo !== 'Iglesia').length
        });
      } catch (error) {
        console.error("Error cargando dashboard:", error);
      }
    };
    cargarDatos();
  }, []);

  return (
    <div className="dashboard-container">
      
      {/* 1. HEADER SIMPLE */}
      <header className="dashboard-header">
        <h1><i className="fas fa-cross"></i> Panel Administrativo</h1>
        <div className="admin-info">
          <span>Bienvenido, Administrador</span>
          <div className="avatar-circle">A</div>
        </div>
      </header>

      <div className="dashboard-content">
        
        {/* 2. TARJETAS DE INFORMACIÓN (KPIs) */}
        <section className="stats-row">
          <div className="stat-card blue">
            <div className="stat-value">{stats.total}</div>
            <div className="stat-label">Ubicaciones Totales</div>
            <i className="fas fa-map-marker-alt stat-icon"></i>
          </div>
          <div className="stat-card purple">
            <div className="stat-value">{stats.iglesias}</div>
            <div className="stat-label">Parroquias</div>
            <i className="fas fa-church stat-icon"></i>
          </div>
          <div className="stat-card green">
            <div className="stat-value">{stats.otros}</div>
            <div className="stat-label">Sedes / Otros</div>
            <i className="fas fa-building stat-icon"></i>
          </div>
          {/* Tarjeta estática de ejemplo para tu IA */}
          <div className="stat-card orange">
            <div className="stat-value">IA</div>
            <div className="stat-label">Generador de Noticias</div>
            <i className="fas fa-robot stat-icon"></i>
          </div>
        </section>

        {/* 3. EL MAPA (Centro de atención, pero no pantalla completa) */}
        <section className="map-section card-shadow">
          <div className="section-header">
            <h3><i className="fas fa-globe-americas"></i> Vista General de Cochabamba</h3>
            <Link to="/mapa-completo" className="btn-text">Gestionar Mapa Completo &rarr;</Link>
          </div>
          <div className="map-container-fixed">
            <MapContainer 
              center={[-17.3935, -66.1570]} 
              zoom={12} 
              scrollWheelZoom={false} // Desactivamos zoom con scroll para no molestar en el dashboard
              style={{ height: '100%', width: '100%' }}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; OpenStreetMap'
              />
              {ubicaciones.map(u => (
                <Marker key={u.id} position={[u.latitud, u.longitud]}>
                  <Popup>
                    <strong>{u.nombre}</strong><br/>{u.tipo}
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        </section>

        {/* 4. OTRAS COSAS DE INFORMACIÓN (Abajo) */}
        <section className="info-grid-bottom">
          
          {/* Panel de Accesos Rápidos */}
          <div className="info-card card-shadow">
            <h3>Accesos Rápidos</h3>
            <div className="quick-actions">
              <button className="action-btn">
                <i className="fas fa-plus-circle"></i> Nueva Iglesia
              </button>
              <button className="action-btn">
                <i className="fas fa-newspaper"></i> Crear Noticia (IA)
              </button>
              <button className="action-btn">
                <i className="fas fa-users"></i> Ver Usuarios
              </button>
            </div>
          </div>

          {/* Panel de Resumen / Avisos */}
          <div className="info-card card-shadow">
            <h3>Estado del Sistema</h3>
            <ul className="system-status-list">
              <li><span className="status-dot online"></span> Base de datos conectada</li>
              <li><span className="status-dot online"></span> API REST activa</li>
              <li><span className="status-dot warning"></span> 2 Solicitudes de contacto pendientes</li>
            </ul>
          </div>

        </section>

      </div>
    </div>
  );
};

export default AdminDashboard;