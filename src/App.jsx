import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";
import Demo from "./components/Demo";

function App() {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [showLoginOnly, setShowLoginOnly] = useState(false); // 👈 controla si se muestra el demo

  const scrollToSection = (id) => {
    const section = document.getElementById(id);
    if (section) section.scrollIntoView({ behavior: "smooth" });
  };

  // Revisar si ya hay sesión al cargar la app
  useEffect(() => {
    const checkSession = async () => {
      const { data, error } = await supabase.auth.getUser();
      if (!error && data?.user) {
        setUser(data.user);
      } else {
        setUser(null);
      }
      setCheckingSession(false);
    };

    checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  // 👉 Vista landing completa (no se toca el diseño)
  const renderLandingView = () => (
    <main className="app-main" id="top">
      {/* HERO */}
      <section className="hero">
        <div className="hero-left">
          <p className="badge">Proyecto de administración de conjuntos</p>
          <h1>
            Control inteligente de <span>residentes</span> y{" "}
            <span>visitas</span>
          </h1>
          <p className="hero-text">
            ResiControl es una plataforma web para portería y administración,
            que centraliza el registro de residentes y visitantes de un
            conjunto residencial, haciendo el control de acceso más rápido y
            seguro.
          </p>

          <div className="hero-actions">
            <button
              className="btn-primary"
              onClick={() => {
                setShowLoginOnly(true); // 👈 ahora muestra el componente Demo
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            >
              Entrar al demo
            </button>
            <button
              className="btn-secondary"
              onClick={() => scrollToSection("que-es")}
            >
              Más información
            </button>
          </div>

          <div className="hero-stats">
            <div>
              <strong>+50</strong>
              <span>Apartamentos gestionados</span>
            </div>
            <div>
              <strong>24/7</strong>
              <span>Control de accesos</span>
            </div>
            <div>
              <strong>100%</strong>
              <span>En la nube</span>
            </div>
          </div>
        </div>

        <div className="hero-right">
          <div className="hero-image-wrapper">
            <img
              src="/edificios-resicontrol.png"
              alt="Conjunto residencial de edificios"
              className="hero-buildings"
            />

            <div className="hero-card">
              <h2>Panel de portería</h2>
              <p>
                Busca un residente por nombre o documento y registra visitas en
                segundos.
              </p>
              <ul>
                <li>🔎 Búsqueda por nombre o identificación</li>
                <li>🏢 Torres y apartamentos parametrizables</li>
                <li>🕒 Registro de ingreso y salida</li>
              </ul>
              <span className="hero-mini-note">
                *Interfaz ilustrativa del sistema.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ¿QUÉ ES? */}
      <section id="que-es" className="section">
        <h2>¿Para qué sirve ResiControl?</h2>
        <p>
          Esta aplicación de información web está diseñada para que la
          administración del conjunto y los vigilantes puedan llevar un
          control organizado de los residentes y de las visitas que ingresan
          al conjunto residencial.
        </p>

        <div className="info-grid">
          <div className="info-card">
            <h3>Residentes</h3>
            <p>
              Nombres completos, identificación, celular y apartamento al que
              pertenecen.
            </p>
          </div>
          <div className="info-card">
            <h3>Torres y apartamentos</h3>
            <p>
              Estructura del conjunto: torres, pisos y apartamentos
              parametrizables.
            </p>
          </div>
          <div className="info-card">
            <h3>Visitas</h3>
            <p>
              Registro de visitantes con fecha y hora de ingreso y de salida
              para mayor seguridad.
            </p>
          </div>
        </div>
      </section>

      {/* FUNCIONES */}
      <section id="funciones" className="section">
        <h2>Funciones principales del sistema</h2>
        <div className="cards">
          <div className="card">
            <h3>Gestión de residentes</h3>
            <p>
              Crea, edita y elimina residentes asociados a cada apartamento,
              con sus datos de contacto.
            </p>
          </div>
          <div className="card">
            <h3>Registro de visitas</h3>
            <p>
              Controla quién entra al conjunto, a qué apartamento visita y a
              qué hora sale.
            </p>
          </div>
          <div className="card">
            <h3>Consultas e informes</h3>
            <p>
              Obtén listados de residentes y de visitantes en un periodo de
              tiempo determinado.
            </p>
          </div>
        </div>
      </section>

      {/* CONTACTO / PROYECTO */}
      <section id="contacto" className="section contacto-section">
        <h2>Proyecto académico</h2>
        <p>
          ResiControl es un proyecto desarrollado para la asignatura de
          Introducción a la Ingeniería, como sistema de información web para
          la administración de conjuntos residenciales.
        </p>
        <p className="contact-note">
          En siguientes versiones se implementarán todos los módulos completos
          (apartamentos, residentes y visitas) usando la misma arquitectura.
        </p>
      </section>
    </main>
  );

  return (
    <div className="app-container">
      {/* Fondo animado */}
      <div className="background-orbit" />

      {/* HEADER */}
      <header className="app-header">
        <div
          className="brand"
          onClick={() => {
            setShowLoginOnly(false); // volver a la landing
            scrollToSection("top");
          }}
        >
          <img
            src="/resicontrol-logo.png"
            alt="Logo ResiControl"
            className="brand-logo"
          />
          <span className="brand-text">ResiControl</span>
        </div>

        <nav className="nav-links">
          <button
            onClick={() => {
              setShowLoginOnly(false);
              scrollToSection("que-es");
            }}
          >
            ¿Qué es?
          </button>
          <button
            onClick={() => {
              setShowLoginOnly(false);
              scrollToSection("funciones");
            }}
          >
            Funciones
          </button>
          <button
            onClick={() => {
              setShowLoginOnly(true); // mostrar página del demo (Demo.jsx)
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            Demo
          </button>
          <button
            onClick={() => {
              setShowLoginOnly(false);
              scrollToSection("contacto");
            }}
          >
            Contacto
          </button>

          {user && (
            <button onClick={handleLogout}>
              Cerrar sesión
            </button>
          )}
        </nav>
      </header>

      {/* MAIN: o landing o demo */}
      {showLoginOnly ? (
        <Demo
          user={user}
          checkingSession={checkingSession}
          onLogin={setUser}
        />
      ) : (
        renderLandingView()
      )}

      {/* FOOTER */}
      <footer className="app-footer">
        <p>
          © {new Date().getFullYear()} ResiControl · Sistema de información para
          conjuntos residenciales
        </p>
      </footer>
    </div>
  );
}

export default App;
