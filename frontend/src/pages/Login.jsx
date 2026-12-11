import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../useAuth";
import { homeForRole } from "../roleHome";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const loggedUser = await login(email, senha);
      navigate(homeForRole(loggedUser.funcao), { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="container min-vh-100 d-flex align-items-center justify-content-center">
      <section
        className="card shadow-sm p-4"
        style={{ width: "min(100%, 420px)" }}
      >
        <h1 className="h3 mb-1">Sistema de Restaurante</h1>
        <p className="text-secondary">Entre com sua conta</p>
        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}
        <form onSubmit={submit}>
          <label className="form-label" htmlFor="email">
            E-mail
          </label>
          <input
            className="form-control mb-3"
            id="email"
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <label className="form-label" htmlFor="senha">
            Senha
          </label>
          <input
            className="form-control mb-4"
            id="senha"
            type="password"
            autoComplete="current-password"
            required
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
          />
          <button className="btn btn-primary w-100" disabled={busy}>
            {busy ? "Entrando..." : "Entrar"}
          </button>
        </form>
      </section>
    </main>
  );
}
