import { createCrudController } from './createCrudController.js';
import { usuarioService } from '../services/UsuarioService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const crud = createCrudController(usuarioService);

export const usuarioController = {
  ...crud,
  update: asyncHandler(async (req, res) => {
    const user = await usuarioService.update(
      Number(req.params.id),
      req.body,
      req.user
    );
    res.status(200).json(user);
  }),
  register: asyncHandler(async (req, res) => {
    const user = await usuarioService.register(req.body);
    res.status(201).json(user);
  }),
  me: asyncHandler(async (req, res) => res.json(req.user)),
  login: asyncHandler(async (req, res) => {
    const user = await usuarioService.authenticate(req.body);
    const token = usuarioService.createToken(user);
    res.json({ token, usuario: usuarioService.publicUser(user) });
  }),
};
