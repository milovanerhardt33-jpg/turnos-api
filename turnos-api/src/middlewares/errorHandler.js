import HttpError from "../utils/HttpError.js";

export default function errorHandler(err, req, res, next) {
  if (err instanceof HttpError) {
    return res.status(err.statusCode).json({ status: "error", message: err.message });
  }
  console.error(err);
  res.status(500).json({ status: "error", message: "Error interno del servidor" });
}
