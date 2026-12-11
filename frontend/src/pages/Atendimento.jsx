import { useCallback, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api";
import { usePolling } from "../usePolling";
import { useAuth } from "../useAuth";

export default function Atendimento() {
  const load = useCallback(async () => {
    const [mesas, comandas] = await Promise.all([
      api("/mesas"),
      api("/comandas"),
    ]);
    return mesas
      .sort((a, b) => Number(a.numero) - Number(b.numero))
      .map((mesa) => ({
        ...mesa,
        comanda: comandas.find(
          (c) => Number(c.mesa_id) === Number(mesa.id) && c.status === "ABERTA",
        ),
      }));
  }, []);
  const { data: mesas, error, refresh } = usePolling(load);
  const navigate = useNavigate();
  const { user } = useAuth();
  const [numero, setNumero] = useState("");
  const [formError, setFormError] = useState("");
  const [creating, setCreating] = useState(false);
  async function createTable(event) {
    event.preventDefault();
    setCreating(true);
    setFormError("");
    try {
      await api("/mesas", {
        method: "POST",
        body: JSON.stringify({ numero: Number(numero), status: "LIVRE" }),
      });
      setNumero("");
      await refresh();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setCreating(false);
    }
  }
  async function open(mesa) {
    try {
      const comanda = await api("/comandas", {
        method: "POST",
        body: JSON.stringify({ mesa_id: mesa.id, status: "ABERTA" }),
      });
      await api(`/mesas/${mesa.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: "OCUPADA" }),
      });
      navigate(`/comanda?comanda_id=${comanda.id}&mesa_numero=${mesa.numero}`);
    } catch (err) {
      alert(err.message);
    }
  }
  return (
    <main className="container py-4">
      <h1 className="h3">Atendimento · Mesas</h1>
      {error && <div className="alert alert-danger">{error}</div>}
      {formError && <div className="alert alert-danger">{formError}</div>}
      {["ADMIN", "GERENTE"].includes(user?.funcao) && (
        <form
          className="d-flex gap-2 align-items-end mt-3"
          onSubmit={createTable}
        >
          <div>
            <label className="form-label" htmlFor="numero-mesa">
              Nova mesa
            </label>
            <input
              id="numero-mesa"
              className="form-control"
              type="number"
              min="1"
              required
              value={numero}
              onChange={(event) => setNumero(event.target.value)}
            />
          </div>
          <button className="btn btn-outline-primary" disabled={creating}>
            {creating ? "Criando..." : "Criar mesa"}
          </button>
        </form>
      )}
      <div className="row g-3 mt-2">
        {mesas.map((m) => (
          <div className="col-sm-6 col-lg-3" key={m.id}>
            <section className="card p-3">
              <h2 className="h5">Mesa {m.numero}</h2>
              <p>Status: {m.status}</p>
              {m.comanda ? (
                <Link
                  className="btn btn-outline-primary"
                  to={`/comanda?comanda_id=${m.comanda.id}&mesa_numero=${m.numero}`}
                >
                  Ver comanda
                </Link>
              ) : (
                <button className="btn btn-primary" onClick={() => open(m)}>
                  Abrir comanda
                </button>
              )}
            </section>
          </div>
        ))}
      </div>
      <button className="btn btn-link mt-3" onClick={refresh}>
        Atualizar
      </button>
    </main>
  );
}
