import React, { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import Select from "react-select";

type Inputs = {
  alive: string;
  birthdate: string;
  clase_id: number;
  hierro: string;
  id: number;
  info: string;
  live: boolean;
  mother_id: number;
  mother: string;
  name: string;
  owner_id: number;
  tipopart: string;
  updated_at: string;
};

const AnimalEdit = (props: any): React.JSX.Element => {
  const {
    animalSeleccionada2,
    onSubmitE,
    handleOnChangeE,
    vacas,
    clases,
    owners,
    onClose,
  } = props;

  const [isLive, setIsLive] = useState(animalSeleccionada2.live);

  const {
    register: registerEditField,
    control,
    formState: { errors },
  } = useForm<Inputs>();

  const handleOnChange1 = () => {
    setIsLive(!isLive);
    handleOnChangeE("live", !isLive);
  };

  const darkSelectStyles = {
    control: (base: any, state: any) => ({
      ...base,
      backgroundColor: "#18181b",
      borderColor: state.isFocused ? "#71717a" : "#27272a",
      borderRadius: "0.75rem",
      minHeight: "38px",
      boxShadow: "none",
      "&:hover": { borderColor: "#52525b" },
    }),
    singleValue: (base: any) => ({
      ...base,
      color: "#f4f4f5",
      fontSize: "0.875rem",
    }),
    placeholder: (base: any) => ({
      ...base,
      color: "#71717a",
      fontSize: "0.875rem",
    }),
    input: (base: any) => ({ ...base, color: "#f4f4f5", fontSize: "0.875rem" }),
    menu: (base: any) => ({
      ...base,
      backgroundColor: "#18181b",
      border: "1px solid #27272a",
      borderRadius: "0.75rem",
    }),
    menuPortal: (base: any) => ({ ...base, zIndex: 1500 }),
    option: (base: any, state: any) => ({
      ...base,
      backgroundColor: state.isFocused ? "#27272a" : "transparent",
      color: "#f4f4f5",
      fontSize: "0.875rem",
      cursor: "pointer",
    }),
  };

  // ... dentro de AnimalEdit:
  return (
    <form
      name="edit"
      onSubmit={onSubmitE}
      className="w-full space-y-4 text-zinc-100"
    >
      <input
        type="hidden"
        defaultValue={animalSeleccionada2.animal_id}
        {...registerEditField("id")}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {/* Nombre */}
        <div>
          <label
            htmlFor="edit-name"
            className="block text-xs font-medium text-zinc-400 mb-1"
          >
            Nombre
          </label>
          <input
            id="edit-name"
            type="text"
            placeholder="Nombre del animal"
            defaultValue={animalSeleccionada2.name}
            {...registerEditField("name", { required: "Required" })}
            onChange={(e) => handleOnChangeE("name", e.target.value)}
            className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-500 focus:outline-none"
          />
          {errors.name && (
            <span className="mt-1 block text-xs text-rose-400">
              {errors.name.message}
            </span>
          )}
        </div>

        {/* Nacimiento */}
        <div>
          <label
            htmlFor="edit-birthdate"
            className="block text-xs font-medium text-zinc-400 mb-1"
          >
            Nacimiento
          </label>
          <input
            id="edit-birthdate"
            type="text"
            placeholder="YYYY/MM/DD HH:mm"
            defaultValue={animalSeleccionada2.birthdate}
            {...registerEditField("birthdate", { required: "Required" })}
            onChange={(e) => handleOnChangeE("birthdate", e.target.value)}
            className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-500 focus:outline-none tabular-nums"
          />
          {errors.birthdate && (
            <span className="mt-1 block text-xs text-rose-400">
              {errors.birthdate.message}
            </span>
          )}
        </div>

        {/* Clase Animal */}
        <div>
          <label
            htmlFor="edit-clase_id"
            className="block text-xs font-medium text-zinc-400 mb-1"
          >
            Clase animal
          </label>
          <Controller
            name="clase_id"
            control={control}
            rules={{ required: true }}
            render={({ field: { onChange, value, name } }) => {
              const currentSelection =
                clases.find((c: any) => c.value === value) ??
                clases.find(
                  (c: any) => c.value === animalSeleccionada2.clase_id
                ) ??
                null;

              return (
                <Select
                  inputId="edit-clase_id"
                  name={name}
                  options={clases}
                  value={currentSelection}
                  placeholder="Seleccione clase"
                  onChange={(val: any) => {
                    const nextVal = val?.value ?? 0;
                    onChange(nextVal);
                    handleOnChangeE("clase_id", nextVal);
                  }}
                  menuPortalTarget={
                    typeof document !== "undefined" ? document.body : null
                  }
                  styles={darkSelectStyles}
                />
              );
            }}
          />
          {errors.clase_id && (
            <span className="mt-1 block text-xs text-rose-400">
              {errors.clase_id.message || "Requerido"}
            </span>
          )}
        </div>

        {/* Dueño / Propietario */}
        <div>
          <label
            htmlFor="edit-owner_id"
            className="block text-xs font-medium text-zinc-400 mb-1"
          >
            Propietario
          </label>
          <Controller
            name="owner_id"
            control={control}
            rules={{ required: true }}
            render={({ field: { onChange, value, name } }) => {
              const currentSelection =
                owners.find((c: any) => c.value === value) ??
                owners.find(
                  (c: any) => c.value === animalSeleccionada2.owner_id
                ) ??
                null;

              return (
                <Select
                  inputId="edit-owner_id"
                  name={name}
                  options={owners}
                  value={currentSelection}
                  placeholder="Seleccione propietario"
                  onChange={(val: any) => {
                    const nextVal = val?.value ?? 0;
                    onChange(nextVal);
                    handleOnChangeE("owner_id", nextVal);
                  }}
                  menuPortalTarget={
                    typeof document !== "undefined" ? document.body : null
                  }
                  styles={darkSelectStyles}
                />
              );
            }}
          />
          {errors.owner_id && (
            <span className="mt-1 block text-xs text-rose-400">
              {errors.owner_id.message || "Requerido"}
            </span>
          )}
        </div>

        {/* Madre (ID) */}
        <div>
          <label
            htmlFor="edit-mother_id"
            className="block text-xs font-medium text-zinc-400 mb-1"
          >
            Madre (ID: {animalSeleccionada2.mother_id})
          </label>
          <Controller
            name="mother_id"
            control={control}
            rules={{ required: true }}
            render={({ field: { onChange, value, name } }) => {
              const currentSelection =
                vacas.find((c: any) => c.value === value) ??
                vacas.find(
                  (c: any) => c.value === animalSeleccionada2.mother_id
                ) ??
                null;

              return (
                <Select
                  inputId="edit-mother_id"
                  name={name}
                  options={vacas}
                  value={currentSelection}
                  placeholder="Seleccione vaca"
                  onChange={(val: { value: number } | null) => {
                    const nextVal = val?.value ?? 0;
                    onChange(nextVal);
                    handleOnChangeE("mother_id", nextVal);
                  }}
                  menuPortalTarget={
                    typeof document !== "undefined" ? document.body : null
                  }
                  styles={darkSelectStyles}
                />
              );
            }}
          />
          {errors.mother_id && (
            <span className="mt-1 block text-xs text-rose-400">
              {errors.mother_id.message || "Requerido"}
            </span>
          )}
        </div>

        {/* Nombre Madre */}
        <div>
          <label
            htmlFor="edit-mother"
            className="block text-xs font-medium text-zinc-400 mb-1"
          >
            Nombre madre
          </label>
          <input
            id="edit-mother"
            type="text"
            placeholder="Nombre de la madre"
            defaultValue={animalSeleccionada2.mother}
            {...registerEditField("mother", { required: "Required" })}
            onChange={(e) => handleOnChangeE("mother", e.target.value)}
            className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-500 focus:outline-none"
          />
          {errors.mother && (
            <span className="mt-1 block text-xs text-rose-400">
              {errors.mother.message}
            </span>
          )}
        </div>

        {/* Hierro */}
        <div>
          <label
            htmlFor="edit-hierro"
            className="block text-xs font-medium text-zinc-400 mb-1"
          >
            Hierro
          </label>
          <input
            id="edit-hierro"
            type="text"
            placeholder="Ej. Si / Marca"
            defaultValue={animalSeleccionada2.hierro}
            {...registerEditField("hierro", { required: "Required" })}
            onChange={(e) => handleOnChangeE("hierro", e.target.value)}
            className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-500 focus:outline-none"
          />
          {errors.hierro && (
            <span className="mt-1 block text-xs text-rose-400">
              {errors.hierro.message}
            </span>
          )}
        </div>

        {/* Tipo parto */}
        <div>
          <label
            htmlFor="edit-tipopart"
            className="block text-xs font-medium text-zinc-400 mb-1"
          >
            Tipo parto
          </label>
          <input
            id="edit-tipopart"
            type="text"
            placeholder="Ej. Normal"
            defaultValue={animalSeleccionada2.tipopart}
            {...registerEditField("tipopart", { required: "Required" })}
            onChange={(e) => handleOnChangeE("tipopart", e.target.value)}
            className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-500 focus:outline-none"
          />
          {errors.tipopart && (
            <span className="mt-1 block text-xs text-rose-400">
              {errors.tipopart.message}
            </span>
          )}
        </div>
      </div>

      {/* Estado: Vivo */}
      <label
        htmlFor="live"
        className="inline-flex items-center gap-2.5 rounded-xl border border-zinc-800 bg-zinc-900/70 px-3.5 py-2 text-sm text-zinc-200 cursor-pointer select-none hover:bg-zinc-900"
      >
        <input
          type="checkbox"
          id="live"
          checked={Boolean(isLive)}
          {...registerEditField("live")}
          onChange={() => handleOnChange1()}
          className="h-4 w-4 rounded border-zinc-700 bg-zinc-950 accent-zinc-100 cursor-pointer"
        />
        <span>Animal vivo</span>
      </label>

      {/* Info */}
      <div>
        <label
          htmlFor="edit-info"
          className="block text-xs font-medium text-zinc-400 mb-1"
        >
          Notas / Info
        </label>
        <textarea
          id="edit-info"
          rows={3}
          placeholder="Hierro, color, cachos, observaciones..."
          defaultValue={animalSeleccionada2.info}
          {...registerEditField("info", { required: "Required" })}
          onChange={(e) => handleOnChangeE("info", e.target.value)}
          className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-500 focus:outline-none resize-y"
        />
        {errors.info && (
          <span className="mt-1 block text-xs text-rose-400">
            {errors.info.message}
          </span>
        )}
      </div>

      {/* Acciones */}
      <div className="flex items-center justify-end gap-2.5 border-t border-zinc-800 pt-4">
        <button
          type="button"
          onClick={() => onClose()}
          className="rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-200 hover:bg-zinc-800 transition"
        >
          Cancelar
        </button>
        <button
          type="submit"
          className="rounded-xl bg-zinc-100 px-5 py-2 text-sm font-semibold text-zinc-950 hover:bg-white transition"
        >
          Guardar
        </button>
      </div>
    </form>
  );
};

export default AnimalEdit;
