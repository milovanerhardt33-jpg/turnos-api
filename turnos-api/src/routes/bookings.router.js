import { Router } from "express";
import {
  getBookings,
  getBookingById,
  createBooking,
  addServiceToBooking,
  removeServiceFromBooking,
  updateServiceQuantity,
  clearBookingServices,
  deleteBooking,
} from "../controllers/bookings.controller.js";
import { validateBody, validateParams, validateQuery } from "../middlewares/validate.js";
import {
  createBookingSchema,
  bookingIdParamSchema,
  bookingServiceParamsSchema,
  updateQuantitySchema,
  populateQuerySchema,
} from "../schemas/booking.schema.js";

const router = Router();

router.get("/", getBookings);

// GET /api/bookings/:bid?populate=true
router.get(
  "/:bid",
  validateParams(bookingIdParamSchema),
  validateQuery(populateQuerySchema),
  getBookingById
);

router.post("/", validateBody(createBookingSchema), createBooking);

router.post(
  "/:bid/services/:sid",
  validateParams(bookingServiceParamsSchema),
  addServiceToBooking
);

router.put(
  "/:bid/services/:sid",
  validateParams(bookingServiceParamsSchema),
  validateBody(updateQuantitySchema),
  updateServiceQuantity
);

router.delete(
  "/:bid/services/:sid",
  validateParams(bookingServiceParamsSchema),
  removeServiceFromBooking
);

router.delete("/:bid/services", validateParams(bookingIdParamSchema), clearBookingServices);
router.delete("/:bid", validateParams(bookingIdParamSchema), deleteBooking);

export default router;
