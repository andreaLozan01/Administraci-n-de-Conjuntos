// src/components/TorresCrud.jsx
import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";

function TorresCrud({ user }) {
  const [torres, setTorres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [editId, setEditId] = useState(null);

  // campos del formulario
  const [nombre, setNombre] = useState("");
  const [codigo, setCodigo] = useState("");
  const [numeroPisos, setNumeroPisos] = useState("");

  // cargar torres del usuario
  useEffect(() => {
    if (!user) return;
    const fetchTorres = async () => {
      setLoading(true);
      setError("");
      const { data, error } = await supabase
        .from("torres")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: true });

      if (error) {
        console.error(error);
        setError("No se pudieron cargar las torres.");
      } else {
        setTorres(data || []);
      }
      setLoading(false);
    };

    fetchTorres();
  }, [user]);

  const resetForm = () => {
    setEditId(null);
    setNombre("");
    setCodigo("");
    setNumeroPisos("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return;

    if (!nombre.trim()) {
      setError("El nombre de la torre es obligatorio.");
      return;
    }

    setError("");
    setSaving(true);

    try {
      if (editId) {
        // UPDATE
        const { error } = await supabase
          .from("torres")
          .update({
            nombre: nombre.trim(),
            codigo: codigo.trim() || null,
            numero_pisos: numeroPisos ? Number(numeroPisos) : null,
          })
          .eq("id", editId)
          .eq("user_id", user.id);

        if (error) throw error;

        setTorres((prev) =>
          prev.map((t) =>
            t.id === editId
              ? {
                  ...t,
                  nombre: nombre.trim(),
                  codigo: codigo.trim() || null,
                  numero_pisos: numeroPisos ? Number(numeroPisos) : null,
                }
              : t
          )
        );
      } else {
        // INSERT
        const { data, error } = await supabase
          .from("torres")
          .insert([
            {
              user_id: user.id,
              nombre: nombre.trim(),
              codigo: codigo.trim() || null,
              numero_pisos: numeroPisos ? Number(numeroPisos) : null,
            },
          ])
          .select()
          .single();

        if (error) throw error;
        setTorres((prev) => [...prev, data]);
      }

      resetForm();
    } catch (err) {
      console.error(err);
      setError("Hubo un error guardando la torre.");
    }

    setSaving(false);
  };

  const handleEdit = (torre) => {
    setEditId(torre.id);
    setNombre(torre.nombre || "");
    setCodigo(torre.codigo || "");
    setNumeroPisos(torre.numero_pisos ?? "");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("¿Eliminar esta torre?")) return;
    setError("");

    const { error } = await supabase
      .from("torres")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) {
      console.error(error);
      setError("No se pudo eliminar la torre.");
    } else {
      setTorres((prev) => prev.filter((t) => t.id !== id));
    }
  };

  return (
    <div className="torres-crud">
      <h3 className="torres-title">Gestión de torres del conjunto</h3>

      <p className="torres-text">
        Registra aquí las torres que conforman el conjunto residencial. Cada
        usuario verá únicamente las torres asociadas a su cuenta.
      </p>

      {/* Formulario */}
      <form className="torres-form" onSubmit={handleSubmit}>
        <div className="torres-form-row">
          <div className="torres-field">
            <label>Nombre de la torre *</label>
            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej: Torre 1, Bloque A"
              required
            />
          </div>

          <div className="torres-field">
            <label>Código</label>
            <input
              type="text"
              value={codigo}
              onChange={(e) => setCodigo(e.target.value)}
              placeholder="Ej: T1, A, B2"
            />
          </div>

          <div className="torres-field small">
            <label>Número de pisos</label>
            <input
              type="number"
              min="1"
              value={numeroPisos}
              onChange={(e) => setNumeroPisos(e.target.value)}
              placeholder="Ej: 5"
            />
          </div>
        </div>

        <div className="torres-form-actions">
          <button type="submit" disabled={saving}>
            {saving
              ? "Guardando..."
              : editId
              ? "Actualizar torre"
              : "Agregar torre"}
          </button>
          {editId && (
            <button
              type="button"
              className="torres-btn-secondary"
              onClick={resetForm}
            >
              Cancelar edición
            </button>
          )}
        </div>

        {error && <p className="torres-error">{error}</p>}
      </form>

      {/* Lista */}
      <div className="torres-list-card">
        <h4>Torres registradas</h4>
        {loading ? (
          <p>Cargando...</p>
        ) : torres.length === 0 ? (
          <p className="torres-empty">Aún no hay torres registradas.</p>
        ) : (
          <table className="torres-table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Código</th>
                <th>Pisos</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {torres.map((torre) => (
                <tr key={torre.id}>
                  <td>{torre.nombre}</td>
                  <td>{torre.codigo || "—"}</td>
                  <td>{torre.numero_pisos ?? "—"}</td>
                  <td className="torres-actions">
                    <button
                      type="button"
                      onClick={() => handleEdit(torre)}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      className="danger"
                      onClick={() => handleDelete(torre.id)}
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

export default TorresCrud;
