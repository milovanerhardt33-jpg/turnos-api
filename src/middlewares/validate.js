import HttpError from "../utils/HttpError.js";

function formatZodError(error) {
  return error.issues
    .map((issue) => {
      const field = issue.path.join(".");
      return field ? `${field}: ${issue.message}` : issue.message;
    })
    .join(", ");
}

/**
 * Middlewares de validación con Zod. Se ejecutan en la capa de rutas, antes
 * de que el request llegue al controller/service/DAO, así los datos nunca
 * llegan mal formados a la base de datos.
 */
export const validateBody = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return next(new HttpError(400, formatZodError(result.error)));
  }
  req.body = result.data;
  next();
};

export const validateParams = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.params);
  if (!result.success) {
    return next(new HttpError(400, formatZodError(result.error)));
  }
  req.params = result.data;
  next();
};

export const validateQuery = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.query);
  if (!result.success) {
    return next(new HttpError(400, formatZodError(result.error)));
  }
  req.query = result.data;
  next();
};
