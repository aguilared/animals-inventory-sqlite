import prisma from "@/lib/prisma";

function parseDateUTC(value) {
  const raw = String(value || "").slice(0, 10);
  const date = new Date(`${raw}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function toNonNegativeInt(value) {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.trunc(num);
}

const INCLUDE_OWNER = {
  owner: {
    select: { id: true, name: true },
  },
};

export default async function handler(req, res) {
  try {
    // READ (lista + propietarios para combos)
    if (req.method === "GET") {
      const { id, id_propietario, fecha } = req.query;

      if (id) {
        const record = await prisma.inventario.findUnique({
          where: { id: Number(id) },
          include: INCLUDE_OWNER,
        });
        if (!record) {
          return res.status(404).json({ message: "Inventario no encontrado" });
        }
        return res.status(200).json(record);
      }

      const where = {};
      if (id_propietario) where.id_propietario = Number(id_propietario);
      if (fecha) {
        const parsedFecha = parseDateUTC(fecha);
        if (parsedFecha) where.fecha = parsedFecha;
      }

      const [items, owners] = await Promise.all([
        prisma.inventario.findMany({
          where,
          include: INCLUDE_OWNER,
          orderBy: [{ fecha: "desc" }, { id: "asc" }],
        }),
        prisma.user.findMany({
          select: { id: true, name: true },
          orderBy: { name: "asc" },
        }),
      ]);

      return res.status(200).json({ items, owners });
    }

    // CREATE (o UPDATE si envías id en POST para comodidad del modal)
    if (req.method === "POST") {
      const {
        id,
        fecha,
        id_propietario,
        vacas,
        novillas,
        mautas,
        mautes,
        becerros,
        becerras,
        toros,
      } = req.body || {};

      const parsedFecha = parseDateUTC(fecha);
      const ownerId = Number(id_propietario);

      if (!parsedFecha || !ownerId) {
        return res.status(400).json({
          message: "Fecha y propietario son obligatorios.",
        });
      }

      const data = {
        fecha: parsedFecha,
        id_propietario: ownerId,
        vacas: toNonNegativeInt(vacas),
        novillas: toNonNegativeInt(novillas),
        mautas: toNonNegativeInt(mautas),
        mautes: toNonNegativeInt(mautes),
        becerros: toNonNegativeInt(becerros),
        becerras: toNonNegativeInt(becerras),
        toros: toNonNegativeInt(toros),
      };

      const saved = id
        ? await prisma.inventario.update({
            where: { id: Number(id) },
            data,
            include: INCLUDE_OWNER,
          })
        : await prisma.inventario.create({
            data,
            include: INCLUDE_OWNER,
          });

      return res.status(id ? 200 : 201).json(saved);
    }

    // UPDATE explícito (PUT / PATCH)
    if (req.method === "PUT" || req.method === "PATCH") {
      const id = Number(req.query.id ?? req.body?.id);
      if (!id) {
        return res.status(400).json({ message: "ID de inventario inválido." });
      }

      const body = req.body || {};
      const data = {};

      if (body.fecha !== undefined) {
        const parsedFecha = parseDateUTC(body.fecha);
        if (!parsedFecha) {
          return res.status(400).json({ message: "Fecha inválida." });
        }
        data.fecha = parsedFecha;
      }
      if (body.id_propietario !== undefined) {
        data.id_propietario = Number(body.id_propietario);
      }
      for (const field of [
        "vacas",
        "novillas",
        "mautas",
        "mautes",
        "becerros",
        "becerras",
        "toros",
      ]) {
        if (body[field] !== undefined) {
          data[field] = toNonNegativeInt(body[field]);
        }
      }

      const idPropietario = Number(body.id_propietario);
      const vacas = Number(body.vacas) || 0;
      const novillas = Number(body.novillas) || 0;
      const mautas = Number(body.mautas) || 0;
      const mautes = Number(body.mautes) || 0;
      const becerros = Number(body.becerros) || 0;
      const becerras = Number(body.becerras) || 0;
      const toros = Number(body.toros) || 0;
      const total =
        vacas + novillas + mautas + mautes + becerros + becerras + toro;

   const updated = await prisma.inventario.update({
     where: { id: Number(body.id) },
     data: {
       fecha: new Date(`${String(body.fecha).slice(0, 10)}T00:00:00.000Z`),
       owner: { connect: { id: idPropietario } },
       vacas,
       novillas,
       mautas,
       mautes,
       becerros,
       becerras,
       toros,
       total,
     },
     include: {
       owner: {
         select: { id: true, name: true },
       },
     },
   });

      return res.status(200).json(updated);
    }

    // DELETE
    if (req.method === "DELETE") {
      const id = Number(req.query.id ?? req.body?.id);
      if (!id) {
        return res.status(400).json({ message: "ID de inventario inválido." });
      }

      await prisma.inventario.delete({
        where: { id },
      });

      return res.status(200).json({ deletedId: id });
    }

    res.setHeader("Allow", ["GET", "POST", "PUT", "PATCH", "DELETE"]);
    return res.status(405).json({ message: "Método no permitido" });
  } catch (error) {
    if (error?.code === "P2002") {
      return res.status(409).json({
        message: "Ya existe un inventario para ese propietario en esa fecha.",
      });
    }
    if (error?.code === "P2025") {
      return res.status(404).json({
        message: "El registro de inventario no existe.",
      });
    }
    if (error?.code === "P2003") {
      return res.status(400).json({
        message: "El propietario indicado no existe en users.",
      });
    }
    console.error("API /api/inventarios error:", error);
    return res.status(500).json({
      message: error?.message || "Error interno del servidor.",
    });
  }
}
