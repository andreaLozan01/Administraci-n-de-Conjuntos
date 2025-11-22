// src/components/Demo.jsx
import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";
import "./Demo.css";
import Login from "./Login";
import TorresCrud from "./TorresCrud";
import ApartamentosCrud from "./ApartamentosCrud";
import ResidentesCrud from "./ResidentesCrud";
import VisitasCrud from "./VisitasCrud";
import Modal from "./Modal";

function Demo({ user, checkingSession, onLogin }) {
  const meta = user?.user_metadata || {};
  const nombreEdificio = meta.nombre_edificio || "Conjunto residencial";
  const nombreResponsable = meta.nombre_responsable || "";
  const cedulaResponsable = meta.cedula_responsable || "";

  const isLoading = checkingSession;
  const isLoggedIn = !!user;

  // Modales
  const [showTorresModal, setShowTorresModal] = useState(false);
  const [showAptosModal, setShowAptosModal] = useState(false);
  const [showResidentesModal, setShowResidentesModal] = useState(false);
  const [showVisitasModal, setShowVisitasModal] = useState(false);

  // KPIs del panel
  const [kpis, setKpis] = useState({
    torres: 0,
    apartamentos: 0,
    residentes: 0,
    visitasHoy: 0,
  });
  const [kpisLoading, setKpisLoading] = useState(false);

  // Cargar KPIs desde Supabase cuando haya usuario
  useEffect(() => {
    if (!user) {
      setKpis({ torres: 0, apartamentos: 0, residentes: 0, visitasHoy: 0 });
      return;
    }

    const loadKpis = async () => {
      try {
        setKpisLoading(true);

        // Torres
        const { count: countTorres } = await supabase
          .from("torres")
          .select("id", { count: "exact", head: true })
          .eq("user_id", user.id);

        // Apartamentos
        const { count: countApt } = await supabase
          .from("apartamentos")
          .select("id", { count: "exact", head: true })
          .eq("user_id", user.id);

        // Residentes
        const { count: countRes } = await supabase
          .from("residentes")
          .select("id", { count: "exact", head: true })
          .eq("user_id", user.id);

        // Visitas de HOY
        const start = new Date();
        start.setHours(0, 0, 0, 0);
        const end = new Date(start);
        end.setDate(end.getDate() + 1);

        const { count: countVisitasHoy } = await supabase
          .from("visitas")
          .select("id", { count: "exact", head: true })
          .eq("user_id", user.id)
          .gte("fecha_hora_ingreso", start.toISOString())
          .lt("fecha_hora_ingreso", end.toISOString());

        setKpis({
          torres: countTorres ?? 0,
          apartamentos: countApt ?? 0,
          residentes: countRes ?? 0,
          visitasHoy: countVisitasHoy ?? 0,
        });
      } catch (error) {
        console.error("Error cargando KPIs", error);
      } finally {
        setKpisLoading(false);
      }
    };

    loadKpis();
  }, [user]);

  return (
    <main className="demo-root">
      <div className="demo-shell">
        {/* ===============================
            SIDEBAR IZQUIERDO
        ================================== */}
        <aside className="demo-sidebar">
          <div className="sidebar-logo">
            <div className="sidebar-logo-circle">
              <img
                src="/resicontrol-logo.png"
                alt="Logo ResiControl"
                className="sidebar-logo-img"
              />
            </div>
            <span className="sidebar-logo-text">ResiControl</span>
          </div>

          <nav className="sidebar-nav">
            <button className="sidebar-item active">Dashboard</button>

            <button
              className="sidebar-item"
              onClick={() => isLoggedIn && setShowTorresModal(true)}
            >
              Torres
            </button>

            <button
              className="sidebar-item"
              onClick={() => isLoggedIn && setShowAptosModal(true)}
            >
              Apartamentos
            </button>

            <button
              className="sidebar-item"
              onClick={() => isLoggedIn && setShowResidentesModal(true)}
            >
              Residentes
            </button>

            <button
              className="sidebar-item"
              onClick={() => isLoggedIn && setShowVisitasModal(true)}
            >
              Visitas
            </button>

            <button className="sidebar-item">Reportes</button>
          </nav>

          <div className="sidebar-footer">
            <button className="sidebar-footer-item">Configuración</button>
            <button className="sidebar-footer-item">Ayuda</button>
          </div>
        </aside>

        {/* ===============================
            COLUMNA CENTRAL
        ================================== */}
        <section className="demo-main">
          {/* HEADER CENTRAL */}
          <header className="demo-main-header">
            <div>
              <p className="demo-tag">Panel de administración</p>
              <h1 className="demo-main-title">
                {isLoggedIn ? nombreEdificio : "Demo ResiControl"}
              </h1>

              {isLoggedIn && (
                <p className="demo-main-subtitle">
                  Administrador:{" "}
                  <strong>{nombreResponsable || "Sin registrar"}</strong>
                  {cedulaResponsable && <> · C.C. {cedulaResponsable}</>}
                </p>
              )}
            </div>

            {isLoggedIn && (
              <div className="demo-main-kpis">
                <div className="kpi-card">
                  <span className="kpi-label">Torres</span>
                  <span className="kpi-value">
                    {kpisLoading ? "…" : kpis.torres}
                  </span>
                </div>
                <div className="kpi-card">
                  <span className="kpi-label">Apartamentos</span>
                  <span className="kpi-value">
                    {kpisLoading ? "…" : kpis.apartamentos}
                  </span>
                </div>
                <div className="kpi-card">
                  <span className="kpi-label">Residentes</span>
                  <span className="kpi-value">
                    {kpisLoading ? "…" : kpis.residentes}
                  </span>
                </div>
                <div className="kpi-card">
                  <span className="kpi-label">Visitas hoy</span>
                  <span className="kpi-value">
                    {kpisLoading ? "…" : kpis.visitasHoy}
                  </span>
                </div>
              </div>
            )}
          </header>

          {/* CONTENIDO CENTRAL */}
          <div className="demo-main-content">
            {/* Cargando sesión */}
            {isLoading && (
              <div className="demo-card full-center">
                <p>Cargando sesión...</p>
              </div>
            )}

            {/* SIN SESIÓN: login + info */}
            {!isLoading && !isLoggedIn && (
              <div className="demo-main-grid">
                <div className="demo-card">
                  <h2>Acceso al demo</h2>
                  <p className="demo-text">
                    Inicia sesión o crea una cuenta para administrar tu conjunto
                    residencial con ResiControl.
                  </p>
                  <Login onLogin={onLogin} />
                </div>

                <div className="demo-card demo-card-soft">
                  <h3>¿Qué podrás gestionar?</h3>
                  <ul className="demo-list">
                    <li>Parametrización de torres del conjunto.</li>
                    <li>Definición de apartamentos asociados a cada torre.</li>
                    <li>Registro de residentes por apartamento.</li>
                    <li>Control de ingreso y salida de visitas.</li>
                  </ul>
                  <p className="demo-note">
                    *Este demo hace parte de un proyecto académico.
                  </p>
                </div>
              </div>
            )}

            {/* CON SESIÓN: resumen + módulos */}
            {!isLoading && isLoggedIn && (
              <div className="demo-main-grid">
                {/* Resumen general */}
                <div className="demo-card">
                  <h2>Resumen general</h2>
                  <p className="demo-text">
                    Vista general del conjunto registrado en el sistema.
                  </p>

                  <div className="summary-grid">
                    <div className="summary-item">
                      <span className="summary-label">Conjunto</span>
                      <span className="summary-value">{nombreEdificio}</span>
                    </div>

                    {nombreResponsable && (
                      <div className="summary-item">
                        <span className="summary-label">Administrador</span>
                        <span className="summary-value">
                          {nombreResponsable}
                        </span>
                      </div>
                    )}

                    <div className="summary-item">
                      <span className="summary-label">Usuario actual</span>
                      <span className="summary-value">{user.email}</span>
                    </div>
                  </div>
                </div>

                {/* Módulos del sistema */}
                <div className="demo-card">
                  <h2>Módulos del sistema</h2>

                  <div className="modules-grid">
                    {/* TORRES */}
                    <article className="module-card">
                      <div className="module-icon">🏢</div>
                      <h3>Torres del conjunto</h3>
                      <p>
                        Configura las torres que conforman el conjunto
                        residencial (creación, actualización y eliminación).
                      </p>
                      <button
                        className="module-btn module-btn-active"
                        type="button"
                        onClick={() => setShowTorresModal(true)}
                      >
                        Gestionar torres
                      </button>
                    </article>

                    {/* APARTAMENTOS */}
                    <article className="module-card">
                      <div className="module-icon">🏠</div>
                      <h3>Apartamentos</h3>
                      <p>Define los apartamentos asociados a cada torre.</p>
                      <button
                        className="module-btn module-btn-active"
                        type="button"
                        onClick={() => setShowAptosModal(true)}
                      >
                        Gestionar apartamentos
                      </button>
                    </article>

                    {/* RESIDENTES */}
                    <article className="module-card">
                      <div className="module-icon">👨‍👩‍👧</div>
                      <h3>Residentes</h3>
                      <p>
                        Registra las personas que habitan en cada apartamento y
                        sus datos de contacto.
                      </p>
                      <button
                        className="module-btn module-btn-active"
                        type="button"
                        onClick={() => setShowResidentesModal(true)}
                      >
                        Gestionar residentes
                      </button>
                    </article>

                    {/* VISITAS */}
                    <article className="module-card">
                      <div className="module-icon">🧾</div>
                      <h3>Registro de visitas</h3>
                      <p>
                        Lleva el control de visitantes con fecha de ingreso,
                        apartamento visitado y hora de salida.
                      </p>
                      <button
                        className="module-btn module-btn-active"
                        type="button"
                        onClick={() => setShowVisitasModal(true)}
                      >
                        Gestionar visitas
                      </button>
                    </article>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ===============================
            PANEL DERECHO
        ================================== */}
        <aside className="demo-right">
          <div className="right-card right-card-main">
            <div className="right-logo-pill">
              <img
                src="/resicontrol-logo.png"
                alt="Logo ResiControl"
                className="right-logo-img"
              />
            </div>
            <h3 className="right-title">ResiControl</h3>
            <p className="right-subtitle">
              Sistema de información para control de residentes y visitas en
              conjuntos residenciales.
            </p>
          </div>

          {isLoggedIn ? (
            <div className="right-card">
              <h4>Actividad del panel</h4>
              <ul className="right-list">
                <li>
                  Acceso al demo del conjunto <strong>{nombreEdificio}</strong>.
                </li>
                <li>Gestión de torres, apartamentos y residentes.</li>
                <li>Registro de visitas en tiempo real.</li>
              </ul>
            </div>
          ) : (
            <div className="right-card">
              <h4>Pasos para usar el demo</h4>
              <ol className="right-list ordered">
                <li>Registra tu conjunto y datos del responsable.</li>
                <li>Inicia sesión con tu correo registrado.</li>
                <li>
                  Configura torres, apartamentos, residentes y registra visitas.
                </li>
              </ol>
            </div>
          )}
        </aside>
      </div>

      {/* ===============================
          MODALES
      ================================== */}
      {isLoggedIn && (
        <>
          <Modal
            open={showTorresModal}
            onClose={() => setShowTorresModal(false)}
            title="Gestión de torres del conjunto"
          >
            <TorresCrud user={user} />
          </Modal>

          <Modal
            open={showAptosModal}
            onClose={() => setShowAptosModal(false)}
            title="Gestión de apartamentos por torre"
          >
            <ApartamentosCrud user={user} />
          </Modal>

          <Modal
            open={showResidentesModal}
            onClose={() => setShowResidentesModal(false)}
            title="Gestión de residentes"
          >
            <ResidentesCrud user={user} />
          </Modal>

          <Modal
            open={showVisitasModal}
            onClose={() => setShowVisitasModal(false)}
            title="Registro de visitas"
          >
            <VisitasCrud user={user} />
          </Modal>
        </>
      )}
    </main>
  );
}

export default Demo;
