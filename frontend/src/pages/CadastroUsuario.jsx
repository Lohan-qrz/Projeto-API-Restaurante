import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../useAuth";

const roles = ["CAIXA", "GARCOM", "COZINHEIRO", "GERENTE", "ADMIN"];

export default function CadastroUsuario() {
  const [params] = useSearchParams();
  const id = params.get("id");
  const navigate = useNavigate();
  const { user } = useAuth();
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    nome: "",
    email: "",
    senha: "",
    funcao: "CAIXA",
    ativo: true,
  });
  useEffect(() => {
    if (!id) return;
    api(`/usuarios/${id}`)
      .then((person) =>
        setForm({
          nome: person.nome,
          email: person.email,
          senha: "",
          funcao: person.funcao,
          ativo: person.ativo ?? true,
        }),
      )
      .catch((err) => setError(err.message));
  }, [id]);
  const set = (key, value) =>
    setForm((current) => ({ ...current, [key]: value }));
  async function submit(event) {
    event.preventDefault();
    setError("");
    try {
      if (id) {
        const payload = {
          nome: form.nome,
          email: form.email,
          funcao: form.funcao,
          ativo: form.ativo,
        };
        if (form.senha) payload.senha = form.senha;
        await api(`/usuarios/${id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await api("/auth/register", {
          method: "POST",
          body: JSON.stringify(form),
        });
      }
      navigate("/usuarios");
    } catch (err) {
      setError(err.message);
    }
  }
  const availableRoles =
    user?.funcao === "ADMIN" ? roles : roles.filter((role) => role !== "ADMIN");
  if (!id && user?.funcao !== "ADMIN")
    return (
      <main className="container py-5">
        <div className="alert alert-warning">
          Somente administradores podem cadastrar usuários.
        </div>
        <Link to="/usuarios">Voltar para usuários</Link>
      </main>
    );
  return (
    <main className="container py-4" style={{ maxWidth: 700 }}>
      <Link to="/usuarios">← Usuários</Link>
      <h1 className="h3 mt-3">
        {id ? "Editar perfil do funcionário" : "Cadastrar usuário"}
      </h1>
      {error && <div className="alert alert-danger">{error}</div>}
      <form className="card p-4" onSubmit={submit}>
        <label className="form-label">Nome</label>
        <input
          className="form-control mb-3"
          required
          value={form.nome}
          onChange={(e) => set("nome", e.target.value)}
        />
        <label className="form-label">E-mail</label>
        <input
          className="form-control mb-3"
          type="email"
          required
          value={form.email}
          onChange={(e) => set("email", e.target.value)}
        />
        <label className="form-label">
          {id ? "Nova senha (opcional)" : "Senha (mínimo 8 caracteres)"}
        </label>
        <input
          className="form-control mb-3"
          type="password"
          required={!id}
          minLength="8"
          value={form.senha}
          onChange={(e) => set("senha", e.target.value)}
        />
        <label className="form-label">Perfil</label>
        <select
          className="form-select mb-3"
          value={form.funcao}
          onChange={(e) => set("funcao", e.target.value)}
        >
          {availableRoles.map((role) => (
            <option value={role} key={role}>
              {role}
            </option>
          ))}
        </select>
        {id && (
          <label className="form-check mb-4">
            <input
              className="form-check-input"
              type="checkbox"
              checked={form.ativo}
              onChange={(e) => set("ativo", e.target.checked)}
            />
            <span className="form-check-label">Funcionário ativo</span>
          </label>
        )}
        <button className="btn btn-primary">
          {id ? "Salvar alterações" : "Cadastrar funcionário"}
        </button>
      </form>
    </main>
  );
}
