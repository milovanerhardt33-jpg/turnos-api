import ServiceRepository from "../repositories/ServiceRepository.js";
import HttpError from "../utils/HttpError.js";

export default class ServiceService {
  constructor(repository = new ServiceRepository()) {
    this.repository = repository;
  }

  // La forma y los tipos del body/params/query ya se validaron con Zod en
  // la capa de rutas. Acá solo queda la lógica de negocio (armar filtros,
  // paginar, chequear existencia, etc.).

  #buildFilter({ category, available, minPrice, maxPrice, search } = {}) {
    const filter = {};

    if (category) filter.category = category;
    if (available !== undefined) filter.available = available === "true";

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== undefined) filter.price.$gte = minPrice;
      if (maxPrice !== undefined) filter.price.$lte = maxPrice;
    }

    if (search) filter.name = { $regex: search, $options: "i" };

    return filter;
  }

  #parseSort(sortParam) {
    if (!sortParam) return {};
    const descending = sortParam.startsWith("-");
    const field = descending ? sortParam.slice(1) : sortParam;
    return { [field]: descending ? -1 : 1 };
  }

  // GET /api/services con filtros + paginación + orden por query params.
  async getServices(query = {}) {
    const filter = this.#buildFilter(query);
    const sort = this.#parseSort(query.sort);
    const page = query.page || 1;
    const limit = query.limit || 10;

    return this.repository.getAll({ filter, page, limit, sort });
  }

  // Listado completo sin paginar, para vistas y WebSockets.
  async getAllServicesRaw() {
    return this.repository.getAllRaw({});
  }

  async getServiceById(sid) {
    const service = await this.repository.getById(sid);

    if (!service) {
      throw new HttpError(404, `Servicio con id ${sid} no encontrado`);
    }

    return service;
  }

  async createService(body) {
    const newService = {
      ...body,
      available: body.available !== undefined ? body.available : true,
    };

    return this.repository.create(newService);
  }

  async updateService(sid, body) {
    const updated = await this.repository.update(sid, body);

    if (!updated) {
      throw new HttpError(404, `Servicio con id ${sid} no encontrado`);
    }

    return updated;
  }

  async deleteService(sid) {
    const deleted = await this.repository.delete(sid);

    if (!deleted) {
      throw new HttpError(404, `Servicio con id ${sid} no encontrado`);
    }

    return deleted;
  }
}
