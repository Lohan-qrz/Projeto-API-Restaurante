const roleHome = {
  ADMIN: "/admin",
  GERENTE: "/admin",
  GARCOM: "/atendimento",
  CAIXA: "/caixa",
  COZINHEIRO: "/cozinha",
};

export const homeForRole = (role) => roleHome[role] || "/";
