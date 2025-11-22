// src/components/ApartamentosCrud.jsx
import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";

function ApartamentosCrud({ user }) {
  const [torres, setTorres] = useState([]);
  const [apartamentos, setApartamentos] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [editId, setEditId] = useState(null);

  // campos del formulario
  const [torreId, setTorreId] = useState("");
  const [numero, setNumero] = useState("");
  const [piso, setPiso] = useState("");
  const [estado, setEstado] = useState("ocupado");

  // === Cargar torres y apartamentos del usuario ===
  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      setLoading(true);
      setError("");

      // 1. torres del usuario
      const { data: torresData, error: torresError } = await supabase
        .from("torres")
        .select("*")
        .eq("user_id", user.id)
        .order("nombre", { ascending: true });

      if (torresError) {
        console.error(torresError);
        setError("No se pudieron cargar las torres.");
        setLoading(false);
        return;
      }

      setTorres(torresData || []);

      // 2. apartamentos del usuario
      const { data: aptData, error: aptError } = await supabase
        .from("apartamentos")
        .select("*")
        .eq("user_id", user.id)
        .order("torre_id", { ascending: true })
        .order("piso", { ascending: true })
        .order("numero", { ascending: true });

      if (aptError) {
        console.error(aptError);
        setError("No se pudieron cargar los apartamentos.");
      } else {
        setApartamentos(aptData || []);
      }

      setLoading(false);
    };

    fetchData();
  }, [user]);

  const resetForm = () => {
    setEditId(null);
    setTorreId("");
    setNumero("");
    setPiso("");
    setEstado("ocupado");
    setError("");
  };

  // torre seleccionada y número máximo de pisos
  const selectedTorre = torres.find((t) => String(t.id) === String(torreId));
  const maxPisos = selectedTorre?.numero_pisos ?? null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return;

    if (!torreId) {
      setError("Debes seleccionar una torre.");
      return;
    }
    if (!numero.trim()) {
      setError("El número de apartamento es obligatorio.");
      return;
    }

    let pisoNum = null;
    if (piso !== "") {
      pisoNum = Number(piso);
      if (Number.isNaN(pisoNum)) {
        setError("El piso debe ser un número válido.");
        return;
      }
      if (maxPisos && (pisoNum < 1 || pisoNum > maxPisos)) {
        setError(
          `El piso debe estar entre 1 y ${maxPisos} para la torre "${selectedTorre.nombre}".`
        );
        return;
      }
    }

    setSaving(true);
    setError("");

    try {
      if (editId) {
        // UPDATE
        const { error: updateError } = await supabase
          .from("apartamentos")
          .update({
            torre_id: torreId,
            numero: numero.trim(),
            piso: pisoNum,
            estado: estado || "ocupado",
          })
          .eq("id", editId)
          .eq("user_id", user.id);

        if (updateError) throw updateError;

        setApartamentos((prev) =>
          prev.map((a) =>
            a.id === editId
              ? {
                  ...a,
                  torre_id: torreId,
                  numero: numero.trim(),
                  piso: pisoNum,
                  estado: estado || "ocupado",
                }
              : a
          )
        );
      } else {
        // INSERT
        const { data, error: insertError } = await supabase
          .from("apartamentos")
          .insert([
            {
              user_id: user.id,
              torre_id: torreId,
              numero: numero.trim(),
              piso: pisoNum,
              estado: estado || "ocupado",
            },
          ])
          .select()
          .single();

        if (insertError) throw insertError;
        setApartamentos((prev) => [...prev, data]);
      }

      resetForm();
    } catch (err) {
      console.error(err);
      setError("Hubo un error guardando el apartamento.");
    }

    setSaving(false);
  };

  const handleEdit = (apt) => {
    setEditId(apt.id);
    setTorreId(apt.torre_id);
    setNumero(apt.numero || "");
    setPiso(apt.piso ?? "");
    setEstado(apt.estado || "ocupado");
    setError("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("¿Eliminar este apartamento?")) return;

    const { error: delError } = await supabase
      .from("apartamentos")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);

    if (delError) {
      console.error(delError);
      setError("No se pudo eliminar el apartamento.");
    } else {
      setApartamentos((prev) => prev.filter((a) => a.id !== id));
    }
  };

  const getTorreNombre = (id) =>
    torres.find((t) => String(t.id) === String(id))?.nombre || "—";

  return (
    <div className="apart-crud">
      <h3 className="apart-title">Gestión de apartamentos por torre</h3>
      <p className="apart-text">
        Registra los apartamentos asociados a cada torre del conjunto. El número
        de piso se valida según la cantidad de pisos definida en cada torre.
      </p>

      {/* FORMULARIO */}
      <form className="apart-form" onSubmit={handleSubmit}>
        <div className="apart-form-row">
          <div className="apart-field">
            <label>Torre *</label>
            <select
              value={torreId}
              onChange={(e) => setTorreId(e.target.value)}
            >
              <option value="">Selecciona una torre</option>
              {torres.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.nombre} {t.numero_pisos ? `(${t.numero_pisos} pisos)` : ""}
                </option>
              ))}
            </select>
          </div>

          <div className="apart-field">
            <label>Número de apartamento *</label>
            <input
              type="text"
              value={numero}
              onChange={(e) => setNumero(e.target.value)}
              placeholder="Ej: 302, 5B"
            />
          </div>

          <div className="apart-field small">
            <label>Piso {maxPisos ? `(1 - ${maxPisos})` : ""}</label>
            <input
              type="number"
              value={piso}
              onChange={(e) => setPiso(e.target.value)}
              min={maxPisos ? 1 : undefined}
              max={maxPisos || undefined}
              placeholder={maxPisos ? "Ej: 3" : "Ej: 3"}
            />
            {maxPisos && (
              <span className="apart-help">
                Pisos permitidos: 1 a {maxPisos}
              </span>
            )}
          </div>

          <div className="apart-field small">
            <label>Estado</label>
            <select
              value={estado}
              onChange={(e) => setEstado(e.target.value)}
            >
              <option value="ocupado">Ocupado</option>
              <option value="desocupado">Desocupado</option>
              <option value="reservado">Reservado</option>
            </select>
          </div>
        </div>

        <div className="apart-form-actions">
          <button type="submit" disabled={saving}>
            {saving
              ? "Guardando..."
              : editId
              ? "Actualizar apartamento"
              : "Agregar apartamento"}
          </button>

          {editId && (
            <button
              type="button"
              className="apart-btn-secondary"
              onClick={resetForm}
            >
              Cancelar edición
            </button>
          )}
        </div>

        {error && <p className="apart-error">{error}</p>}
      </form>

      {/* LISTA */}
      <div className="apart-list-card">
        <h4>Apartamentos registrados</h4>
        {loading ? (
          <p>Cargando...</p>
        ) : apartamentos.length === 0 ? (
          <p className="apart-empty">
            Aún no hay apartamentos registrados para las torres.
          </p>
        ) : (
          <table className="apart-table">
            <thead>
              <tr>
                <th>Torre</th>
                <th>Número</th>
                <th>Piso</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {apartamentos.map((apt) => (
                <tr key={apt.id}>
                  <td>{getTorreNombre(apt.torre_id)}</td>
                  <td>{apt.numero}</td>
                  <td>{apt.piso ?? "—"}</td>
                  <td className={`apart-status apart-status-${apt.estado}`}>
                    {apt.estado}
                  </td>
                  <td className="apart-actions">
                    <button type="button" onClick={() => handleEdit(apt)}>
                      Editar
                    </button>
                    <button
                      type="button"
                      className="danger"
                      onClick={() => handleDelete(apt.id)}
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default ApartamentosCrud;
