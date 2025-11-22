import { useState } from "react";
import { supabase } from "../supabaseClient";
import "./login.css";

function Login({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Solo se usan en registro
  const [nombreEdificio, setNombreEdificio] = useState("");
  const [nombreResponsable, setNombreResponsable] = useState("");
  const [cedulaResponsable, setCedulaResponsable] = useState("");

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // 👉 Función que crea/actualiza perfil_usuario
  const syncPerfilUsuario = async (user) => {
    if (!user) return;
    const meta = user.user_metadata || {};

    const { error: perfilError } = await supabase
      .from("perfil_usuario")
      .upsert(
        {
          user_id: user.id,
          nombre_edificio: meta.nombre_edificio || null,
          nombre_responsable: meta.nombre_responsable || null,
          cedula_responsable: meta.cedula_responsable || null,
        },
        { onConflict: "user_id" }
      );

    if (perfilError) {
      console.error("Error sincronizando perfil_usuario:", perfilError);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    try {
      if (isRegister) {
        // =============== REGISTRO ===============
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              nombre_edificio: nombreEdificio,
              nombre_responsable: nombreResponsable,
              cedula_responsable: cedulaResponsable,
            },
          },
        });

        if (error) throw error;

        const user = data?.user;

        // Si tu proyecto NO exige confirmación por correo,
        // aquí ya habrá sesión y podríamos sincronizar perfil:
        if (user) {
          await syncPerfilUsuario(user);
          onLogin && onLogin(user);
        } else {
          // Caso típico: requiere confirmar correo
          setErrorMsg(
            "Cuenta creada. Revisa tu correo para confirmar y luego inicia sesión."
          );
        }
      } else {
        // =============== LOGIN ===============
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        const user = data?.user;
        if (user) {
          // ⚡ Aquí SÍ hay sesión, RLS permite el upsert
          await syncPerfilUsuario(user);
          onLogin && onLogin(user);
        } else {
          setErrorMsg("No se pudo obtener la sesión de usuario.");
        }
      }
    } catch (err) {
      console.error(err);
      setErrorMsg(err.message || "Ocurrió un error. Intenta de nuevo.");
    }

    setLoading(false);
  };

  return (
    <div className="login-wrapper">
      <div className="login-tabs">
        <button
          type="button"
          className={!isRegister ? "active" : ""}
          onClick={() => setIsRegister(false)}
        >
          Iniciar sesión
        </button>
        <button
          type="button"
          className={isRegister ? "active" : ""}
          onClick={() => setIsRegister(true)}
        >
          Registrarse
        </button>
      </div>

      <form className="login-form" onSubmit={handleSubmit}>
        {/* Email */}
        <div className="login-field">
          <label>Correo electrónico</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ejemplo@correo.com"
            required
          />
        </div>

        {/* Password */}
        <div className="login-field">
          <label>Contraseña</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="********"
            required
          />
        </div>

        {/* Campos extra solo en REGISTRO */}
        {isRegister && (
          <>
            <div className="login-field">
              <label>Nombre del edificio / conjunto</label>
              <input
                type="text"
                value={nombreEdificio}
                onChange={(e) => setNombreEdificio(e.target.value)}
                placeholder="Conjunto Los Álamos"
              />
            </div>

            <div className="login-field">
              <label>Nombre de la persona a cargo</label>
              <input
                type="text"
                value={nombreResponsable}
                onChange={(e) => setNombreResponsable(e.target.value)}
                placeholder="Nombre del administrador"
              />
            </div>

            <div className="login-field">
              <label>Cédula de la persona a cargo</label>
              <input
                type="text"
                value={cedulaResponsable}
                onChange={(e) => setCedulaResponsable(e.target.value)}
                placeholder="C.C. 1234567890"
              />
            </div>
          </>
        )}

        {errorMsg && <p className="login-error">{errorMsg}</p>}

        <button type="submit" className="login-submit" disabled={loading}>
          {loading
            ? "Procesando..."
            : isRegister
            ? "Crear cuenta"
            : "Iniciar sesión"}
        </button>
      </form>
    </div>
  );
}

export default Login;
