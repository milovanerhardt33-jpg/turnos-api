import BookingRepository from "../repositories/BookingRepository.js";
import ServiceRepository from "../repositories/ServiceRepository.js";
import HttpError from "../utils/HttpError.js";

export default class BookingService {
  constructor(
    bookingRepository = new BookingRepository(),
    serviceRepository = new ServiceRepository()
  ) {
    this.bookingRepository = bookingRepository;
    this.serviceRepository = serviceRepository;
  }

  // La forma de body/params ya se validó con Zod en la capa de rutas.
  // Acá queda la lógica de negocio: existencia de recursos relacionados
  // y las reglas de manipulación de servicios dentro de una reserva.

  async #getRawBookingOrFail(bid) {
    const booking = await this.bookingRepository.getById(bid);
    if (!booking) {
      throw new HttpError(404, `Reserva con id ${bid} no encontrada`);
    }
    return booking;
  }

  async getBookings() {
    return this.bookingRepository.getAll();
  }

  async getBookingById(bid, { populate = false } = {}) {
    const booking = await this.bookingRepository.getById(bid, { populate });

    if (!booking) {
      throw new HttpError(404, `Reserva con id ${bid} no encontrada`);
    }

    return booking;
  }

  async createBooking(body) {
    const newBooking = {
      ...body,
      status: body.status || "pending",
      services: body.services || [],
    };

    return this.bookingRepository.create(newBooking);
  }

  async addServiceToBooking(bid, sid) {
    const booking = await this.#getRawBookingOrFail(bid);

    const service = await this.serviceRepository.getById(sid);
    if (!service) {
      throw new HttpError(404, `Servicio con id ${sid} no encontrado`);
    }

    const services = booking.services.map((s) => ({ ...s }));
    const existing = services.find((s) => String(s.service) === String(sid));

    if (existing) {
      existing.quantity += 1;
    } else {
      services.push({ service: sid, quantity: 1 });
    }

    return this.bookingRepository.update(bid, { services });
  }

  async removeServiceFromBooking(bid, sid) {
    const booking = await this.#getRawBookingOrFail(bid);

    const exists = booking.services.some((s) => String(s.service) === String(sid));
    if (!exists) {
      throw new HttpError(404, `El servicio ${sid} no está agregado a la reserva ${bid}`);
    }

    const services = booking.services.filter((s) => String(s.service) !== String(sid));

    return this.bookingRepository.update(bid, { services });
  }

  async updateServiceQuantity(bid, sid, quantity) {
    const booking = await this.#getRawBookingOrFail(bid);

    const exists = booking.services.some((s) => String(s.service) === String(sid));
    if (!exists) {
      throw new HttpError(404, `El servicio ${sid} no está agregado a la reserva ${bid}`);
    }

    const services = booking.services.map((s) =>
      String(s.service) === String(sid) ? { ...s, quantity } : s
    );

    return this.bookingRepository.update(bid, { services });
  }

  async clearBookingServices(bid) {
    await this.#getRawBookingOrFail(bid);
    return this.bookingRepository.update(bid, { services: [] });
  }

  async deleteBooking(bid) {
    const deleted = await this.bookingRepository.delete(bid);

    if (!deleted) {
      throw new HttpError(404, `Reserva con id ${bid} no encontrada`);
    }

    return deleted;
  }
}
