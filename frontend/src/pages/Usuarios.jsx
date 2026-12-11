import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../useAuth";

export default function Usuarios() {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const { user } = useAuth();
  async function refresh() {
    try {
      setUsers(await api("/usuarios"));
    } catch (e) {
      setError(e.message);
    }
  }
  useEffect(() => {
    api("/usuarios")
      .then(setUsers)
      .catch((e) => setError(e.message));
  }, []);
  async function remove(id) {
    if (!confirm("Excluir este usuário?")) return;
    try {
      await api(`/usuarios/${id}`, { method: "DELETE" });
      refresh();
    } catch (e) {
      setError(e.message);
    }
  }
  return (
    <main className="container py-4">
      <header className="d-flex justify-content-between mb-4">
        <h1 className="h3">Usuários</h1>
        {user?.funcao === "ADMIN" && (
          <Link className="btn btn-primary" to="/cadastro-usuario">
            Cadastrar usuário
          </Link>
        )}
      </header>
      {error && <div className="alert alert-danger">{error}</div>}
      <div className="table-responsive">
        <table className="table">
          <thead>
            <tr>
              <th>Nome</th>
              <th>E-mail</th>
              <th>Perfil</th>
              <th>Status</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.nome}</td>
                <td>{u.email}</td>
                <td>{u.funcao}</td>
                <td>{u.ativo === false ? "Inativo" : "Ativo"}</td>
                <td>
                  <Link
                    className="btn btn-sm btn-outline-primary me-2"
                    to={`/cadastro-usuario?id=${u.id}`}
                  >
                    Editar perfil
                  </Link>
                  {user?.funcao === "ADMIN" && (
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => remove(u.id)}
                    >
                      Excluir
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
