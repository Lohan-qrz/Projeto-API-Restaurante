import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "./useAuth";

const destinations = [
  { to: "/admin", label: "Painel", roles: ["ADMIN", "GERENTE"] },
  { to: "/produtos", label: "Produtos", roles: ["ADMIN", "GERENTE"] },
  { to: "/categorias", label: "Categorias", roles: ["ADMIN", "GERENTE"] },
  {
    to: "/pedidos",
    label: "Pedidos",
    roles: ["ADMIN", "GERENTE", "GARCOM", "CAIXA", "COZINHEIRO"],
  },
  { to: "/usuarios", label: "Usuários", roles: ["ADMIN", "GERENTE"] },
  {
    to: "/atendimento",
    label: "Atendimento",
    roles: ["ADMIN", "GERENTE", "GARCOM"],
  },
  { to: "/caixa", label: "Caixa", roles: ["ADMIN", "GERENTE", "CAIXA"] },
  {
    to: "/cozinha",
    label: "Cozinha",
    roles: ["ADMIN", "GERENTE", "COZINHEIRO"],
  },
  {
    to: "/delivery",
    label: "Delivery / iFood",
    roles: ["ADMIN", "GERENTE", "CAIXA"],
  },
];

export default function AppShell({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const back = () =>
    location.key !== "default" ? navigate(-1) : navigate("/admin");
  return (
    <div className="app-layout">
      <aside className="app-sidebar">
        <div className="brand-block">
          <span className="brand-mark">R</span>
          <div>
            <strong>Restaurante</strong>
            <small>Gestão operacional</small>
          </div>
        </div>
        <div className="sidebar-caption">MENU</div>
        <nav className="sidebar-nav">
          {destinations
            .filter((item) => item.roles.includes(user?.funcao))
            .map((item) => (
              <Link
                className={location.pathname === item.to ? "active" : ""}
                key={item.to}
                to={item.to}
              >
                {item.label}
              </Link>
            ))}
        </nav>
        <div className="sidebar-user">
          <strong>{user?.nome}</strong>
          <span>{user?.funcao}</span>
          <button
            onClick={() => {
              logout();
              navigate("/");
            }}
          >
            Sair
          </button>
        </div>
      </aside>
      <section className="app-workspace">
        <header className="app-topbar">
          <button className="back-button" onClick={back} aria-label="Voltar">
            ← <span>Voltar</span>
          </button>
          <span className="topbar-title">Sistema de Restaurante</span>
        </header>
        {children}
      </section>
    </div>
  );
}
