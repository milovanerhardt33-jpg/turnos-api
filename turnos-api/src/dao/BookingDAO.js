import BookingModel from "./models/booking.model.js";

/**
 * BookingDAO: capa de acceso a datos (DAO) para reservas.
 * Soporta populate opcional sobre "services.service" para traer el detalle
 * completo del servicio en lugar de solo su ObjectId.
 */
export default class BookingDAO {
  async findAll() {
    return BookingModel.find().lean();
  }

  async findById(id, { populate = false } = {}) {
    const query = BookingModel.findById(id);
    if (populate) query.populate("services.service");
    return query.lean();
  }

  async create(data) {
    const created = await BookingModel.create(data);
    return created.toObject();
  }

  async update(id, data) {
    return BookingModel.findByIdAndUpdate(id, data, { new: true }).lean();
  }

  async delete(id) {
    return BookingModel.findByIdAndDelete(id).lean();
  }
}
