import { BaseService } from './BaseService.js';
import { mesaRepository } from '../repositories/MesaRepository.js';
import { Comanda } from '../models/index.js';
import { assertIn, requireFields } from '../utils/validation.js';

const statusMesa = ['LIVRE', 'OCUPADA', 'PENDENTE', 'PAGO'];

export const mesaService = new BaseService(mesaRepository, {
  resourceName: 'Mesa',
  validateCreate: (data) => {
    requireFields(data, ['numero', 'status']);
    assertIn(data.status, statusMesa, 'status');
  },
  validateUpdate: (data) => {
    assertIn(data.status, statusMesa, 'status');
  },
});

mesaService.list = async () => {
  const [mesas, comandasAbertas] = await Promise.all([
    mesaRepository.findAll(),
    Comanda.findAll({
      attributes: ['mesa_id'],
      where: { status: 'ABERTA' },
    }),
  ]);
  const ocupadas = new Set(
    comandasAbertas.map((comanda) => Number(comanda.mesa_id))
  );

  for (const mesa of mesas) {
    const statusCorreto = ocupadas.has(Number(mesa.id)) ? 'OCUPADA' : 'LIVRE';
    if (mesa.status !== statusCorreto)
      await mesa.update({ status: statusCorreto });
  }
  return mesas;
};
