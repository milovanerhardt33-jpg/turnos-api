import ServiceModel from "./models/service.model.js";

/**
 * ServiceDAO: capa de acceso a datos (DAO).
 * Es la única capa que conoce el detalle de persistencia (MongoDB / Mongoose).
 * El resto de la aplicación (repositories, services, controllers) no sabe
 * ni le importa qué motor de base de datos hay detrás.
 */
export default class ServiceDAO {
  // Listado paginado, filtrado y ordenado (para GET /api/services).
  async findAll({ filter = {}, page = 1, limit = 10, sort = {} } = {}) {
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      ServiceModel.find(filter).sort(sort).skip(skip).limit(limit).lean(),
      ServiceModel.countDocuments(filter),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.max(Math.ceil(total / limit), 1),
    };
  }

  // Listado completo sin paginar, para uso interno (vistas, WebSockets).
  async findAllRaw(filter = {}) {
    return ServiceModel.find(filter).lean();
  }

  async findById(id) {
    return ServiceModel.findById(id).lean();
  }

  async create(data) {
    const created = await ServiceModel.create(data);
    return created.toObject();
  }

  async update(id, data) {
    return ServiceModel.findByIdAndUpdate(id, data, { new: true }).lean();
  }

  async delete(id) {
    return ServiceModel.findByIdAndDelete(id).lean();
  }
}
