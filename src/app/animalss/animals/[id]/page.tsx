"use client";
import { useCallback, useEffect, useState, JSX } from "react";

import { useSearchParams } from "next/navigation";
import Card from "@mui/material/Card";

import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";

import Image from "next/image";

import getAnimalId from "@/services/getAnimalId";

export default function App() {
  return <BitaEventCard />;
}

const BitaEventCard = (props: any): JSX.Element => {
  const params = useSearchParams();
  const ID = Number(params?.get("id"));
  const [id, setId] = useState("");
  const [name, setName] = useState("");
  const [birthdate, setBirthdate] = useState("");
  const [owner, setOwner] = useState("");
  const [mother, setMother] = useState("");
  const [motherid, setMotherid] = useState("");
  const [clase, setClase] = useState("");
  const [hierro, setHierro] = useState("");
  const [live, setLive] = useState("");
  const [info, setInfo] = useState("");
  const FALLBACK_IMAGE = "/static/images/noimage.jpg"; //noimage.jpg
  const [image, setImage] = useState(FALLBACK_IMAGE); //initial image
  const [image1, setImage1] = useState(FALLBACK_IMAGE);
  const [image2, setImage2] = useState(FALLBACK_IMAGE);
  const [isOptimized, setIsOptimized] = useState(true);
  const [isOptimized1, setIsOptimized1] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoading1, setIsLoading1] = useState(true);

  const getAnimal = useCallback(async () => {
    await getAnimalId(ID).then((resp) => {
      //console.log("AnimalID", ID, resp);
      setId(resp.id);
      setName(resp.name);
      setBirthdate(resp.birthdate);
      setOwner(resp.owner.name);
      setMother(resp.mother);
      setMotherid(resp.mother_id);
      setClase(resp.clase.description);
      setHierro(resp.hierro);
      setLive(resp.live);
      setInfo(resp.info);
      setImage(`/static/images/${resp.id}.jpg`); //carga el src source de la imagen principal
      setImage1(`/static/images/${resp.id}_1.jpg`);
      setImage2(`/static/images/${resp.id}_2.jpg`);
    });
  }, [ID]);

  useEffect(() => {
    getAnimal();
  }, [getAnimal]);

  const [fechaConsulta, setFechaConsulta] = useState("");
  useEffect(() => {
    const formatted = new Date().toLocaleDateString("es-VE", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
    setFechaConsulta(formatted);
  }, []);

  function convertDate(birthdate: string): import("react").ReactNode {
    if (!birthdate) return "—";

    // Keep YYYY-MM-DD values on the intended calendar day (without UTC shifts).
    const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birthdate);
    const date = dateOnly
      ? new Date(
          Number(dateOnly[1]),
          Number(dateOnly[2]) - 1,
          Number(dateOnly[3])
        )
      : new Date(birthdate);

    if (Number.isNaN(date.getTime())) return birthdate;

    return new Intl.DateTimeFormat("es", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(date);
  }

  return (
    <div className="flex justify-center">
      <Card sx={{ maxWidth: 745, bgcolor: "neutral.900" }} color="neutral">
        <CardContent sx={{ flex: "1 0 auto" }}>
          <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-200">
            {/* Logo (Izquierda) */}
            <Image
              src="/static/images/logo200.jpg"
              width={70}
              height={70}
              alt="Gonzalera Ranch Logo"
              style={{ objectFit: "cover" }}
              className="rounded-lg shadow-sm shrink-0"
            />

            {/* Clase, Nombre e ID (Centro, una sola línea) */}
            <div className="flex-1 flex items-center justify-center gap-2.5 flex-wrap">
              <span className="text-xs sm:text-sm font-semibold uppercase tracking-widest text-slate-500">
                {clase}
              </span>
              <span className="text-slate-300">•</span>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-800 tracking-tight">
                {name}
              </h2>
              <span className="px-2.5 py-0.5 text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200 rounded-full">
                ID #{id}
              </span>
            </div>

            {/* Fecha de consulta (Derecha) */}
            <div className="hidden sm:flex flex-col items-end shrink-0 text-right min-w-[105px]">
              <span className="text-xs font-medium text-slate-600 whitespace-nowrap">
                {fechaConsulta || "—"}
              </span>
            </div>
          </div>
          <Typography variant="h6" component="h2">
            Propietario: {owner}
            {}
          </Typography>{" "}
          <Typography variant="h6" component="h2">
            Nacimiento: {convertDate(birthdate)}, Live?:
            {live! ? (
              <input
                type="checkbox"
                checked
                placeholder="Live"
                onChange={() => console.log("live")}
                className="mx-3"
              />
            ) : (
              <input type="checkbox" placeholder="Live" className="mx-3" />
            )}{" "}
          </Typography>
          <Typography variant="h6" component="h2">
            Madre: {mother},
            <a
              className="bg-blue-200 rounded underline hover:underline hover:underline-offset-4"
              href={`/animals/${encodeURIComponent(motherid)}`}
              target={"_blank"}
              rel="noreferrer"
            >
              {" "}
              #:&nbsp; {motherid},{" "}
            </a>{" "}
          </Typography>
          <Typography gutterBottom variant="h6" component="h2">
            Info: {info}
          </Typography>
        </CardContent>
        <div className="container max-w-4xl m-auto px-4 mt-0">
          <a href={image} target={"_blank"} rel="noreferrer">
            <Image
              src={image}
              alt={`${ID}` + ".jpg"}
              width={(1920 / 2) * 0.75} // Reducción del 25%
              height={(1280 / 2) * 0.75} // Reducción del 25%
              placeholder="empty"
              style={{
                objectFit: "cover", // cover, contain, none
              }}
            />
          </a>
        </div>
        <div className="container max-w-4xl m-auto px-4 mt-20">
          <a href={image1} target={"_blank"} rel="noreferrer">
            <Image
              src={isOptimized1 ? image1 : FALLBACK_IMAGE}
              alt="Image1"
              width={(1920 / 2) * 0.75} // Reducción del 25%
              height={(1280 / 2) * 0.75} // Reducción del 25%
              unoptimized={!isOptimized1}
              placeholder="empty"
              onError={() => {
                setIsOptimized1(false);
              }}
              onLoad={() => {
                setIsLoading1(false);
              }}
              style={{
                objectFit: "cover", // cover, contain, none
              }}
            />
          </a>
        </div>
        <div className="container max-w-4xl m-auto px-4 mt-20">
          <a href={image2} target={"_blank"} rel="noreferrer">
            <Image
              src={isOptimized ? image2 : FALLBACK_IMAGE}
              alt="Image2"
              width={(1920 / 2) * 0.75} // Reducción del 25%
              height={(1280 / 2) * 0.75} // Reducción del 25%
              unoptimized={!isOptimized}
              placeholder="empty"
              onError={() => {
                setIsOptimized(false);
              }}
              onLoad={() => {
                setIsLoading(false);
              }}
            />
          </a>
        </div>
      </Card>
    </div>
  );
};
