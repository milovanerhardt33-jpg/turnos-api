import ServiceService from "../services/ServiceService.js";
import HttpError from "../utils/HttpError.js";

const serviceService = new ServiceService();

function handleError(res, error) {
  if (error instanceof HttpError) {
    return res.status(error.statusCode).json({ status: "error", message: error.message });
  }
  console.error(error);
  return res.status(500).json({ status: "error", message: "Error interno del servidor" });
}

async function emitServicesUpdate(req) {
  const io = req.app.get("io");
  if (!io) return;
  const services = await serviceService.getAllServicesRaw();
  io.emit("services", services);
}

// GET /api/services?category=&available=&search=&minPrice=&maxPrice=&page=&limit=&sort=
export const getServices = async (req, res) => {
  try {
    const { items, total, page, limit, totalPages } = await serviceService.getServices(req.query);
    res.status(200).json({ status: "success", payload: items, total, page, limit, totalPages });
  } catch (error) {
    handleError(res, error);
  }
};

export const getServiceById = async (req, res) => {
  try {
    const { sid } = req.params;
    const service = await serviceService.getServiceById(sid);
    res.status(200).json({ status: "success", payload: service });
  } catch (error) {
    handleError(res, error);
  }
};

export const createService = async (req, res) => {
  try {
    const newService = await serviceService.createService(req.body);
    await emitServicesUpdate(req);
    res.status(201).json({ status: "success", payload: newService });
  } catch (error) {
    handleError(res, error);
  }
};

export const updateService = async (req, res) => {
  try {
    const { sid } = req.params;
    const updated = await serviceService.updateService(sid, req.body);
    await emitServicesUpdate(req);
    res.status(200).json({ status: "success", payload: updated });
  } catch (error) {
    handleError(res, error);
  }
};

export const deleteService = async (req, res) => {
  try {
    const { sid } = req.params;
    const deleted = await serviceService.deleteService(sid);
    await emitServicesUpdate(req);
    res.status(200).json({ status: "success", message: "Servicio eliminado", payload: deleted });
  } catch (error) {
    handleError(res, error);
  }
};
