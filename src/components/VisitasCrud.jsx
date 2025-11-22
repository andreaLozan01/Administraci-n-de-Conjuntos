// src/components/VisitasCrud.jsx
import { useEffect, useMemo, useState } from "react";
import { supabase } from "../supabaseClient";

function VisitasCrud({ user }) {
  const [torres, setTorres] = useState([]);
  const [apartamentos, setApartamentos] = useState([]);
  const [residentes, setResidentes] = useState([]);
  const [visitas, setVisitas] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [editId, setEditId] = useState(null);

  // formulario
  const [apartamentoId, setApartamentoId] = useState("");
  const [residenteId, setResidenteId] = useState("");
  const [visitanteNombre, setVisitanteNombre] = useState("");
  const [visitanteTipoDoc, setVisitanteTipoDoc] = useState("CC");
  const [visitanteDoc, setVisitanteDoc] = useState("");
  const [placaVehiculo, setPlacaVehiculo] = useState("");
  const [observaciones, setObservaciones] = useState("");

  const [ingresoFecha, setIngresoFecha] = useState("");
  const [ingresoHora, setIngresoHora] = useState("");
  const [salidaFecha, setSalidaFecha] = useState("");
  const [salidaHora, setSalidaHora] = useState("");

  const [searchText, setSearchText] = useState("");

  // calendario
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const d = new Date();
    d.setDate(1);
    return d;
  });
  const [selectedDate, setSelectedDate] = useState(""); // YYYY-MM-DD

  // =======================
  //   CARGA INICIAL
  // =======================
  useEffect(() => {
    if (!user) return;

    const fetchAll = async () => {
      setLoading(true);
      setError("");

      // Torres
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

      // Apartamentos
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

      // Residentes
      const { data: resData, error: resError } = await supabase
        .from("residentes")
        .select("*")
        .eq("user_id", user.id)
        .order("nombre_completo", { ascending: true });

      if (resError) {
        console.error(resError);
        setError("No se pudieron cargar los residentes.");
        setLoading(false);
        return;
      }
      setResidentes(resData || []);

      // Visitas
      const { data: visData, error: visError } = await supabase
        .from("visitas")
        .select("*")
        .eq("user_id", user.id)
        .order("fecha_hora_ingreso", { ascending: false });

      if (visError) {
        console.error(visError);
        setError("No se pudieron cargar las visitas.");
      } else {
        setVisitas(visData || []);
      }

      setLoading(false);
    };

    fetchAll();
  }, [user]);

  // =======================
  //   HELPERS
  // =======================

  const resetForm = () => {
    setEditId(null);
    setApartamentoId("");
    setResidenteId("");
    setVisitanteNombre("");
    setVisitanteTipoDoc("CC");
    setVisitanteDoc("");
    setPlacaVehiculo("");
    setObservaciones("");
    setIngresoFecha("");
    setIngresoHora("");
    setSalidaFecha("");
    setSalidaHora("");
    setError("");
  };

  const getApartamento = (id) =>
    apartamentos.find((a) => String(a.id) === String(id));
  const getTorre = (id) =>
    torres.find((t) => String(t.id) === String(id));
  const getResidente = (id) =>
    residentes.find((r) => String(r.id) === String(id));

  const getUbicacionTexto = (apartamentoId) => {
    const apt = getApartamento(apartamentoId);
    if (!apt) return "—";
    const torre = getTorre(apt.torre_id);
    const torreNombre = torre ? torre.nombre : "Torre ?";
    const numero = apt.numero || "?";
    return `${torreNombre} · Apto ${numero}`;
  };

  const combineDateTime = (fecha, hora) => {
    if (!fecha && !hora) return null;
    if (!fecha) return null;
    const h = hora || "00:00";
    return new Date(`${fecha}T${h}:00`).toISOString();
  };

  const splitDateTime = (iso) => {
    if (!iso) return { fecha: "", hora: "" };
    const d = new Date(iso);
    const s = d.toISOString();
    return {
      fecha: s.slice(0, 10),
      hora: s.slice(11, 16),
    };
  };

  const residentesDelApartamento = useMemo(() => {
    if (!apartamentoId) return [];
    return residentes.filter(
      (r) => String(r.apartamento_id) === String(apartamentoId)
    );
  }, [residentes, apartamentoId]);

  // =======================
  //   CALENDARIO
  // =======================

  // mapa: "YYYY-MM-DD" -> cantidad visitas
  const visitasPorDia = useMemo(() => {
    const map = {};
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth(); // 0-11

    visitas.forEach((v) => {
      if (!v.fecha_hora_ingreso) return;
      const d = new Date(v.fecha_hora_ingreso);
      if (d.getFullYear() !== year || d.getMonth() !== month) return;
      const key = d.toISOString().slice(0, 10);
      map[key] = (map[key] || 0) + 1;
    });

    return map;
  }, [visitas, calendarMonth]);

  const calendarInfo = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();

    const first = new Date(year, month, 1);
    const firstDay = first.getDay(); // 0 domingo, 1 lunes...
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells = [];
    // dejamos que la semana empiece en lunes visualmente
    const offset = (firstDay + 6) % 7; // pasa domingo al final
    for (let i = 0; i < offset; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);

    return { year, month, cells };
  }, [calendarMonth]);

  const monthLabel = useMemo(() => {
    const m = calendarMonth.toLocaleString("es-ES", { month: "long" });
    const y = calendarMonth.getFullYear();
    return `${m.charAt(0).toUpperCase() + m.slice(1)} ${y}`;
  }, [calendarMonth]);

  const handlePrevMonth = () => {
    const d = new Date(calendarMonth);
    d.setMonth(d.getMonth() - 1);
    setCalendarMonth(d);
    setSelectedDate("");
  };

  const handleNextMonth = () => {
    const d = new Date(calendarMonth);
    d.setMonth(d.getMonth() + 1);
    setCalendarMonth(d);
    setSelectedDate("");
  };

  const handleSelectDay = (day) => {
    if (!day) return;
    const year = calendarInfo.year;
    const month = calendarInfo.month;
    const mm = String(month + 1).padStart(2, "0");
    const dd = String(day).padStart(2, "0");
    const key = `${year}-${mm}-${dd}`;
    setSelectedDate((prev) => (prev === key ? "" : key)); // toggle
  };

  const labelFechaSeleccionada = useMemo(() => {
    if (!selectedDate) return "Mostrando todas las visitas";
    const d = new Date(selectedDate + "T00:00:00");
    return (
      "Visitas del " + d.toLocaleDateString("es-CO", { dateStyle: "long" })
    );
  }, [selectedDate]);

  // =======================
  //   GUARDAR / EDITAR
  // =======================
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return;

    if (!visitanteNombre.trim()) {
      setError("El nombre del visitante es obligatorio.");
      return;
    }
    if (!visitanteDoc.trim()) {
      setError("El documento del visitante es obligatorio.");
      return;
    }
    if (!apartamentoId) {
      setError("Debes seleccionar el apartamento que visita.");
      return;
    }

    const nowIso = new Date().toISOString();
    const ingresoIso =
      combineDateTime(ingresoFecha, ingresoHora) || nowIso;
    const salidaIso = combineDateTime(salidaFecha, salidaHora);

    setSaving(true);
    setError("");

    const payload = {
      user_id: user.id,
      visitante_nombre: visitanteNombre.trim(),
      visitante_tipo_documento: visitanteTipoDoc,
      visitante_documento: visitanteDoc.trim(),
      apartamento_id: apartamentoId,
      residente_id: residenteId || null,
      fecha_hora_ingreso: ingresoIso,
      fecha_hora_salida: salidaIso,
      placa_vehiculo: placaVehiculo.trim() || null,
      observaciones: observaciones.trim() || null,
    };

    try {
      if (editId) {
        const { error: updateError } = await supabase
          .from("visitas")
          .update(payload)
          .eq("id", editId)
          .eq("user_id", user.id);

        if (updateError) throw updateError;

        setVisitas((prev) =>
          prev.map((v) => (v.id === editId ? { ...v, ...payload } : v))
        );
      } else {
        const { data, error: insertError } = await supabase
          .from("visitas")
          .insert([payload])
          .select()
          .single();

        if (insertError) throw insertError;
        setVisitas((prev) => [data, ...prev]);
      }

      resetForm();
    } catch (err) {
      console.error(err);
      setError("Hubo un error guardando la visita.");
    }

    setSaving(false);
  };

  const handleEdit = (v) => {
    setEditId(v.id);
    setApartamentoId(v.apartamento_id);
    setResidenteId(v.residente_id || "");
    setVisitanteNombre(v.visitante_nombre || "");
    setVisitanteTipoDoc(v.visitante_tipo_documento || "CC");
    setVisitanteDoc(v.visitante_documento || "");
    setPlacaVehiculo(v.placa_vehiculo || "");
    setObservaciones(v.observaciones || "");

    const ing = splitDateTime(v.fecha_hora_ingreso);
    setIngresoFecha(ing.fecha);
    setIngresoHora(ing.hora);

    const sal = splitDateTime(v.fecha_hora_salida);
    setSalidaFecha(sal.fecha);
    setSalidaHora(sal.hora);

    setError("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("¿Eliminar este registro de visita?")) return;

    const { error: delError } = await supabase
      .from("visitas")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);

    if (delError) {
      console.error(delError);
      setError("No se pudo eliminar la visita.");
    } else {
      setVisitas((prev) => prev.filter((v) => v.id !== id));
    }
  };

  const handleMarcarSalida = async (v) => {
    const salidaIso = new Date().toISOString();

    const { error: updError } = await supabase
      .from("visitas")
      .update({ fecha_hora_salida: salidaIso })
      .eq("id", v.id)
      .eq("user_id", user.id);

    if (updError) {
      console.error(updError);
      setError("No se pudo marcar la salida.");
      return;
    }

    setVisitas((prev) =>
      prev.map((vis) =>
        vis.id === v.id ? { ...vis, fecha_hora_salida: salidaIso } : vis
      )
    );
  };

  // =======================
  //   FILTRO (BUSCADOR + DÍA)
  // =======================
  const filteredVisitas = useMemo(() => {
    const q = searchText.trim().toLowerCase();

    return visitas.filter((v) => {
      // filtro por texto
      if (q) {
        const nombre = (v.visitante_nombre || "").toLowerCase();
        const doc = (v.visitante_documento || "").toLowerCase();
        if (!nombre.includes(q) && !doc.includes(q)) return false;
      }

      // filtro por día seleccionado
      if (selectedDate) {
        if (!v.fecha_hora_ingreso) return false;
        const key = new Date(v.fecha_hora_ingreso)
          .toISOString()
          .slice(0, 10);
        if (key !== selectedDate) return false;
      }

      return true;
    });
  }, [visitas, searchText, selectedDate]);

  return (
    <div className="visita-crud">
      <h3 className="visita-title">Registro de visitas</h3>
      <p className="visita-text">
        Registra los visitantes que ingresan al conjunto: identificación, nombre
        completo, fecha y hora de ingreso, apartamento que visitan y fecha y
        hora de salida.
      </p>

      {/* BUSCADOR */}
      <div className="visita-search-bar">
        <input
          type="text"
          placeholder="Buscar visita por nombre o documento..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
        />
        <span className="visita-search-hint">
          Ej: &quot;María&quot;, &quot;1090...&quot;
        </span>
      </div>

      {/* LAYOUT SUPERIOR: CALENDARIO + FORMULARIO */}
      <div className="visita-layout">
        {/* CALENDARIO */}
        <div className="visita-calendar-card">
          <div className="visita-calendar-header">
            <button
              type="button"
              className="visita-cal-btn"
              onClick={handlePrevMonth}
            >
              ◀
            </button>
            <span className="visita-calendar-title">{monthLabel}</span>
            <button
              type="button"
              className="visita-cal-btn"
              onClick={handleNextMonth}
            >
              ▶
            </button>
          </div>

          <div className="visita-calendar-weekdays">
            <span>Lun</span>
            <span>Mar</span>
            <span>Mié</span>
            <span>Jue</span>
            <span>Vie</span>
            <span>Sáb</span>
            <span>Dom</span>
          </div>

          <div className="visita-calendar-grid">
            {calendarInfo.cells.map((day, idx) => {
              if (!day) {
                return <div key={idx} className="visita-cal-cell empty" />;
              }

              const year = calendarInfo.year;
              const month = calendarInfo.month;
              const mm = String(month + 1).padStart(2, "0");
              const dd = String(day).padStart(2, "0");
              const key = `${year}-${mm}-${dd}`;
              const count = visitasPorDia[key] || 0;
              const isSelected = selectedDate === key;

              return (
                <button
                  key={idx}
                  type="button"
                  className={
                    "visita-cal-cell" +
                    (isSelected ? " selected" : "") +
                    (count > 0 ? " has-visits" : "")
                  }
                  onClick={() => handleSelectDay(day)}
                >
                  <span className="visita-cal-day">{day}</span>
                  {count > 0 && (
                    <span className="visita-cal-dot" title={`${count} visitas`} />
                  )}
                </button>
              );
            })}
          </div>

          <p className="visita-calendar-note">
            {labelFechaSeleccionada}
            {selectedDate && (
              <button
                type="button"
                className="visita-clear-day"
                onClick={() => setSelectedDate("")}
              >
                Quitar filtro
              </button>
            )}
          </p>
        </div>

        {/* FORMULARIO */}
        <div className="visita-form-card">
          <div className="visita-form-header">
            <span className="visita-pill">
              {editId ? "Editar visita" : "Nueva visita"}
            </span>
            <p>Completa los datos del visitante y el apartamento que visita.</p>
          </div>

          <form className="visita-form" onSubmit={handleSubmit}>
            <div className="visita-form-row">
              <div className="visita-field">
                <label>Apartamento que visita *</label>
                <select
                  value={apartamentoId}
                  onChange={(e) => {
                    setApartamentoId(e.target.value);
                    setResidenteId("");
                  }}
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

              <div className="visita-field">
                <label>Residente al que visita (opcional)</label>
                <select
                  value={residenteId}
                  onChange={(e) => setResidenteId(e.target.value)}
                  disabled={
                    !apartamentoId || residentesDelApartamento.length === 0
                  }
                >
                  <option value="">
                    {apartamentoId
                      ? residentesDelApartamento.length === 0
                        ? "No hay residentes para este apartamento"
                        : "Selecciona residente"
                      : "Primero selecciona un apartamento"}
                  </option>
                  {residentesDelApartamento.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.nombre_completo}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="visita-form-row">
              <div className="visita-field">
                <label>Nombre completo del visitante *</label>
                <input
                  type="text"
                  value={visitanteNombre}
                  onChange={(e) => setVisitanteNombre(e.target.value)}
                  placeholder="Ej: Carlos Gómez"
                />
              </div>

              <div className="visita-field small">
                <label>Tipo doc.</label>
                <select
                  value={visitanteTipoDoc}
                  onChange={(e) => setVisitanteTipoDoc(e.target.value)}
                >
                  <option value="CC">CC</option>
                  <option value="TI">TI</option>
                  <option value="CE">CE</option>
                  <option value="PAS">PAS</option>
                </select>
              </div>

              <div className="visita-field">
                <label>Número de documento *</label>
                <input
                  type="text"
                  value={visitanteDoc}
                  onChange={(e) => setVisitanteDoc(e.target.value)}
                  placeholder="Ej: 1090..."
                />
              </div>

              <div className="visita-field small">
                <label>Placa vehículo (opcional)</label>
                <input
                  type="text"
                  value={placaVehiculo}
                  onChange={(e) => setPlacaVehiculo(e.target.value)}
                  placeholder="Ej: ABC123"
                />
              </div>
            </div>

            <div className="visita-form-row visita-form-row-bottom">
              <div className="visita-field">
                <label>Fecha de ingreso</label>
                <input
                  type="date"
                  value={ingresoFecha}
                  onChange={(e) => setIngresoFecha(e.target.value)}
                />
              </div>

              <div className="visita-field">
                <label>Hora de ingreso</label>
                <input
                  type="time"
                  value={ingresoHora}
                  onChange={(e) => setIngresoHora(e.target.value)}
                />
              </div>

              <div className="visita-field">
                <label>Fecha de salida (opcional)</label>
                <input
                  type="date"
                  value={salidaFecha}
                  onChange={(e) => setSalidaFecha(e.target.value)}
                />
              </div>

              <div className="visita-field">
                <label>Hora de salida (opcional)</label>
                <input
                  type="time"
                  value={salidaHora}
                  onChange={(e) => setSalidaHora(e.target.value)}
                />
              </div>
            </div>

            <div className="visita-form-row visita-form-row-observ">
              <div className="visita-field">
                <label>Observaciones</label>
                <textarea
                  rows={2}
                  value={observaciones}
                  onChange={(e) => setObservaciones(e.target.value)}
                  placeholder="Ej: Dejó documento en portería, visita de servicio, etc."
                />
              </div>

              <div className="visita-form-actions">
                <button type="submit" disabled={saving}>
                  {saving
                    ? "Guardando..."
                    : editId
                    ? "Actualizar visita"
                    : "Registrar visita"}
                </button>

                {editId && (
                  <button
                    type="button"
                    className="visita-btn-secondary"
                    onClick={resetForm}
                  >
                    Cancelar edición
                  </button>
                )}
              </div>
            </div>

            {error && <p className="visita-error">{error}</p>}
          </form>
        </div>
      </div>

      {/* LISTA DE VISITAS */}
      <div className="visita-list-card">
        <h4>Visitas registradas</h4>
        {loading ? (
          <p>Cargando...</p>
        ) : filteredVisitas.length === 0 ? (
          <p className="visita-empty">
            No hay visitas que coincidan con la búsqueda.
          </p>
        ) : (
          <table className="visita-table">
            <thead>
              <tr>
                <th>Visitante</th>
                <th>Documento</th>
                <th>Apartamento</th>
                <th>Residente</th>
                <th>Ingreso</th>
                <th>Salida</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredVisitas.map((v) => (
                <tr
                  key={v.id}
                  className={!v.fecha_hora_salida ? "visita-row-open" : ""}
                >
                  <td>{v.visitante_nombre}</td>
                  <td>
                    {v.visitante_tipo_documento} {v.visitante_documento}
                  </td>
                  <td>{getUbicacionTexto(v.apartamento_id)}</td>
                  <td>
                    {v.residente_id
                      ? getResidente(v.residente_id)?.nombre_completo || "—"
                      : "—"}
                  </td>
                  <td>
                    {v.fecha_hora_ingreso
                      ? new Date(v.fecha_hora_ingreso).toLocaleString()
                      : "—"}
                  </td>
                  <td>
                    {v.fecha_hora_salida ? (
                      <span className="visita-chip visita-chip-ok">
                        {new Date(v.fecha_hora_salida).toLocaleString()}
                      </span>
                    ) : (
                      <span className="visita-chip visita-chip-open">
                        En el conjunto
                      </span>
                    )}
                  </td>
                  <td className="visita-actions">
                    <button type="button" onClick={() => handleEdit(v)}>
                      Editar
                    </button>
                    {!v.fecha_hora_salida && (
                      <button
                        type="button"
                        className="primary"
                        onClick={() => handleMarcarSalida(v)}
                      >
                        Marcar salida
                      </button>
                    )}
                    <button
                      type="button"
                      className="danger"
                      onClick={() => handleDelete(v.id)}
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

export default VisitasCrud;
