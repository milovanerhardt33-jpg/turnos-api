import ServiceDAO from "../dao/ServiceDAO.js";

/**
 * ServiceRepository: capa de abstracción sobre el DAO.
 * El service layer trabaja contra este repositorio y no contra el DAO
 * directamente, de modo que el motor de persistencia se pueda reemplazar
 * sin tocar la lógica de negocio.
 */
export default class ServiceRepository {
  constructor(dao = new ServiceDAO()) {
    this.dao = dao;
  }

  getAll(options) {
    return this.dao.findAll(options);
  }

  getAllRaw(filter) {
    return this.dao.findAllRaw(filter);
  }

  getById(id) {
    return this.dao.findById(id);
  }

  create(data) {
    return this.dao.create(data);
  }

  update(id, data) {
    return this.dao.update(id, data);
  }

  delete(id) {
    return this.dao.delete(id);
  }
}
