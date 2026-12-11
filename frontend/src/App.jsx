import { BrowserRouter, Link, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./AuthContext";
import { useAuth } from "./useAuth";
import ProtectedRoute from "./ProtectedRoute";
import Login from "./pages/Login";
import Admin from "./pages/Admin";
import Produtos from "./pages/Produtos";
import CadastroProduto from "./pages/CadastroProdutos";
import Usuarios from "./pages/Usuarios";
import CadastroUsuario from "./pages/CadastroUsuario";
import Atendimento from "./pages/Atendimento";
import Comanda from "./pages/Comanda";
import Caixa from "./pages/Caixa";
import Cozinha from "./pages/Cozinha";
import Delivery from "./pages/Delivery";
import Pagamento from "./pages/Pagamento";
import Pedidos from "./pages/Pedidos";
import Categorias from "./pages/Categorias";
import { homeForRole } from "./roleHome";

function Denied() {
  return (
    <main className="container py-5">
      <h1>Acesso não autorizado</h1>
      <Link to="/admin">Voltar</Link>
    </main>
  );
}
function RoutesView() {
  const { user } = useAuth();
  const route = (element, roles) => (
    <ProtectedRoute roles={roles}>{element}</ProtectedRoute>
  );
  return (
    <Routes>
      <Route
        path="/"
        element={
          user ? <Navigate to={homeForRole(user.funcao)} replace /> : <Login />
        }
      />
      <Route path="/admin" element={route(<Admin />, ["ADMIN", "GERENTE"])} />
      <Route
        path="/produtos"
        element={route(<Produtos />, ["ADMIN", "GERENTE"])}
      />
      <Route
        path="/categorias"
        element={route(<Categorias />, ["ADMIN", "GERENTE"])}
      />
      <Route
        path="/cadastro-produto"
        element={route(<CadastroProduto />, ["ADMIN", "GERENTE"])}
      />
      <Route
        path="/usuarios"
        element={route(<Usuarios />, ["ADMIN", "GERENTE"])}
      />
      <Route
        path="/cadastro-usuario"
        element={route(<CadastroUsuario />, ["ADMIN", "GERENTE"])}
      />
      <Route
        path="/atendimento"
        element={route(<Atendimento />, ["ADMIN", "GERENTE", "GARCOM"])}
      />
      <Route
        path="/comanda"
        element={route(<Comanda />, ["ADMIN", "GERENTE", "GARCOM"])}
      />
      <Route
        path="/cozinha"
        element={route(<Cozinha />, ["ADMIN", "GERENTE", "COZINHEIRO"])}
      />
      <Route
        path="/caixa"
        element={route(<Caixa />, ["ADMIN", "GERENTE", "CAIXA"])}
      />
      <Route
        path="/pagamento"
        element={route(<Pagamento />, ["ADMIN", "GERENTE", "CAIXA"])}
      />
      <Route
        path="/delivery"
        element={route(<Delivery />, ["ADMIN", "GERENTE", "CAIXA"])}
      />
      <Route
        path="/pedidos"
        element={route(<Pedidos />, [
          "ADMIN",
          "GERENTE",
          "GARCOM",
          "CAIXA",
          "COZINHEIRO",
        ])}
      />
      <Route path="/sem-permissao" element={<Denied />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <RoutesView />
      </AuthProvider>
    </BrowserRouter>
  );
}
