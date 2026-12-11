import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../useAuth";

export default function Categorias() {
  const { user } = useAuth();
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const load = async () => setCategories(await api("/categorias"));
  useEffect(() => {
    let active = true;
    api("/categorias")
      .then((rows) => {
        if (active) setCategories(rows);
      })
      .catch((err) => {
        if (active) setError(err.message);
      });
    return () => {
      active = false;
    };
  }, []);

  async function save(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    try {
      await api(editing ? `/categorias/${editing.id}` : "/categorias", {
        method: editing ? "PUT" : "POST",
        body: JSON.stringify({ nome: name.trim() }),
      });
      setName("");
      setEditing(null);
      setSuccess(editing ? "Categoria atualizada." : "Categoria criada.");
      await load();
    } catch (err) {
      setError(err.message);
    }
  }
  async function remove(category) {
    if (!window.confirm(`Excluir a categoria ${category.nome}?`)) return;
    setError("");
    try {
      await api(`/categorias/${category.id}`, { method: "DELETE" });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="container py-4">
      <header className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="h3 mb-1">Categorias</h1>
          <p className="text-secondary mb-0">
            Organize os produtos do cardápio.
          </p>
        </div>
        <Link className="btn btn-outline-secondary" to="/produtos">
          Produtos
        </Link>
      </header>
      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}
      {success && (
        <div className="alert alert-success" role="status">
          {success}
        </div>
      )}
      <form className="d-flex gap-2 align-items-end mb-4" onSubmit={save}>
        <div className="flex-grow-1" style={{ maxWidth: 480 }}>
          <label className="form-label" htmlFor="category-name">
            {editing ? "Editar categoria" : "Nova categoria"}
          </label>
          <input
            id="category-name"
            className="form-control"
            required
            maxLength={100}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </div>
        <button className="btn btn-primary">
          {editing ? "Salvar" : "Adicionar"}
        </button>
        {editing && (
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={() => {
              setEditing(null);
              setName("");
            }}
          >
            Cancelar
          </button>
        )}
      </form>
      <div className="table-responsive">
        <table className="table table-hover align-middle">
          <thead>
            <tr>
              <th>Categoria</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((category) => (
              <tr key={category.id}>
                <td>{category.nome}</td>
                <td>
                  <button
                    className="btn btn-sm btn-outline-primary me-2"
                    onClick={() => {
                      setEditing(category);
                      setName(category.nome);
                    }}
                  >
                    Editar
                  </button>
                  {user?.funcao === "ADMIN" && (
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => remove(category)}
                    >
                      Excluir
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {!categories.length && (
              <tr>
                <td colSpan="2" className="text-center text-secondary py-4">
                  Nenhuma categoria cadastrada.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
