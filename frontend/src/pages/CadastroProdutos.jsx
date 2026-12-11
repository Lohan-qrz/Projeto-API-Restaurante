import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../api";

export default function CadastroProduto() {
  const [params] = useSearchParams();
  const id = params.get("id");
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    nome: "",
    descricao: "",
    preco: "",
    categoria_id: "",
  });
  useEffect(() => {
    api("/categorias")
      .then(setCategories)
      .catch((e) => setError(e.message));
    if (id)
      api(`/produtos/${id}`)
        .then((p) =>
          setForm({
            nome: p.nome,
            descricao: p.descricao || "",
            preco: p.preco,
            categoria_id: p.categoria_id,
          }),
        )
        .catch((e) => setError(e.message));
  }, [id]);
  async function submit(e) {
    e.preventDefault();
    setError("");
    try {
      const body = {
        ...form,
        preco: Number(form.preco),
        categoria_id: Number(form.categoria_id),
      };
      await api(id ? `/produtos/${id}` : "/produtos", {
        method: id ? "PUT" : "POST",
        body: JSON.stringify(body),
      });
      navigate("/produtos");
    } catch (err) {
      setError(err.message);
    }
  }
  return (
    <main className="container py-4" style={{ maxWidth: 760 }}>
      <Link to="/produtos">← Produtos</Link>
      <h1 className="h3 mt-3">{id ? "Editar produto" : "Novo produto"}</h1>
      {error && <div className="alert alert-danger">{error}</div>}
      <form className="card p-4 mt-3" onSubmit={submit}>
        <label className="form-label">Nome</label>
        <input
          className="form-control mb-3"
          required
          value={form.nome}
          onChange={(e) => setForm({ ...form, nome: e.target.value })}
        />
        <label className="form-label">Descrição</label>
        <textarea
          className="form-control mb-3"
          value={form.descricao}
          onChange={(e) => setForm({ ...form, descricao: e.target.value })}
        />
        <label className="form-label">Categoria</label>
        <select
          className="form-select mb-3"
          required
          value={form.categoria_id}
          onChange={(e) => setForm({ ...form, categoria_id: e.target.value })}
        >
          <option value="">Selecione</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nome}
            </option>
          ))}
        </select>
        <label className="form-label">Preço</label>
        <input
          className="form-control mb-4"
          type="number"
          min="0.01"
          step="0.01"
          required
          value={form.preco}
          onChange={(e) => setForm({ ...form, preco: e.target.value })}
        />
        <button className="btn btn-primary">Salvar</button>
      </form>
    </main>
  );
}
