import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../useAuth";

export default function Produtos() {
  const [products, setProducts] = useState([]);
  const [error, setError] = useState("");
  const { user } = useAuth();
  async function refresh() {
    try {
      setProducts(await api("/produtos"));
    } catch (e) {
      setError(e.message);
    }
  }
  useEffect(() => {
    api("/produtos")
      .then(setProducts)
      .catch((e) => setError(e.message));
  }, []);
  async function remove(id) {
    if (!confirm("Excluir este produto?")) return;
    try {
      await api(`/produtos/${id}`, { method: "DELETE" });
      refresh();
    } catch (e) {
      setError(e.message);
    }
  }
  return (
    <main className="container py-4">
      <header className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="h3">Produtos</h1>
          <p className="text-secondary mb-0">Catálogo conectado à API</p>
        </div>
        <nav>
          <Link className="btn btn-outline-secondary me-2" to="/admin">
            Painel
          </Link>
          <Link className="btn btn-primary" to="/cadastro-produto">
            Novo produto
          </Link>
        </nav>
      </header>
      {error && <div className="alert alert-danger">{error}</div>}
      <div className="table-responsive">
        <table className="table table-hover align-middle">
          <thead>
            <tr>
              <th>Nome</th>
              <th>Categoria</th>
              <th>Preço</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>{p.nome}</td>
                <td>{p.categoria?.nome || p.categoria_id}</td>
                <td>
                  {Number(p.preco).toLocaleString("pt-BR", {
                    style: "currency",
                    currency: "BRL",
                  })}
                </td>
                <td>
                  <Link
                    className="btn btn-sm btn-outline-primary me-2"
                    to={`/cadastro-produto?id=${p.id}`}
                  >
                    Editar
                  </Link>
                  {user?.funcao === "ADMIN" && (
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => remove(p.id)}
                    >
                      Excluir
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {!products.length && (
              <tr>
                <td colSpan="4" className="text-center text-secondary py-4">
                  Nenhum produto cadastrado
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
