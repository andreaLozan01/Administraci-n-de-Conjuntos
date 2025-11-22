// src/components/ResidentesCrud.jsx
import { useEffect, useMemo, useState } from "react";
import { supabase } from "../supabaseClient";

function ResidentesCrud({ user }) {
  const [torres, setTorres] = useState([]);
  const [apartamentos, setApartamentos] = useState([]);
  const [residentes, setResidentes] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [editId, setEditId] = useState(null);

  // formulario
  const [apartamentoId, setApartamentoId] = useState("");
  const [nombreCompleto, setNombreCompleto] = useState("");
  const [tipoDocumento, setTipoDocumento] = useState("CC");
  const [documento, setDocumento] = useState("");
  const [celular, setCelular] = useState("");
  const [esPropietario, setEsPropietario] = useState(false);
  const [activo, setActivo] = useState(true);

  // búsqueda
  const [searchText, setSearchText] = useState("");

  // ========================
  //   Carga inicial de datos
  // ========================
  useEffect(() => {
    if (!user) return;

    const fetchAll = async () => {
      setLoading(true);
      setError("");

      // torres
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

      // apartamentos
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
        setLoading(false);
        return;
      }
      setApartamentos(aptData || []);

      // residentes
      const { data: resData, error: resError } = await supabase
        .from("residentes")
        .select("*")
        .eq("user_id", user.id)
        .order("nombre_completo", { ascending: true });

      if (resError) {
        console.error(resError);
        setError("No se pudieron cargar los residentes.");
      } else {
        setResidentes(resData || []);
      }

      setLoading(false);
    };

    fetchAll();
  }, [user]);

  const resetForm = () => {
    setEditId(null);
    setApartamentoId("");
    setNombreCompleto("");
    setTipoDocumento("CC");
    setDocumento("");
    setCelular("");
    setEsPropietario(false);
    setActivo(true);
    setError("");
  };

  // helpers para mostrar torre + apto
  const getApartamento = (id) =>
    apartamentos.find((a) => String(a.id) === String(id));

  const getTorre = (id) =>
    torres.find((t) => String(t.id) === String(id));

  const getUbicacionTexto = (apartamentoId) => {
    const apt = getApartamento(apartamentoId);
    if (!apt) return "—";
    const torre = getTorre(apt.torre_id);
    const torreNombre = torre ? torre.nombre : "Torre ?";
    const numero = apt.numero || "?";
    return `${torreNombre} · Apto ${numero}`;
  };

  // ========================
  //   Guardar (crear / editar)
  // ========================
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return;

    if (!apartamentoId) {
      setError("Debes seleccionar un apartamento.");
      return;
    }
    if (!nombreCompleto.trim()) {
      setError("El nombre completo es obligatorio.");
      return;
    }
    if (!documento.trim()) {
      setError("El número de documento es obligatorio.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const payload = {
        user_id: user.id,
        apartamento_id: apartamentoId,
        nombre_completo: nombreCompleto.trim(),
        tipo_documento: tipoDocumento,
        documento: documento.trim(),
        celular: celular.trim() || null,
        es_propietario: esPropietario,
        activo,
      };

      if (editId) {
        // UPDATE
        const { error: updateError } = await supabase
          .from("residentes")
          .update(payload)
          .eq("id", editId)
          .eq("user_id", user.id);

        if (updateError) throw updateError;

        setResidentes((prev) =>
          prev.map((r) => (r.id === editId ? { ...r, ...payload } : r))
        );
      } else {
        // INSERT
        const { data, error: insertError } = await supabase
          .from("residentes")
          .insert([payload])
          .select()
          .single();

        if (insertError) throw insertError;
        setResidentes((prev) => [...prev, data]);
      }

      resetForm();
    } catch (err) {
      console.error(err);
      setError("Hubo un error guardando el residente.");
    }

    setSaving(false);
  };

  const handleEdit = (res) => {
    setEditId(res.id);
    setApartamentoId(res.apartamento_id);
    setNombreCompleto(res.nombre_completo || "");
    setTipoDocumento(res.tipo_documento || "CC");
    setDocumento(res.documento || "");
    setCelular(res.celular || "");
    setEsPropietario(!!res.es_propietario);
    setActivo(res.activo ?? true);
    setError("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("¿Eliminar este residente?")) return;

    const { error: delError } = await supabase
      .from("residentes")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);

    if (delError) {
      console.error(delError);
      setError("No se pudo eliminar el residente.");
    } else {
      setResidentes((prev) => prev.filter((r) => r.id !== id));
    }
  };

  // ========================
  //   Búsqueda (por nombre / doc)
  // ========================
  const filteredResidentes = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return residentes;

    return residentes.filter((r) => {
      const nombre = (r.nombre_completo || "").toLowerCase();
      const doc = (r.documento || "").toLowerCase();
      return nombre.includes(q) || doc.includes(q);
    });
  }, [searchText, residentes]);

  return (
    <div className="resi-crud">
      <h3 className="resi-title">Gestión de residentes</h3>
      <p className="resi-text">
        Crea, modifica o elimina residentes, asociándolos a un apartamento
        (torre y número). Puedes buscarlos por nombre o número de identificación
        para que en portería se sepa a qué apartamento llamar.
      </p>

      {/* BUSCADOR */}
      <div className="resi-search-bar">
        <input
          type="text"
          placeholder="Buscar por nombre o documento..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
        />
        <span className="resi-search-hint">
          Ej: "Carlos", "1030123456"
        </span>
      </div>

      {/* FORMULARIO */}
      <form className="resi-form" onSubmit={handleSubmit}>
        <div className="resi-form-row">
          <div className="resi-field">
            <label>Apartamento *</label>
            <select
              value={apartamentoId}
              onChange={(e) => setApartamentoId(e.target.value)}
            >
              <option value="">Selecciona torre y apartamento</option>
              {torres.map((t) => (
                <optgroup key={t.id} label={t.nombre}>
                  {apartamentos
                    .filter((a) => a.torre_id === t.id)
                    .map((a) => (
                      <option key={a.id} value={a.id}>
                        Apto {a.numero}
                        {a.piso != null ? ` · Piso ${a.piso}` : ""}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          </div>

          <div className="resi-field">
            <label>Nombre completo *</label>
            <input
              type="text"
              value={nombreCompleto}
              onChange={(e) => setNombreCompleto(e.target.value)}
              placeholder="Ej: Juan Pérez"
            />
          </div>

          <div className="resi-field small">
            <label>Tipo doc.</label>
            <select
              value={tipoDocumento}
              onChange={(e) => setTipoDocumento(e.target.value)}
            >
              <option value="CC">CC</option>
              <option value="TI">TI</option>
              <option value="CE">CE</option>
              <option value="PAS">PAS</option>
            </select>
          </div>

          <div className="resi-field">
            <label>Número de documento *</label>
            <input
              type="text"
              value={documento}
              onChange={(e) => setDocumento(e.target.value)}
              placeholder="Ej: 1030123456"
            />
          </div>

          <div className="resi-field">
            <label>Celular</label>
            <input
              type="text"
              value={celular}
              onChange={(e) => setCelular(e.target.value)}
              placeholder="Ej: 3001234567"
            />
          </div>
        </div>

        <div className="resi-form-row resi-form-row-bottom">
          <div className="resi-switches">
            <label className="resi-switch">
              <input
                type="checkbox"
                checked={esPropietario}
                onChange={(e) => setEsPropietario(e.target.checked)}
              />
              <span>Es propietario</span>
            </label>

            <label className="resi-switch">
              <input
                type="checkbox"
                checked={activo}
                onChange={(e) => setActivo(e.target.checked)}
              />
              <span>Activo en el conjunto</span>
            </label>
          </div>

          <div className="resi-form-actions">
            <button type="submit" disabled={saving}>
              {saving
                ? "Guardando..."
                : editId
                ? "Actualizar residente"
                : "Agregar residente"}
            </button>

            {editId && (
              <button
                type="button"
                className="resi-btn-secondary"
                onClick={resetForm}
              >
                Cancelar edición
              </button>
            )}
          </div>
        </div>

        {error && <p className="resi-error">{error}</p>}
      </form>

      {/* LISTA */}
      <div className="resi-list-card">
        <h4>Residentes registrados</h4>
        {loading ? (
          <p>Cargando...</p>
        ) : filteredResidentes.length === 0 ? (
          <p className="resi-empty">
            No hay residentes que coincidan con la búsqueda.
          </p>
        ) : (
          <table className="resi-table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Documento</th>
                <th>Celular</th>
                <th>Apartamento</th>
                <th>Propietario</th>
                <th>Activo</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredResidentes.map((r) => (
                <tr key={r.id}>
                  <td>{r.nombre_completo}</td>
                  <td>
                    {r.tipo_documento} {r.documento}
                  </td>
                  <td>{r.celular || "—"}</td>
                  <td>{getUbicacionTexto(r.apartamento_id)}</td>
                  <td>
                    {r.es_propietario ? (
                      <span className="resi-chip resi-chip-owner">
                        Sí
                      </span>
                    ) : (
                      <span className="resi-chip">No</span>
                    )}
                  </td>
                  <td>
                    {r.activo ? (
                      <span className="resi-chip resi-chip-active">
                        Activo
                      </span>
                    ) : (
                      <span className="resi-chip resi-chip-inactive">
                        Inactivo
                      </span>
                    )}
                  </td>
                  <td className="resi-actions">
                    <button type="button" onClick={() => handleEdit(r)}>
                      Editar
                    </button>
                    <button
                      type="button"
                      className="danger"
                      onClick={() => handleDelete(r.id)}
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

export default ResidentesCrud;
