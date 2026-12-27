"use client";

import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import dayjs from "dayjs";
import { useQuery } from "@tanstack/react-query";
import { FiCalendar, FiRefreshCw } from "react-icons/fi";

export type OwnerOption = {
  id: number;
  name: string;
};

export type InventarioRecord = {
  id: number;
  fecha: string;
  id_propietario: number;
  vacas: number;
  novillas: number;
  mautas: number;
  mautes: number;
  becerros: number;
  becerras: number;
  toro?: number;
  toros?: number;
  total?: number;
  owner?: OwnerOption | null;
};

type InventariosResponse = {
  items: InventarioRecord[];
  owners: OwnerOption[];
};

const getToros = (row: InventarioRecord) => Number(row.toros ?? row.toro) || 0;

export default function InventarioFechaView() {
  const [filtroPropietario, setFiltroPropietario] = useState<string>("");
  const [filtroFecha, setFiltroFecha] = useState<string>("");

  const { data, isLoading, isFetching, refetch } =
    useQuery<InventariosResponse>({
      queryKey: ["inventarios-view", filtroPropietario, filtroFecha],
      refetchOnWindowFocus: true,
      queryFn: async () => {
        const params: Record<string, string> = {};
        if (filtroPropietario) params.id_propietario = filtroPropietario;
        if (filtroFecha) params.fecha = filtroFecha;
        const res = await axios.get<InventariosResponse>("/api/inventarios", {
          params,
        });
        return res.data;
      },
    });

  const items = useMemo(() => data?.items ?? [], [data?.items]);
  const owners = useMemo(() => data?.owners ?? [], [data?.owners]);

  // Fecha activa: la elegida en el filtro o la más reciente presente en los cortes
  const fechaActiva = useMemo(() => {
    if (filtroFecha) return filtroFecha;
    if (items.length === 0) return "";
    const fechasOrdenadas = [...items]
      .map((r) => String(r.fecha).slice(0, 10))
      .sort((a, b) => b.localeCompare(a));
    return fechasOrdenadas[0] ?? "";
  }, [filtroFecha, items]);

  // Si el usuario no filtró fecha, mostramos el corte de la fecha más reciente
  const cortesDelDia = useMemo(() => {
    if (!fechaActiva) return [];
    return items.filter((r) => String(r.fecha).slice(0, 10) === fechaActiva);
  }, [items, fechaActiva]);

  // Si el backend ya devuelve fechas disponibles en otro lado no rompe; si no, las sacamos de items
  useEffect(() => {
    if (!filtroFecha && fechaActiva) {
      // Mantenemos filtroFecha vacío para no forzar query extra, pero fechaActiva ya muestra el corte
    }
  }, [filtroFecha, fechaActiva]);

  const resumen = useMemo(() => {
    const base = {
      cabezas: 0,
      cortes: cortesDelDia.length,
      vacas: 0,
      novillas: 0,
      mautas: 0,
      mautes: 0,
      becerros: 0,
      becerras: 0,
      toros: 0,
    };

    for (const r of cortesDelDia) {
      const torosRow = getToros(r);
      const totalRow =
        Number(r.total) ||
        (Number(r.vacas) || 0) +
          (Number(r.novillas) || 0) +
          (Number(r.mautas) || 0) +
          (Number(r.mautes) || 0) +
          (Number(r.becerros) || 0) +
          (Number(r.becerras) || 0) +
          torosRow;

      base.cabezas += totalRow;
      base.vacas += Number(r.vacas) || 0;
      base.novillas += Number(r.novillas) || 0;
      base.mautas += Number(r.mautas) || 0;
      base.mautes += Number(r.mautes) || 0;
      base.becerros += Number(r.becerros) || 0;
      base.becerras += Number(r.becerras) || 0;
      base.toros += torosRow;
    }

    return base;
  }, [cortesDelDia]);

  const tarjetasResumen = [
    { label: "Total cabezas", value: resumen.cabezas },
    { label: "Vacas", value: resumen.vacas },
    { label: "Novillas", value: resumen.novillas },
    { label: "Mautas", value: resumen.mautas },
    { label: "Mautes", value: resumen.mautes },
    { label: "Becerros", value: resumen.becerros },
    { label: "Becerras", value: resumen.becerras },
    { label: "Toros", value: resumen.toros },
  ];

  const fechaFormateada = fechaActiva
    ? dayjs(fechaActiva).format("DD/MM/YYYY")
    : "Sin fecha";

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-4 sm:p-6">
      <div className="max-w-7xl mx-auto space-y-5">
        {/* Cabecera y filtros */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
              Consulta de Inventario por Fecha
            </h1>
            <p className="text-xs text-zinc-400">
              Vista consolidada por propietario ·{" "}
              {isFetching && !isLoading ? "sincronizando..." : "al día"}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              id="vista-fecha"
              name="vista-fecha"
              type="date"
              value={filtroFecha}
              onChange={(e) => setFiltroFecha(e.target.value)}
              className="rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 focus:border-zinc-500 focus:outline-none"
              title="Seleccionar fecha de inventario"
            />

            <select
              id="vista-propietario"
              name="vista-propietario"
              value={filtroPropietario}
              onChange={(e) => setFiltroPropietario(e.target.value)}
              className="rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 focus:border-zinc-500 focus:outline-none"
            >
              <option value="">Todos los propietarios</option>
              {owners.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
            </select>

            {(filtroFecha || filtroPropietario) && (
              <button
                type="button"
                onClick={() => {
                  setFiltroFecha("");
                  setFiltroPropietario("");
                }}
                className="rounded-xl border border-zinc-800 px-3 py-2 text-xs text-zinc-300 hover:bg-zinc-900"
              >
                Limpiar
              </button>
            )}

            <button
              type="button"
              onClick={() => refetch()}
              className="rounded-xl border border-zinc-800 bg-zinc-900 p-2.5 text-zinc-300 hover:bg-zinc-800 transition"
              title="Refrescar"
            >
              <FiRefreshCw className={isFetching ? "animate-spin" : ""} />
            </button>
          </div>
        </div>

        {/* Encabezado de totales con la fecha y propietarios arriba */}
        <section className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-1.5 text-sm font-semibold text-zinc-100">
                <FiCalendar className="text-zinc-400" size={15} />
                <span>Totales del corte · {fechaActiva || "—"}</span>
                {fechaActiva && (
                  <span className="text-xs font-normal text-zinc-400">
                    ({fechaFormateada})
                  </span>
                )}
              </div>

              <span className="inline-flex items-center rounded-xl border border-zinc-800 bg-zinc-900/70 px-3 py-1.5 text-xs font-medium text-zinc-300 tabular-nums">
                {resumen.cortes}{" "}
                {resumen.cortes === 1 ? "propietario" : "propietarios"}
              </span>
            </div>

            <span className="text-xs text-zinc-400">
              Solo lectura · sin columna de fecha por fila
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {tarjetasResumen.map((card) => (
              <div
                key={card.label}
                className="rounded-xl border border-zinc-800 bg-zinc-900/70 px-3.5 py-2.5 min-w-0"
              >
                <span className="block truncate text-xs text-zinc-400">
                  {card.label}
                </span>
                <p className="mt-0.5 text-xl font-bold tabular-nums">
                  {card.value}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Tabla por propietario (sin columna Fecha) */}
        <div className="overflow-x-auto rounded-2xl border border-zinc-800 bg-zinc-900/60">
          <table className="w-full text-sm text-left">
            <thead className="border-b border-zinc-800 bg-zinc-950/70 text-[11px] uppercase tracking-wider text-zinc-400">
              <tr>
                <th className="px-4 py-3">Propietario</th>
                <th className="px-3 py-3 text-right">Vacas</th>
                <th className="px-3 py-3 text-right">Novillas</th>
                <th className="px-3 py-3 text-right">Mautas</th>
                <th className="px-3 py-3 text-right">Mautes</th>
                <th className="px-3 py-3 text-right">Becerros</th>
                <th className="px-3 py-3 text-right">Becerras</th>
                <th className="px-3 py-3 text-right">Toros</th>
                <th className="px-4 py-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/70">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={9}
                    className="px-4 py-8 text-center text-zinc-400"
                  >
                    Cargando inventario...
                  </td>
                </tr>
              ) : cortesDelDia.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="px-4 py-8 text-center text-zinc-400"
                  >
                    No hay registros de inventario para la fecha seleccionada.
                  </td>
                </tr>
              ) : (
                cortesDelDia.map((row) => {
                  const torosRow = getToros(row);
                  const totalRow =
                    Number(row.total) ||
                    (Number(row.vacas) || 0) +
                      (Number(row.novillas) || 0) +
                      (Number(row.mautas) || 0) +
                      (Number(row.mautes) || 0) +
                      (Number(row.becerros) || 0) +
                      (Number(row.becerras) || 0) +
                      torosRow;

                  return (
                    <tr
                      key={row.id}
                      className="hover:bg-zinc-800/40 transition-colors"
                    >
                      <td className="px-4 py-2.5 whitespace-nowrap font-medium text-zinc-100">
                        {row.owner?.name ?? `#${row.id_propietario}`}
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums">
                        {row.vacas ?? 0}
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums">
                        {row.novillas ?? 0}
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums">
                        {row.mautas ?? 0}
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums">
                        {row.mautes ?? 0}
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums">
                        {row.becerros ?? 0}
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums">
                        {row.becerras ?? 0}
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums">
                        {torosRow}
                      </td>
                      <td className="px-4 py-2.5 text-right font-bold tabular-nums text-zinc-100">
                        {totalRow}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
            {cortesDelDia.length > 0 && (
              <tfoot className="border-t border-zinc-700 bg-zinc-950/90 font-semibold text-zinc-100">
                <tr>
                  <td className="px-4 py-3">TOTAL</td>
                  <td className="px-3 py-3 text-right tabular-nums">
                    {resumen.vacas}
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums">
                    {resumen.novillas}
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums">
                    {resumen.mautas}
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums">
                    {resumen.mautes}
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums">
                    {resumen.becerros}
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums">
                    {resumen.becerras}
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums">
                    {resumen.toros}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {resumen.cabezas}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  );
}
