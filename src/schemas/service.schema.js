import { z } from "zod";
import { objectIdSchema } from "./common.schema.js";

// Body para crear un servicio. Cualquier campo no listado (como "id" o "_id")
// se descarta automáticamente por Zod, así se cumple la regla de que el id
// nunca se toma del body.
export const createServiceSchema = z.object({
  name: z.string().trim().min(1, "name es obligatorio"),
  description: z.string().trim().min(1, "description es obligatorio"),
  duration: z
    .number({ invalid_type_error: "duration debe ser numérico" })
    .positive("duration debe ser mayor a 0"),
  price: z
    .number({ invalid_type_error: "price debe ser numérico" })
    .nonnegative("price no puede ser negativo"),
  category: z.string().trim().min(1, "category es obligatorio"),
  available: z.boolean().optional(),
});

// Update: mismos campos pero todos opcionales (PUT parcial).
export const updateServiceSchema = createServiceSchema.partial();

export const serviceIdParamSchema = z.object({
  sid: objectIdSchema,
});

// Query params de GET /api/services: filtros + paginación + orden.
export const listServicesQuerySchema = z.object({
  category: z.string().trim().min(1).optional(),
  available: z.enum(["true", "false"]).optional(),
  search: z.string().trim().min(1).optional(),
  minPrice: z.coerce.number().nonnegative().optional(),
  maxPrice: z.coerce.number().nonnegative().optional(),
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(10),
  sort: z
    .enum(["price", "-price", "name", "-name", "duration", "-duration"])
    .optional(),
});
