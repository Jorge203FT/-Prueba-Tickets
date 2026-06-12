import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { MongoClient, ObjectId } from "mongodb";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = Number(process.env.PORT) || 3000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017";
const DB_NAME = process.env.DB_NAME || "tickets_db";
const JWT_SECRET = process.env.JWT_SECRET || "secret";

const client = new MongoClient(MONGO_URI);

let db: any;
let users: any;
let tickets: any;
let config: any;

function createToken(user: any) {
  return jwt.sign(
    { id: user._id.toString(), email: user.email, rol: user.rol },
    JWT_SECRET,
    { expiresIn: "1d" }
  );
}

function auth(req: any, res: any, next: any) {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ message: "No autorizado" });

  try {
    const token = header.replace("Bearer ", "");
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: "Token inválido" });
  }
}

function admin(req: any, res: any, next: any) {
  if (req.user?.rol !== "admin") {
    return res.status(403).json({ message: "Solo administradores" });
  }
  next();
}

async function getConfig() {
  let conf = await config.findOne({});
  if (!conf) {
    await config.insertOne({
      aforoTotal: 100,
      precioBase: 20,
      incremento: 2,
    });
    conf = await config.findOne({});
  }
  return conf;
}

app.get("/", (_req, res) => {
  res.json({ message: "API Sistema de Tickets OK" });
});

app.post("/api/auth/register", async (req, res) => {
  const { dni, email, nombre, apellido, password } = req.body;

  if (!dni || !email || !nombre || !apellido || !password) {
    return res.status(400).json({ message: "Completa todos los campos" });
  }

  const exists = await users.findOne({ email });
  if (exists) return res.status(400).json({ message: "El correo ya existe" });

  const hashed = await bcrypt.hash(password, 10);

  const result = await users.insertOne({
    dni,
    email,
    nombre,
    apellido,
    password: hashed,
    rol: email === "admin@gmail.com" ? "admin" : "user",
    createdAt: new Date(),
  });

  const user = await users.findOne({ _id: result.insertedId });
  res.json({ token: createToken(user), user });
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await users.findOne({ email });
  if (!user) return res.status(400).json({ message: "Credenciales incorrectas" });

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(400).json({ message: "Credenciales incorrectas" });

  res.json({ token: createToken(user), user });
});

app.get("/api/config", async (_req, res) => {
  const conf = await getConfig();
  const vendidos = await tickets.countDocuments();
  const disponibles = conf.aforoTotal - vendidos;
  const precioActual = conf.precioBase + vendidos * conf.incremento;

  res.json({ ...conf, vendidos, disponibles, precioActual });
});

app.post("/api/tickets/buy", auth, async (req: any, res) => {
  const conf = await getConfig();
  const vendidos = await tickets.countDocuments();

  if (vendidos >= conf.aforoTotal) {
    return res.status(400).json({ message: "No hay tickets disponibles" });
  }

  const precioPagado = conf.precioBase + vendidos * conf.incremento;

  const user = await users.findOne({ _id: new ObjectId(req.user.id) });

  const ticket = {
    codigo: `TK-${Date.now()}-${Math.floor(Math.random() * 9999)}`,
    compradorId: req.user.id,
    comprador: `${user.nombre} ${user.apellido}`,
    dni: user.dni,
    email: user.email,
    evento: "Evento principal",
    precioPagado,
    fechaCompra: new Date(),
  };

  const result = await tickets.insertOne(ticket);

  res.json({ message: "Ticket comprado", ticketId: result.insertedId, ticket });
});

app.get("/api/tickets/my", auth, async (req: any, res) => {
  const page = Number(req.query.page) || 1;
  const limit = 5;
  const skip = (page - 1) * limit;

  const data = await tickets
    .find({ compradorId: req.user.id })
    .sort({ fechaCompra: -1 })
    .skip(skip)
    .limit(limit)
    .toArray();

  const total = await tickets.countDocuments({ compradorId: req.user.id });

  res.json({ data, page, total, pages: Math.ceil(total / limit) });
});

app.get("/api/tickets/:id", auth, async (req: any, res) => {
  const ticket = await tickets.findOne({ _id: new ObjectId(req.params.id) });

  if (!ticket) return res.status(404).json({ message: "Ticket no encontrado" });

  if (ticket.compradorId !== req.user.id && req.user.rol !== "admin") {
    return res.status(403).json({ message: "No puedes ver este ticket" });
  }

  res.json(ticket);
});

app.get("/api/admin/stats", auth, admin, async (_req, res) => {
  const conf = await getConfig();
  const vendidos = await tickets.countDocuments();
  const gananciasData = await tickets.aggregate([
    { $group: { _id: null, total: { $sum: "$precioPagado" } } },
  ]).toArray();

  res.json({
    vendidos,
    disponibles: conf.aforoTotal - vendidos,
    ganancias: gananciasData[0]?.total || 0,
    config: conf,
  });
});

app.get("/api/admin/sales", auth, admin, async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = 2;
  const skip = (page - 1) * limit;

  const data = await tickets.find().sort({ fechaCompra: -1 }).skip(skip).limit(limit).toArray();
  const total = await tickets.countDocuments();

  res.json({ data, page, total, pages: Math.ceil(total / limit) });
});

app.get("/api/admin/users", auth, admin, async (req, res) => {
  const q = String(req.query.q || "");
  const page = Number(req.query.page) || 1;
  const limit = 2;
  const skip = (page - 1) * limit;

  const filter = {
    $or: [
      { nombre: { $regex: q, $options: "i" } },
      { dni: { $regex: q, $options: "i" } },
    ],
  };

  const data = await users.find(filter).skip(skip).limit(limit).toArray();
  const total = await users.countDocuments(filter);

  res.json({ data, page, total, pages: Math.ceil(total / limit) });
});

app.put("/api/admin/config", auth, admin, async (req, res) => {
  const { aforoTotal, precioBase, incremento } = req.body;

  await config.updateOne(
    {},
    { $set: { aforoTotal: Number(aforoTotal), precioBase: Number(precioBase), incremento: Number(incremento) } },
    { upsert: true }
  );

  res.json({ message: "Configuración actualizada" });
});

async function main() {
  await client.connect();
  db = client.db(DB_NAME);
  users = db.collection("users");
  tickets = db.collection("tickets");
  config = db.collection("config");

  app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
  });
}

main().catch(console.error);