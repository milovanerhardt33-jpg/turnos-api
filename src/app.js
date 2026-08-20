import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { engine } from "express-handlebars";

import servicesRouter from "./routes/services.router.js";
import bookingsRouter from "./routes/bookings.router.js";
import viewsRouter from "./routes/views.router.js";
import errorHandler from "./middlewares/errorHandler.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "..", "public")));

// Handlebars
app.engine(
  "handlebars",
  engine({
    defaultLayout: "main",
    layoutsDir: path.join(__dirname, "views", "layouts"),
  })
);
app.set("view engine", "handlebars");
app.set("views", path.join(__dirname, "views"));

// API
app.use("/api/services", servicesRouter);
app.use("/api/bookings", bookingsRouter);

// Vistas
app.get("/", (req, res) => res.redirect("/services"));
app.use("/", viewsRouter);

app.get("/api", (req, res) => {
  res.status(200).json({
    status: "success",
    message: "API de Turnos y Reservas funcionando correctamente",
  });
});

// 404 para rutas de API que no existen
app.use("/api", (req, res) => {
  res.status(404).json({ status: "error", message: "Ruta no encontrada" });
});

// 404 amigable para el resto de las rutas
app.use((req, res) => {
  res.status(404).render("error", {
    title: "No encontrado",
    message: "La página que buscás no existe.",
  });
});

// Manejador de errores centralizado: acá llegan los errores de validación
// (Zod) propagados con next(error) desde los middlewares de la capa de rutas.
app.use(errorHandler);

export default app;
