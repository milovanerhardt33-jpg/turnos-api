import BookingService from "../services/BookingService.js";
import HttpError from "../utils/HttpError.js";

const bookingService = new BookingService();

function handleError(res, error) {
  if (error instanceof HttpError) {
    return res.status(error.statusCode).json({ status: "error", message: error.message });
  }
  console.error(error);
  return res.status(500).json({ status: "error", message: "Error interno del servidor" });
}

export const getBookings = async (req, res) => {
  try {
    const bookings = await bookingService.getBookings();
    res.status(200).json({ status: "success", payload: bookings });
  } catch (error) {
    handleError(res, error);
  }
};

// GET /api/bookings/:bid?populate=true -> trae el detalle completo de cada servicio
export const getBookingById = async (req, res) => {
  try {
    const { bid } = req.params;
    const populate = req.query.populate === "true"; // ya validado como "true"/"false" por Zod
    const booking = await bookingService.getBookingById(bid, { populate });
    res.status(200).json({ status: "success", payload: booking });
  } catch (error) {
    handleError(res, error);
  }
};

export const createBooking = async (req, res) => {
  try {
    const newBooking = await bookingService.createBooking(req.body);
    res.status(201).json({ status: "success", payload: newBooking });
  } catch (error) {
    handleError(res, error);
  }
};

export const addServiceToBooking = async (req, res) => {
  try {
    const { bid, sid } = req.params;
    const updated = await bookingService.addServiceToBooking(bid, sid);
    res.status(200).json({ status: "success", payload: updated });
  } catch (error) {
    handleError(res, error);
  }
};

export const removeServiceFromBooking = async (req, res) => {
  try {
    const { bid, sid } = req.params;
    const updated = await bookingService.removeServiceFromBooking(bid, sid);
    res.status(200).json({ status: "success", payload: updated });
  } catch (error) {
    handleError(res, error);
  }
};

export const updateServiceQuantity = async (req, res) => {
  try {
    const { bid, sid } = req.params;
    const { quantity } = req.body;
    const updated = await bookingService.updateServiceQuantity(bid, sid, quantity);
    res.status(200).json({ status: "success", payload: updated });
  } catch (error) {
    handleError(res, error);
  }
};

export const clearBookingServices = async (req, res) => {
  try {
    const { bid } = req.params;
    const updated = await bookingService.clearBookingServices(bid);
    res
      .status(200)
      .json({ status: "success", message: "Servicios de la reserva eliminados", payload: updated });
  } catch (error) {
    handleError(res, error);
  }
};

export const deleteBooking = async (req, res) => {
  try {
    const { bid } = req.params;
    const deleted = await bookingService.deleteBooking(bid);
    res.status(200).json({ status: "success", message: "Reserva eliminada", payload: deleted });
  } catch (error) {
    handleError(res, error);
  }
};
