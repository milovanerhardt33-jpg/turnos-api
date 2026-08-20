import ServiceService from "../services/ServiceService.js";
import BookingService from "../services/BookingService.js";

const serviceService = new ServiceService();
const bookingService = new BookingService();

export const renderServices = async (req, res) => {
  try {
    const services = await serviceService.getAllServicesRaw();
    res.render("services", {
      title: "Servicios",
      services,
      hasServices: services.length > 0,
    });
  } catch (error) {
    console.error(error);
    res.status(500).render("error", {
      title: "Error",
      message: "No se pudieron cargar los servicios",
    });
  }
};

export const renderRealtimeServices = async (req, res) => {
  try {
    const services = await serviceService.getAllServicesRaw();
    res.render("realtimeServices", {
      title: "Servicios en tiempo real",
      services,
      hasServices: services.length > 0,
    });
  } catch (error) {
    console.error(error);
    res.status(500).render("error", {
      title: "Error",
      message: "No se pudieron cargar los servicios",
    });
  }
};

export const renderBookingDetail = async (req, res) => {
  try {
    const { bid } = req.params;
    const booking = await bookingService.getBookingById(bid, { populate: true });

    const items = booking.services.map((s) => ({
      name: s.service?.name || "Servicio eliminado",
      price: s.service?.price || 0,
      quantity: s.quantity,
      subtotal: (s.service?.price || 0) * s.quantity,
    }));

    const total = items.reduce((acc, item) => acc + item.subtotal, 0);

    res.render("booking", {
      title: "Detalle de la reserva",
      booking,
      items,
      total,
      hasItems: items.length > 0,
    });
  } catch (error) {
    console.error(error);
    res.status(error.statusCode || 500).render("error", {
      title: "Error",
      message: error.message || "No se pudo cargar la reserva",
    });
  }
};
