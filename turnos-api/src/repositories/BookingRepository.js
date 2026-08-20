import BookingDAO from "../dao/BookingDAO.js";

/**
 * BookingRepository: capa de abstracción sobre el DAO de reservas.
 */
export default class BookingRepository {
  constructor(dao = new BookingDAO()) {
    this.dao = dao;
  }

  getAll() {
    return this.dao.findAll();
  }

  getById(id, options) {
    return this.dao.findById(id, options);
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
