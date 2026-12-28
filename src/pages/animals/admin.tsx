"use client";
import React, { useEffect, useState } from "react";
import { Box, Button, Modal, Typography } from "@mui/material";
import Container from "@/components/Container";
import { Controller, useForm } from "react-hook-form";
import useUser from "@/hooks/useUser";
import {
  useQuery,
  QueryClient,
  QueryClientProvider,
  useMutation,
} from "@tanstack/react-query";
import axios from "axios";
import dayjs from "dayjs";
import Image from "next/image";
import { useOwners } from "@/hooks/useOwners";
import { useClases } from "@/hooks/useClases";
import { useVacas } from "@/hooks/useVacas";
import AnimalEdit from "@/components/Animals/AnimalEdit";
import toast, { Toaster } from "react-hot-toast";
import { useRouter } from "next/navigation";
import { IoMdClose } from "react-icons/io";
import Link from "next/link";
import { useOwnerAnimalsHisto } from "@/hooks/useOwnerAnimalsHisto"; //select owners
import Select, { StylesConfig } from "react-select";

const DATABASEURL = process.env.NEXT_PUBLIC_API_URL;

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      retry: true,
      staleTime: 10000,
    },
  },
});

type Inputs = {
  alive: string;
  birthdate: string;
  clase_id: number;
  hierro: string;
  id: number;
  info: string;
  live: boolean;
  mother: string;
  mother_id: number;
  name: string;
  owner_id: number;
  tipopart: string;
  updated_at: string;
};

const dateAnimal: Date = new Date();

const convertDate = (dateTo: string | number | Date) => {
  return dayjs(dateTo).format("DD-MM-YYYY");
};
const convertDate1 = (date: string | number | Date) => {
  return dayjs(date).format("YYYY/MM/DD hh:mm");
};

const customStyles: StylesConfig<{ label: string; value: number }, false> = {
  option: (base, state) => ({
    ...base,
    fontSize: 16,
    color: "blue",
    backgroundColor: state.isSelected ? "lightblue" : "white", // Change background color for selected options
    "&:hover": {
      backgroundColor: "lightgray",
    },
  }),
};

const style = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: 400,
  bgcolor: "background.paper",
  border: "2px solid #000",
  boxShadow: 24,
  borderRadius: 3,
  zIndex: 100,
  p: 4,
  pt: 2,
  px: 4,
  pb: 3,
  py: 4,
  "@media(max-height: 890px)": {
    top: "0",
    transform: "translate(-50%, 0%)",
  },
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

const DEFAULT_TIME = "12:00";

function toDateInputValue(value?: string | null): string {
  if (!value) return "";
  const datePart = value.trim().split(/[T\s]/)[0];
  return datePart.replaceAll("/", "-");
}

function toStoredBirthdate(
  dateInputValue: string,
  existingValue?: string | null
): string {
  if (!dateInputValue) return "";
  const normalizedDate = dateInputValue.replaceAll("/", "-");
  const existingTime = existingValue?.match(/(\d{2}:\d{2})/)?.[1];
  const timeToUse = existingTime || DEFAULT_TIME;
  return `${normalizedDate.replaceAll("-", "/")} ${timeToUse}`;
}

const Animals = (): React.JSX.Element => {
  const router = useRouter();

  const { isUser } = useUser();

  useEffect(() => {
    if (!isUser) {
      console.log("no hay Users ?? ", isUser);
      //router.push("/");
    }
  }, [isUser]);

  const { status, data, error, isLoading, refetch } = useQuery({
    queryKey: ["AnimalsAdmin"],
    queryFn: async () => {
      const data = await axios.get(`${DATABASEURL}animals`);
      return data.data;
    },
  });

  useEffect(() => {
    if (status === "success") {
      console.log("====================================");
      console.log("renders");
      console.log("Data", data);
      console.log("====================================");
      setDatafilter(data);
    }
  }, [data, status]);

  //console.log("DATA", data);
  const { duenos } = useOwnerAnimalsHisto();
  const [ownerId, setOwnerId] = useState(0);
  const [bitacoraSearch, setBitacoraSearch] = useState();
  const [datafilter, setDatafilter] = useState([]);
  const { owners } = useOwners();
  const { clases } = useClases();
  const { vacas } = useVacas();

  const [modalCreate, setModalCreate] = React.useState(false);
  const modalCreateOpen = () => setModalCreate(true);
  const modalCreateClose = () => setModalCreate(false);

  const [modalEdit, setModalEdit] = React.useState(false);
  const modalEditOpen = () => setModalEdit(true);
  const modalEditClose = () => setModalEdit(false);

  const [modalDelete, setModalDelete] = React.useState(false);
  const modalDeleteOpen = () => setModalDelete(true);
  const modalDeleteClose = () => setModalDelete(false);

  const handleOnChangeSearch = (ownerKey: any, value: any) => {
    console.log("valueOnChangeAdd", value);
    setBitacoraSearch(value);

    const newData = data.filter(
      (bitacora: any) => bitacora.owner_id === Number(value)
    );
    return setDatafilter(newData);
  };

  const handleSearchOnChange = (ownerKey: any, value: any) => {
    console.log("Value", value);
    console.log("OwnerKey", ownerKey);
    console.log("BitacoraSearch", bitacoraSearch);
    setBitacoraSearch(value);
    console.log("BitacoraSearchLuego", bitacoraSearch);
  };

  const searchs = () => {
    console.log("BitacoraSearchhhhhh", bitacoraSearch);

    const value = bitacoraSearch;
    console.log("ValueSearchvvvvv", value);
    if (!value || value === "") {
      return setDatafilter(data); //retorna a la data original
    }
    //filtrando la data al hacer un search
    const newData = data.filter(
      (bitacora: any) => bitacora.owner_id === Number(value)
    );
    return setDatafilter(newData);
  };

  const {
    control,
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<Inputs>();

  const [animalAdd, setAnimalAdd] = useState({
    alive: "Si",
    birthdate: convertDate1(dateAnimal),
    clase_id: 1,
    hierro: "Si",
    info: "Hierro ... y .. Color ..., Cachos. ...",
    live: true,
    mother: "",
    mother_id: 0,
    name: "",
    owner_id: 1,
    tipopart: "Normal",
  });

  const [animalSeleccionada, setAnimalSeleccionada] = useState({
    id: "",
    alive: "",
    birthdate: "",
    clase_id: "",
    hierro: "",
    info: "",
    mother_id: "",
    name: "",
    owner_id: "",
    tipopart: "",
    updated_at: "",
  });

  const handleOnChange = (animalKey: any, value: any) => {
    setAnimalAdd({ ...animalAdd, [animalKey]: value });
  };

  const onSubmit = async () => {
    console.log("ACREATE", animalAdd);
    const parsedata = {
      alive: animalAdd.alive,
      birthdate: animalAdd.birthdate,
      clase_id: Number(animalAdd.clase_id),
      hierro: animalAdd.hierro,
      info: animalAdd.info,
      live: animalAdd.live,
      mother: animalAdd.mother,
      mother_id: animalAdd.mother_id,
      name: animalAdd.name,
      owner_id: Number(animalAdd.owner_id),
      tipopart: animalAdd.tipopart,
    };

    try {
      await fetch("/api/animals/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsedata),
      });
      refetch();
      //notify();
      toast.success("Animal created successfully");

      setModalCreate(false);
    } catch (error) {
      toast.success("Animal not created successfully");
      console.log(error);
    }
  };

  const [animalE, setAnimalE] = useState({
    alive: "",
    birthdate: convertDate1(dateAnimal),
    clase_id: 1,
    hierro: "",
    id: "",
    info: "",
    live: "false",
    mother: "",
    mother_id: 0,
    name: "",
    owner_id: 1,
    tipopart: "",
    updated_at: "2022-01-03 11:07",
  });

  const seleccionarAnimalE = (elemento: any, caso: any) => {
    setAnimalSeleccionada(elemento);
    setAnimalE({
      ...animalE,
      id: elemento.id,
      birthdate: elemento.birthdate,
      clase_id: elemento.clase_id,
      hierro: elemento.hierro,
      info: elemento.info,
      live: elemento.live,
      mother: elemento.mother,
      mother_id: elemento.mother_id,
      name: elemento.name,
      owner_id: elemento.owner_id,
      tipopart: elemento.tipopart,
      updated_at: elemento.updated_at,
    });
    caso === "Edit" ? modalEditOpen() : setModalEdit(false);
  };

  const handleOnChangeE = (animalKey: any, value: any) => {
    console.log("BitacoraKeyE", animalKey);
    console.log("BitacoraKeyValueE", value);
    setAnimalE({ ...animalE, [animalKey]: value });
  };

  const OnSubmitE = async () => {
    console.log("DataanimalE", animalE);

    const parsedataE = {
      alive: animalE.alive,
      birthdate: animalE.birthdate,
      clase_id: Number(animalE.clase_id),
      hierro: animalE.hierro,
      id: Number(animalE.id),
      info: animalE.info,
      live: animalE.live,
      mother: animalE.mother,
      mother_id: animalE.mother_id,
      name: animalE.name,
      owner_id: Number(animalE.owner_id),
      tipopart: animalE.tipopart,
    };
    console.log("DataEdit a", parsedataE);
    updatePostMutation.mutate(parsedataE);
  };

  const updatePostMutation = useMutation({
    mutationFn: (parsedataE: any) => {
      return axios.put("/api/animals/update", parsedataE);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["animal"] });
      //router.push("/animal/admin");
    },
  });

  const seleccionarAnimalD = (elemento: any, caso: any) => {
    setAnimalSeleccionada(elemento);
    caso === "Delete" ? modalDeleteOpen() : setModalDelete(false);
  };

  const eliminar = async () => {
    try {
      const result = await fetch(
        "/api/animals/delete/" + animalSeleccionada.id
      );
      refetch();
      toast.custom((t) => (
        <div
          className={`bg-white px-6 py-4 shadow-md rounded-full ${
            t.visible ? "animate-enter" : "animate-leave"
          }`}
        >
          Deleted successfully 👋
        </div>
      ));

      setModalDelete(false);
    } catch (error) {
      toast.custom((t) => (
        <div
          className={`bg-white px-6 py-4 shadow-md rounded-full ${
            t.visible ? "animate-enter" : "animate-leave"
          }`}
        >
          Not Deleted successfully 👋
        </div>
      ));
      console.log(error);
    }
  };

  return (
    <Container>
      <div className="flex rounded items-center justify-between flex-wrap bg-gray-500">
        <div className="flex-grow text-left text-gray-100 px-3 py-1 m-2 ">
          {" Admin Animals Historial "}
        </div>
        <div className="flex-grow text-right px-3 py-1 m-2 text-gray-100">
          <Button color="success" variant="contained" onClick={modalCreateOpen}>
            Add
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-4 max-w-2xl mx-auto px-2">
        <div className="flex-1 min-w-0 bg-white border border-slate-400 rounded-lg p-0.5 shadow-sm">
          {" "}
          <Controller
            name="owner_id"
            control={control}
            rules={{ required: true }}
            render={({ field: { onChange, value, name, ref } }) => {
              return (
                <Select
                  defaultValue={{ label: "Seleccione Propietario", value: 0 }}
                  options={duenos}
                  name={name}
                  styles={customStyles}
                  placeholder="Select a owner"
                  onChange={(val?) => {
                    console.log("Valuee Selected", val);
                    onChange(val!.value);
                    setOwnerId(val!.value);
                    handleOnChangeSearch("owner_id", val!.value);
                    handleSearchOnChange("owner_id", val!.value);
                  }}
                  onBlur={() => searchs()}
                />
              );
            }}
          />
        </div>
        <button
          type="submit"
          onClick={() => searchs()}
          className="w-10 h-10 shrink-0 rounded-lg bg-slate-700 hover:bg-slate-600 active:bg-slate-800 flex items-center justify-center shadow-sm transition-colors cursor-pointer"
        >
          <svg
            className="text-gray-100 w-6 h-6 fill-current"
            viewBox="0 0 56.966 56.966"
            xmlns="http://www.w3.org/2000/svg"
            version="1.1"
            id="Capa_1"
            x="0px"
            y="0px"
            width="512px"
            height="512px"
          >
            <path d="M55.146,51.887L41.588,37.786c3.486-4.144,5.396-9.358,5.396-14.786c0-12.682-10.318-23-23-23s-23,10.318-23,23  s10.318,23,23,23c4.761,0,9.298-1.436,13.177-4.162l13.661,14.208c0.571,0.593,1.339,0.92,2.162,0.92  c0.779,0,1.518-0.297,2.079-0.837C56.255,54.982,56.293,53.08,55.146,51.887z M23.984,6c9.374,0,17,7.626,17,17s-7.626,17-17,17  s-17-7.626-17-17S14.61,6,23.984,6z" />
          </svg>
        </button>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-1 lg:grid-cols-2">
        {data && data?.length > 0 ? (
          datafilter?.map((animal: any, index: number) => {
            const nroEnConsulta = index + 1;
            return (
              <div
                className="flex rounded items-left bg-gray-100 mb-1 shadow"
                key={animal.id}
              >
                <div
                  style={{
                    position: "relative",
                    width: "100%",
                    height: "240px",
                  }}
                >
                  {" "}
                  <a
                    href={"/static/images/" + `${animal.id}` + ".jpg"}
                    target={"_blank"}
                    rel="noreferrer"
                  >
                    <Image
                      src={"/static/images/" + `${animal.id}` + ".jpg"}
                      fill
                      alt={`Animal ${animal.id}`}
                      style={{ objectFit: "cover" }}
                      sizes="(max-width: 150px) 100vw, 33vw"
                    />
                  </a>
                </div>

                <div className="w-4/5 inline-block text-gray-700 text-left text-base px-1 py-0 m-0">
                  <span>#{nroEnConsulta} -</span>
                  <a
                    className="bg-blue-200 rounded underline hover:underline hover:underline-offset-4"
                    href={`/animalss/animals/4?id=${encodeURIComponent(
                      animal.id
                    )}`}
                    target={"_blank"}
                    rel="noreferrer"
                  >
                    {" "}
                    ID:&nbsp; {animal.id},{" "}
                  </a>{" "}
                  {animal.clase.description}:&nbsp;
                  <b> {animal.name}</b>, &nbsp; Propietario=
                  {animal.owner.name}. &nbsp; <br />
                  Nacimiento=
                  {convertDate(animal.birthdate)}, Live:
                  {animal.live! ? (
                    <input
                      type="checkbox"
                      checked
                      placeholder="Live"
                      onChange={() => console.log("change")}
                      className="mx-3"
                    />
                  ) : (
                    <input
                      type="checkbox"
                      placeholder="Live"
                      className="mx-3"
                    />
                  )}{" "}
                  <br />
                  Tipo animal: <b>{animal.clase.description}</b> <br />
                  Madre: {animal.mother},{" "}
                  <a
                    className="bg-blue-200 rounded underline hover:underline hover:underline-offset-4"
                    href={`/animalss/animals/4?id=${encodeURIComponent(
                      animal.mother_id
                    )}`}
                    target={"_blank"}
                    rel="noreferrer"
                  >
                    {" "}
                    motherID:&nbsp; {animal.mother_id},{" "}
                  </a>{" "}
                  <br />
                  Info= {animal.info} &nbsp;
                  <br />
                </div>

                <div className="inline-block text-gray-700 text-right px-1 py-1 m-0">
                  <button
                    onClick={() => seleccionarAnimalE(animal, "Edit")}
                    className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-1 px-0 mr-1 rounded-full inline-flex items-center"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="feather feather-edit"
                    >
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                    </svg>
                  </button>
                </div>
                <div className="inline-block text-gray-700 text-right px-1 py-1 m-0">
                  <button
                    onClick={() => seleccionarAnimalD(animal, "Delete")}
                    className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-1 px-0 mr-1 rounded-full inline-flex items-center"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="feather feather-trash-2"
                    >
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                      <line x1="10" y1="11" x2="10" y2="17" />
                      <line x1="14" y1="11" x2="14" y2="17" />
                    </svg>
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <div className="fixed top-0 right-0 h-screen w-screen z-50 flex justify-center items-center">
            <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-gray-900" />
          </div>
        )}
      </div>

      <Modal
        open={modalCreate}
        onClose={modalCreateClose}
        disableScrollLock={false}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box
          sx={{
            ...style,
            width: "min(740px, 94vw)",
            maxHeight: "90vh",
            overflowY: "auto",
            bgcolor: "#09090b",
            color: "#f4f4f5",
            border: "1px solid #27272a",
            borderRadius: "16px",
            p: { xs: 2, sm: 3 },
          }}
        >
          {/* Encabezado */}
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3 mb-4">
            <div>
              <h2
                id="modal-modal-title"
                className="text-lg font-semibold text-zinc-100"
              >
                Agregar animal
              </h2>
              <p id="modal-modal-description" className="text-xs text-zinc-400">
                Registro de ficha y genealogía
              </p>
            </div>
            <button
              type="button"
              onClick={() => modalCreateClose()}
              className="rounded-lg border border-zinc-800 bg-zinc-900 p-2 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 transition"
              aria-label="Cerrar modal"
            >
              <IoMdClose size={18} />
            </button>
          </div>

          <form
            name="create"
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Nombre */}
              <div>
                <label
                  htmlFor="name"
                  className="block text-xs font-medium text-zinc-400 mb-1"
                >
                  Nombre
                </label>
                <input
                  id="name"
                  type="text"
                  placeholder="Nombre del animal"
                  defaultValue={animalAdd.name}
                  {...register("name", {
                    required: "Required",
                    minLength: 3,
                    maxLength: 41,
                  })}
                  onChange={(e) => handleOnChange("name", e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-500 focus:outline-none"
                />
                {errors.name && (
                  <span className="mt-1 block text-xs text-rose-400">
                    {errors.name.message}
                  </span>
                )}
              </div>

              {/* Nacimiento (Calendario) */}
              <div>
                <label
                  htmlFor="birthdate"
                  className="block text-xs font-medium text-zinc-400 mb-1"
                >
                  Nacimiento
                </label>
                <input
                  type="hidden"
                  {...register("birthdate", {
                    required: "Required",
                    minLength: 3,
                    maxLength: 41,
                  })}
                />
                <input
                  id="birthdate"
                  type="date"
                  value={toDateInputValue(
                    watch("birthdate") ?? animalAdd.birthdate
                  )}
                  onChange={(e) => {
                    const currentBirthdate =
                      watch("birthdate") ?? animalAdd.birthdate;
                    const nextStored = toStoredBirthdate(
                      e.target.value,
                      currentBirthdate
                    );
                    setValue("birthdate", nextStored, {
                      shouldValidate: true,
                      shouldDirty: true,
                    });
                    handleOnChange("birthdate", nextStored);
                  }}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 focus:border-zinc-500 focus:outline-none tabular-nums [color-scheme:dark]"
                />
                {errors.birthdate && (
                  <span className="mt-1 block text-xs text-rose-400">
                    {errors.birthdate.message}
                  </span>
                )}
              </div>

              {/* Propietario */}
              <div>
                <label
                  htmlFor="owner_id"
                  className="block text-xs font-medium text-zinc-400 mb-1"
                >
                  Propietario
                </label>
                <Controller
                  name="owner_id"
                  control={control}
                  rules={{ required: true }}
                  render={({ field: { onChange, value, name } }) => (
                    <Select
                      inputId="owner_id"
                      name={name}
                      options={owners}
                      placeholder="Seleccione propietario"
                      value={owners.find((c) => c.value === value) ?? null}
                      onChange={(val) => {
                        const nextVal = val?.value ?? 0;
                        onChange(nextVal);
                        handleOnChange("owner_id", nextVal);
                      }}
                      menuPortalTarget={
                        typeof document !== "undefined" ? document.body : null
                      }
                      styles={darkSelectStyles}
                    />
                  )}
                />
                {errors.owner_id && (
                  <span className="mt-1 block text-xs text-rose-400">
                    {errors.owner_id.message || "Requerido"}
                  </span>
                )}
              </div>

              {/* Clase Animal */}
              <div>
                <label
                  htmlFor="clase_id"
                  className="block text-xs font-medium text-zinc-400 mb-1"
                >
                  Clase animal
                </label>
                <Controller
                  name="clase_id"
                  control={control}
                  rules={{ required: true }}
                  render={({ field: { onChange, value, name } }) => (
                    <Select
                      inputId="clase_id"
                      name={name}
                      options={clases}
                      placeholder="Seleccione clase"
                      value={clases.find((c) => c.value === value) ?? null}
                      onChange={(val) => {
                        const nextVal = val?.value ?? 0;
                        onChange(nextVal);
                        handleOnChange("clase_id", nextVal);
                      }}
                      menuPortalTarget={
                        typeof document !== "undefined" ? document.body : null
                      }
                      styles={darkSelectStyles}
                    />
                  )}
                />
                {errors.clase_id && (
                  <span className="mt-1 block text-xs text-rose-400">
                    {errors.clase_id.message || "Requerido"}
                  </span>
                )}
              </div>

              {/* Madre (ID) */}
              <div>
                <label
                  htmlFor="mother_id"
                  className="block text-xs font-medium text-zinc-400 mb-1"
                >
                  Madre
                </label>
                <Controller
                  name="mother_id"
                  control={control}
                  rules={{ required: true }}
                  render={({ field: { onChange, value, name } }) => (
                    <Select
                      inputId="mother_id"
                      name={name}
                      options={vacas}
                      placeholder="Seleccione vaca"
                      value={vacas.find((c) => c.value === value) ?? null}
                      onChange={(val) => {
                        const nextVal = val?.value ?? 0;
                        onChange(nextVal);
                        handleOnChange("mother_id", nextVal);
                      }}
                      menuPortalTarget={
                        typeof document !== "undefined" ? document.body : null
                      }
                      styles={darkSelectStyles}
                    />
                  )}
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
                  htmlFor="mother"
                  className="block text-xs font-medium text-zinc-400 mb-1"
                >
                  Nombre madre
                </label>
                <input
                  id="mother"
                  type="text"
                  placeholder="Nombre de la madre"
                  defaultValue={animalAdd.mother}
                  {...register("mother", {
                    required: "Required",
                    minLength: 3,
                    maxLength: 41,
                  })}
                  onChange={(e) => handleOnChange("mother", e.target.value)}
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
                  htmlFor="hierro"
                  className="block text-xs font-medium text-zinc-400 mb-1"
                >
                  Hierro
                </label>
                <input
                  id="hierro"
                  type="text"
                  placeholder="Ej. Si / Marca"
                  defaultValue={animalAdd.hierro}
                  {...register("hierro", { required: true })}
                  onChange={(e) => handleOnChange("hierro", e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-500 focus:outline-none"
                />
                {errors.hierro && (
                  <span className="mt-1 block text-xs text-rose-400">
                    {errors.hierro.message || "Requerido"}
                  </span>
                )}
              </div>

              {/* Tipo parto */}
              <div>
                <label
                  htmlFor="tipopart"
                  className="block text-xs font-medium text-zinc-400 mb-1"
                >
                  Tipo parto
                </label>
                <input
                  id="tipopart"
                  type="text"
                  placeholder="Ej. Normal"
                  defaultValue={animalAdd.tipopart}
                  {...register("tipopart", { required: true })}
                  onChange={(e) => handleOnChange("tipopart", e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-500 focus:outline-none"
                />
                {errors.tipopart && (
                  <span className="mt-1 block text-xs text-rose-400">
                    {errors.tipopart.message || "Requerido"}
                  </span>
                )}
              </div>
            </div>

            {/* Info */}
            <div>
              <label
                htmlFor="info"
                className="block text-xs font-medium text-zinc-400 mb-1"
              >
                Notas / Info
              </label>
              <textarea
                id="info"
                rows={3}
                placeholder="Hierro, color, cachos, observaciones..."
                defaultValue={animalAdd.info}
                {...register("info", { required: true })}
                onChange={(e) => handleOnChange("info", e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-500 focus:outline-none resize-y"
              />
              {errors.info && (
                <span className="mt-1 block text-xs text-rose-400">
                  {errors.info.message || "Requerido"}
                </span>
              )}
            </div>

            {/* Acciones */}
            <div className="flex items-center justify-end gap-2.5 border-t border-zinc-800 pt-4">
              <button
                type="button"
                onClick={() => modalCreateClose()}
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
        </Box>
      </Modal>
      <Modal
        sx={{ overflowY: "scroll" }}
        disableScrollLock={false}
        open={modalEdit}
        onClose={modalEditClose}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box
          sx={{
            ...style,
            width: "min(740px, 94vw)",
            maxHeight: "90vh",
            overflowY: "auto",
            bgcolor: "#09090b",
            color: "#f4f4f5",
            border: "1px solid #27272a",
            borderRadius: "16px",
            p: { xs: 2, sm: 3 },
          }}
        >
          <Typography
            id="modal-modal-title"
            variant="h6"
            component="h2"
            className="text-grey-800"
          >
            Edit Animal {animalSeleccionada.id} {animalSeleccionada.name}
            <button
              className="
                    p-1
                    border-0 
                    hover:opacity-70
                    transition
                    absolute
                    right-9"
              onClick={() => modalEditClose()}
            >
              <IoMdClose size={18} />
            </button>
          </Typography>
          <AnimalEdit
            animalSeleccionada2={animalSeleccionada}
            onSubmitE={OnSubmitE}
            handleSubmit={handleSubmit}
            handleOnChangeE={handleOnChangeE}
            owners={owners}
            clases={clases}
            vacas={vacas}
            onClose={modalEditClose}
          />
        </Box>
      </Modal>
      <Modal
        sx={{ overflowY: "scroll" }}
        disableScrollLock={false}
        open={modalDelete}
        onClose={modalDeleteClose}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={{ ...style, width: 400 }}>
          <Typography id="modal-modal-title" variant="h6" component="h2">
            Estás Seguro que deseas eliminar el Animal ID:{" "}
            {animalSeleccionada.id}
          </Typography>
          <Typography>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <button
                className="bg-gray-500 hover:bg-gray-400 text-white font-bold py-2 px-4 border-b-4 border-gray-700 hover:border-gray-500 rounded"
                onClick={() => modalDeleteClose()}
              >
                Cancel
              </button>
              <button
                className="bg-red-500 hover:bg-red-400 text-white font-bold py-2 px-4 border-b-4 border-red-700 hover:border-red-500 rounded"
                onClick={() => eliminar()}
              >
                Delete
              </button>
            </div>
          </Typography>
        </Box>
      </Modal>
    </Container>
  );
};

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Animals />
    </QueryClientProvider>
  );
}
