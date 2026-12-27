"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios, { AxiosError } from "axios";
import dayjs from "dayjs";
import toast from "react-hot-toast";
import { useForm } from "react-hook-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  FiAlertTriangle,
  FiEdit2,
  FiPlus,
  FiRefreshCw,
  FiTrash2,
  FiX,
} from "react-icons/fi";

// --- Tipos de datos ---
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
  toros: number;
  total?: number;
  owner?: OwnerOption | null;
};

type InventariosResponse = {
  items: InventarioRecord[];
  owners: OwnerOption[];
};

type FormValues = {
  id?: number;
  fecha: string;
  id_propietario: string;
  vacas: number;
  novillas: number;
  mautas: number;
  mautes: number;
  becerros: number;
  becerras: number;
  toros: number;
};

type CategoriaKey =
  | "vacas"
  | "novillas"
  | "mautas"
  | "mautes"
  | "becerros"
  | "becerras"
  | "toros";

const EMPTY_FORM: FormValues = {
  id: undefined,
  fecha: dayjs().format("YYYY-MM-DD"),
  id_propietario: "",
  vacas: 0,
  novillas: 0,
  mautas: 0,
  mautes: 0,
  becerros: 0,
  becerras: 0,
  toros: 0,
};

const CATEGORIAS: { key: CategoriaKey; label: string }[] = [
  { key: "vacas", label: "Vacas" },
  { key: "novillas", label: "Novillas" },
  { key: "mautas", label: "Mautas" },
  { key: "mautes", label: "Mautes" },
  { key: "becerros", label: "Becerros" },
  { key: "becerras", label: "Becerras" },
  { key: "toros", label: "toros" },
];

function getErrorMessage(err: unknown, fallback: string): string {
  const axiosErr = err as AxiosError<{ message?: string; error?: string }>;
  return (
    axiosErr?.response?.data?.message ||
    axiosErr?.response?.data?.error ||
    fallback
  );
}

function normalizeSavedRecord(raw: unknown): InventarioRecord | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  const candidate =
    (obj.item as InventarioRecord | undefined) ??
    (obj.data as InventarioRecord | undefined) ??
    (obj.inventario as InventarioRecord | undefined) ??
    (raw as InventarioRecord);
  if (candidate && typeof candidate.id === "number") {
    return candidate;
  }
  return null;
}

// --- Contenido principal ---
export default function InventariosContent() {
  const qc = useQueryClient();

  const [filtroPropietario, setFiltroPropietario] = useState<string>("");
  const [filtroFecha, setFiltroFecha] = useState<string>("");
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [editingRow, setEditingRow] = useState<InventarioRecord | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<boolean>(false);

  const { data, isLoading, isFetching, refetch } =
    useQuery<InventariosResponse>({
      queryKey: ["inventarios", filtroPropietario, filtroFecha],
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

  const { register, handleSubmit, reset, watch } = useForm<FormValues>({
    defaultValues: EMPTY_FORM,
  });

  const closeModal = useCallback(() => {
    setConfirmDelete(false);
    setModalOpen(false);
  }, []);

  useEffect(() => {
    if (!modalOpen) return;
    setConfirmDelete(false);

    if (editingRow) {
      reset({
        id: editingRow.id,
        fecha: String(editingRow.fecha).slice(0, 10),
        id_propietario: String(editingRow.id_propietario),
        vacas: editingRow.vacas ?? 0,
        novillas: editingRow.novillas ?? 0,
        mautas: editingRow.mautas ?? 0,
        mautes: editingRow.mautes ?? 0,
        becerros: editingRow.becerros ?? 0,
        becerras: editingRow.becerras ?? 0,
        toros: editingRow.toros ?? 0,
      });
    } else {
      reset({
        ...EMPTY_FORM,
        fecha: filtroFecha || dayjs().format("YYYY-MM-DD"),
      });
    }
  }, [modalOpen, editingRow, filtroFecha, reset]);

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen, closeModal]);

  // Total estimado en vivo
  const formValues = watch();
  const totalEstimado = CATEGORIAS.reduce(
    (acc, { key }) => acc + (Number(formValues[key]) || 0),
    0
  );

  const resumen = useMemo(() => {
    const base = {
      cabezas: 0,
      cortes: items.length,
      vacas: 0,
      novillas: 0,
      mautas: 0,
      mautes: 0,
      becerros: 0,
      becerras: 0,
      toros: 0,
    };

    for (const r of items) {
      base.cabezas += Number(r.total) || 0;
      base.vacas += Number(r.vacas) || 0;
      base.novillas += Number(r.novillas) || 0;
      base.mautas += Number(r.mautas) || 0;
      base.mautes += Number(r.mautes) || 0;
      base.becerros += Number(r.becerros) || 0;
      base.becerras += Number(r.becerras) || 0;
      base.toros += Number(r.toros ?? r.toros) || 0;
    }

    return base;
  }, [items]);

  const saveMutation = useMutation<
    InventarioRecord | null,
    unknown,
    FormValues
  >({
    mutationFn: async (values) => {
      const payload = {
        id: values.id ? Number(values.id) : undefined,
        fecha: values.fecha,
        id_propietario: Number(values.id_propietario),
        vacas: Number(values.vacas) || 0,
        novillas: Number(values.novillas) || 0,
        mautas: Number(values.mautas) || 0,
        mautes: Number(values.mautes) || 0,
        becerros: Number(values.becerros) || 0,
        becerras: Number(values.becerras) || 0,
        toros: Number(values.toros) || 0,
      };

      const res = await axios.post("/api/inventarios", payload);
      return normalizeSavedRecord(res.data);
    },
    onSuccess: async (saved) => {
      if (saved) {
        qc.setQueriesData<InventariosResponse>(
          { queryKey: ["inventarios"] },
          (old) => {
            if (!old?.items) return old;
            const exists = old.items.some((r) => r.id === saved.id);
            const nextItems = exists
              ? old.items.map((r) => (r.id === saved.id ? saved : r))
              : [saved, ...old.items];
            return { ...old, items: nextItems };
          }
        );
      }
      await qc.invalidateQueries({ queryKey: ["inventarios"] });
      await refetch();
      toast.success(editingRow ? "Corte actualizado" : "Corte creado");
      closeModal();
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "No se pudo guardar"));
    },
  });

  const deleteMutation = useMutation<number, unknown, number>({
    mutationFn: async (id) => {
      await axios.delete("/api/inventarios", { params: { id } });
      return id;
    },
    onSuccess: async (deletedId) => {
      qc.setQueriesData<InventariosResponse>(
        { queryKey: ["inventarios"] },
        (old) => {
          if (!old?.items) return old;
          return {
            ...old,
            items: old.items.filter((r) => r.id !== deletedId),
          };
        }
      );
      await qc.invalidateQueries({ queryKey: ["inventarios"] });
      await refetch();
      toast.success("Corte eliminado");
      closeModal();
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "No se pudo eliminar"));
    },
  });

  const openCreate = () => {
    setEditingRow(null);
    setModalOpen(true);
  };

  const openEdit = (row: InventarioRecord) => {
    setEditingRow(row);
    setModalOpen(true);
  };

  const isBusy = saveMutation.isPending || deleteMutation.isPending;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-4 sm:p-6">
      <div className="max-w-7xl mx-auto space-y-5">
        {/* Cabecera */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
              Inventarios de Ganado
            </h1>
            <p className="text-xs text-zinc-400">
              Cortes históricos por propietario ·{" "}
              {isFetching && !isLoading ? "sincronizando..." : "al día"}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              id="filtro-fecha"
              name="filtro-fecha"
              type="date"
              value={filtroFecha}
              onChange={(e) => setFiltroFecha(e.target.value)}
              className="rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 focus:border-zinc-500 focus:outline-none"
              title="Filtrar por fecha"
            />

            <select
              id="filtro-propietario"
              name="filtro-propietario"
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

            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-100 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-white transition"
            >
              <FiPlus /> Nuevo corte
            </button>
          </div>
        </div>

        {/* Tarjetas de resumen */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
            <span className="text-xs text-zinc-400">Total cabezas</span>
            <p className="mt-1 text-2xl font-bold tabular-nums">
              {resumen.cabezas}
            </p>
          </div>
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
            <span className="text-xs text-zinc-400">Registros</span>
            <p className="mt-1 text-2xl font-bold tabular-nums">
              {resumen.cortes}
            </p>
          </div>
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
            <span className="text-xs text-zinc-400">Vacas</span>
            <p className="mt-1 text-2xl font-bold tabular-nums">
              {resumen.vacas}
            </p>
          </div>
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
            <span className="text-xs text-zinc-400">Mautas</span>
            <p className="mt-1 text-2xl font-bold tabular-nums">
              {resumen.mautas}
            </p>
          </div>
        </div>

        {/* Tabla */}
        <div className="overflow-x-auto rounded-2xl border border-zinc-800 bg-zinc-900/60">
          <table className="w-full text-sm text-left">
            <thead className="border-b border-zinc-800 bg-zinc-950/70 text-[11px] uppercase tracking-wider text-zinc-400">
              <tr>
                <th className="px-3.5 py-3">Fecha</th>
                <th className="px-3.5 py-3">Propietario</th>
                <th className="px-3 py-3 text-right">Vacas</th>
                <th className="px-3 py-3 text-right">Novillas</th>
                <th className="px-3 py-3 text-right">Mautas</th>
                <th className="px-3 py-3 text-right">Mautes</th>
                <th className="px-3 py-3 text-right">Becerros</th>
                <th className="px-3 py-3 text-right">Becerras</th>
                <th className="px-3 py-3 text-right">Toros</th>
                <th className="px-3.5 py-3 text-right">Total</th>
                <th className="px-3.5 py-3 text-center">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/70">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={11}
                    className="px-4 py-8 text-center text-zinc-400"
                  >
                    Cargando inventarios...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td
                    colSpan={11}
                    className="px-4 py-8 text-center text-zinc-400"
                  >
                    No hay cortes para los filtros seleccionados.
                  </td>
                </tr>
              ) : (
                items.map((row) => (
                  <tr
                    key={row.id}
                    className="hover:bg-zinc-800/40 transition-colors"
                  >
                    <td className="px-3.5 py-2.5 whitespace-nowrap text-zinc-300">
                      {String(row.fecha).slice(0, 10)}
                    </td>
                    <td className="px-3.5 py-2.5 whitespace-nowrap font-medium text-zinc-100">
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
                      {row.toros ?? 0}
                    </td>
                    <td className="px-3.5 py-2.5 text-right font-bold tabular-nums text-zinc-100">
                      {row.total ?? 0}
                    </td>
                    <td className="px-3.5 py-2.5 text-center">
                      <button
                        type="button"
                        onClick={() => openEdit(row)}
                        className="inline-flex items-center gap-1 rounded-lg border border-zinc-700/80 bg-zinc-800/80 px-2.5 py-1 text-xs text-zinc-200 hover:bg-zinc-700 transition"
                      >
                        <FiEdit2 size={12} /> Gestionar
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal CRUD */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-3 sm:p-5"
          onClick={closeModal}
        >
          <div
            className="w-full max-w-2xl rounded-2xl border border-zinc-800 bg-zinc-900 text-zinc-100 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-950/70 px-5 py-4">
              <div>
                <h2 className="text-base font-semibold">
                  {editingRow
                    ? `Gestionar corte #${editingRow.id}`
                    : "Registrar nuevo corte"}
                </h2>
                <p className="text-xs text-zinc-400">
                  {editingRow?.owner?.name
                    ? `${editingRow.owner.name} · ${String(
                        editingRow.fecha
                      ).slice(0, 10)}`
                    : "Se reflejará al instante en la tabla"}
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-800 hover:text-white"
              >
                <FiX size={18} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit((values) => saveMutation.mutate(values))}
              className="p-5 space-y-5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="space-y-1 text-xs text-zinc-400">
                  <span>Fecha</span>
                  <input
                    id="form-fecha"
                    type="date"
                    {...register("fecha", { required: true })}
                    className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-zinc-400 focus:outline-none"
                  />
                </label>

                <label className="space-y-1 text-xs text-zinc-400">
                  <span>Propietario</span>
                  <select
                    id="form-propietario"
                    {...register("id_propietario", { required: true })}
                    className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-zinc-400 focus:outline-none"
                  >
                    <option value="">Selecciona...</option>
                    {owners.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.name}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="flex flex-col justify-end">
                  <div className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2">
                    <span className="text-xs text-zinc-400">
                      Total estimado
                    </span>
                    <span className="text-lg font-bold tabular-nums">
                      {totalEstimado}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {CATEGORIAS.map(({ key, label }) => (
                  <label
                    key={key}
                    className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-3 text-xs text-zinc-400 focus-within:border-zinc-500"
                  >
                    <span className="block mb-1 font-medium">{label}</span>
                    <input
                      id={`form-${key}`}
                      type="number"
                      min={0}
                      {...register(key, { valueAsNumber: true, min: 0 })}
                      className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-sm font-medium text-zinc-100 tabular-nums focus:border-zinc-500 focus:outline-none"
                    />
                  </label>
                ))}
              </div>

              {editingRow && confirmDelete && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-500/30 bg-rose-950/30 px-4 py-3 text-xs text-rose-200">
                  <div className="flex items-center gap-2">
                    <FiAlertTriangle
                      className="text-rose-400 shrink-0"
                      size={16}
                    />
                    <span>¿Confirmas eliminar el corte #{editingRow.id}?</span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="rounded-lg border border-zinc-700 px-2.5 py-1.5 text-zinc-300 hover:bg-zinc-800"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => deleteMutation.mutate(editingRow.id)}
                      className="rounded-lg bg-rose-600 px-3 py-1.5 font-medium text-white hover:bg-rose-500 disabled:opacity-50"
                    >
                      {deleteMutation.isPending
                        ? "Eliminando..."
                        : "Sí, eliminar"}
                    </button>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800 pt-3">
                <div>
                  {editingRow && !confirmDelete && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => setConfirmDelete(true)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/25 bg-rose-950/20 px-3 py-2 text-xs font-medium text-rose-300 hover:bg-rose-950/40"
                    >
                      <FiTrash2 size={14} /> Eliminar
                    </button>
                  )}
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="rounded-xl border border-zinc-700 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800"
                  >
                    Cerrar
                  </button>
                  <button
                    type="submit"
                    disabled={isBusy}
                    className="rounded-xl bg-zinc-100 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-white disabled:opacity-50"
                  >
                    {saveMutation.isPending
                      ? "Guardando..."
                      : editingRow
                      ? "Guardar cambios"
                      : "Crear corte"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
