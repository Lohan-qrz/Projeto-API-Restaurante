import { BaseService } from './BaseService.js';
import { usuarioRepository } from '../repositories/UsuarioRepository.js';
import { requireFields, assertIn } from '../utils/validation.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AppError } from '../utils/AppError.js';

const funcoes = ['ADMIN', 'GERENTE', 'GARCOM', 'CAIXA', 'COZINHEIRO'];

export const usuarioService = new BaseService(usuarioRepository, {
  resourceName: 'Usuário',
  validateCreate: (data) => {
    requireFields(data, ['nome', 'email', 'senha', 'funcao']);
    assertIn(data.funcao, funcoes, 'funcao');
  },
  validateUpdate: (data) => {
    assertIn(data.funcao, funcoes, 'funcao');
  },
});

usuarioService.publicUser = (user) => ({
  id: user.id,
  nome: user.nome,
  email: user.email,
  funcao: user.funcao,
  ativo: user.ativo,
});

usuarioService.register = async (data) => {
  requireFields(data, ['nome', 'email', 'senha', 'funcao']);
  assertIn(data.funcao, funcoes, 'funcao');
  const email = String(data.email).trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) throw new AppError('E-mail inválido', 422);
  const existing = await usuarioRepository.model.findOne({ where: { email } });
  if (existing) throw new AppError('E-mail já cadastrado', 409);
  if (String(data.senha).length < 8)
    throw new AppError('A senha deve ter ao menos 8 caracteres', 422);
  const senha_hash = await bcrypt.hash(String(data.senha), 10);
  return usuarioService.publicUser(
    await usuarioRepository.create({
      nome: data.nome.trim(),
      email,
      senha_hash,
      funcao: data.funcao,
    })
  );
};

usuarioService.authenticate = async ({ email, senha }) => {
  requireFields({ email, senha }, ['email', 'senha']);
  const user = await usuarioRepository.model.findOne({
    where: { email: String(email).trim().toLowerCase(), ativo: true },
  });
  if (!user || !(await bcrypt.compare(String(senha), user.senha_hash))) {
    throw new AppError('Credenciais inválidas', 401);
  }
  return user;
};

usuarioService.createToken = (user) =>
  jwt.sign(
    { sub: user.id, role: user.funcao, nome: user.nome },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );

usuarioService.list = async () =>
  (await usuarioRepository.findAll()).map(usuarioService.publicUser);
usuarioService.findById = async (id) => {
  const user = await usuarioRepository.findById(id);
  if (!user) throw new AppError('Usuário não encontrado', 404);
  return usuarioService.publicUser(user);
};
usuarioService.update = async (id, data, actor) => {
  const user = await usuarioRepository.findById(id);
  if (!user) throw new AppError('Usuário não encontrado', 404);
  if (actor?.role === 'GERENTE' && user.funcao === 'ADMIN') {
    throw new AppError(
      'Gerentes não podem editar perfis de administrador',
      403
    );
  }
  if (data.funcao) assertIn(data.funcao, funcoes, 'funcao');
  if (actor?.role === 'GERENTE' && data.funcao === 'ADMIN') {
    throw new AppError(
      'Gerentes não podem atribuir o perfil administrador',
      403
    );
  }
  const changes = {};
  for (const key of ['nome', 'email', 'funcao', 'ativo'])
    if (data[key] !== undefined) changes[key] = data[key];
  if (data.senha) {
    if (String(data.senha).length < 8)
      throw new AppError('A senha deve ter ao menos 8 caracteres', 422);
    changes.senha_hash = await bcrypt.hash(String(data.senha), 10);
  }
  if (changes.email) {
    changes.email = String(changes.email).trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(changes.email))
      throw new AppError('E-mail inválido', 422);
    const duplicate = await usuarioRepository.model.findOne({
      where: { email: changes.email },
    });
    if (duplicate && duplicate.id !== user.id)
      throw new AppError('E-mail já cadastrado', 409);
  }
  return usuarioService.publicUser(await user.update(changes));
};
