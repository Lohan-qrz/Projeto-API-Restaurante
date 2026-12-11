import { createCrudController } from './createCrudController.js';
import { comandaService } from '../services/ComandaService.js';

export const comandaController = {
  ...createCrudController(comandaService),
  close: async (req, res, next) => {
    try {
      res.status(200).json(await comandaService.close(req.params.id));
    } catch (error) {
      next(error);
    }
  },
  sendToKitchen: async (req, res, next) => {
    try {
      res
        .status(201)
        .json(await comandaService.sendToKitchen(req.params.id, req.user.id));
    } catch (error) {
      next(error);
    }
  },
  summary: async (req, res, next) => {
    try {
      res.status(200).json(await comandaService.summary(req.params.id));
    } catch (error) {
      next(error);
    }
  },
};
