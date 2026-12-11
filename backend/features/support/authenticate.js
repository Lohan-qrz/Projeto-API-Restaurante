export async function authenticateAs(world, role) {
  world.currentUser = await world.services.usuario.authenticate({
    email: `${role.toLowerCase()}@bdd.test`,
    senha: 'SenhaSegura123',
  });
}
