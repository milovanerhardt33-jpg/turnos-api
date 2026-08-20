import { Router } from "express";
import {
  getServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
} from "../controllers/services.controller.js";
import { validateBody, validateParams, validateQuery } from "../middlewares/validate.js";
import {
  createServiceSchema,
  updateServiceSchema,
  serviceIdParamSchema,
  listServicesQuerySchema,
} from "../schemas/service.schema.js";

const router = Router();

router.get("/", validateQuery(listServicesQuerySchema), getServices);
router.get("/:sid", validateParams(serviceIdParamSchema), getServiceById);
router.post("/", validateBody(createServiceSchema), createService);
router.put(
  "/:sid",
  validateParams(serviceIdParamSchema),
  validateBody(updateServiceSchema),
  updateService
);
router.delete("/:sid", validateParams(serviceIdParamSchema), deleteService);

export default router;
