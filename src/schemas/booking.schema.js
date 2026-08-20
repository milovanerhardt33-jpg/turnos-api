import { z } from "zod";
import { objectIdSchema } from "./common.schema.js";

// Las reservas guardan referencias { service: ObjectId, quantity }, nunca
// el objeto de servicio completo.
const bookingServiceItemSchema = z.object({
  service: objectIdSchema,
  quantity: z.number().int().positive("quantity debe ser un entero mayor a 0"),
});

export const createBookingSchema = z.object({
  clientName: z.string().trim().min(1, "clientName es obligatorio"),
  clientEmail: z.string().trim().email("clientEmail debe ser un email válido"),
  date: z.string().trim().min(1, "date es obligatorio"),
  time: z.string().trim().min(1, "time es obligatorio"),
  status: z.string().trim().optional(),
  services: z.array(bookingServiceItemSchema).optional(),
});

export const bookingIdParamSchema = z.object({
  bid: objectIdSchema,
});

export const bookingServiceParamsSchema = z.object({
  bid: objectIdSchema,
  sid: objectIdSchema,
});

export const updateQuantitySchema = z.object({
  quantity: z.number().int().positive("quantity debe ser un entero mayor a 0"),
});

export const populateQuerySchema = z.object({
  populate: z.enum(["true", "false"]).optional(),
});
