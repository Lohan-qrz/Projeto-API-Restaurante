import { useCallback, useState } from "react";
import { api } from "../api";
import { usePolling } from "../usePolling";
import { useAuth } from "../useAuth";

const money = (value) =>
  Number(value || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

export default function Pedidos() {
  const [status, setStatus] = useState("");
  const load = useCallback(async () => {
    const pedidos = await api("/pedidos");
    return Promise.all(
      pedidos.map(async (pedido) => ({
        ...pedido,
        itens: await api(`/pedidos/${pedido.id}/itens`),
      })),
    );
  }, []);
  const { data, error, refresh } = usePolling(load, 5000);
  const { user } = useAuth();
  const [actionError, setActionError] = useState("");
  const [cancelingId, setCancelingId] = useState(null);
  const pedidos = data.filter((pedido) => !status || pedido.status === status);
  const canCancel = ["ADMIN", "GERENTE", "GARCOM"].includes(user?.funcao);

  async function cancelOrder(pedido) {
    if (!window.confirm(`Cancelar o pedido #${pedido.id}?`)) return;
    setActionError("");
    setCancelingId(pedido.id);
    try {
      await api(`/pedidos/${pedido.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: "CANCELADO" }),
      });
      await refresh();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setCancelingId(null);
    }
  }

  return (
    <main className="container py-4">
      <header className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
        <div>
          <h1 className="h3 mb-1">Pedidos realizados</h1>
          <p className="text-secondary mb-0">
            Histórico atualizado automaticamente
          </p>
        </div>
        <div>
          <label className="form-label" htmlFor="filtro-status">
            Status
          </label>
          <select
            id="filtro-status"
            className="form-select"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="">Todos</option>
            {["AGUARDANDO", "PREPARANDO", "ENTREGUE", "PAGO", "CANCELADO"].map(
              (value) => (
                <option key={value}>{value}</option>
              ),
            )}
          </select>
        </div>
      </header>
      {error && <div className="alert alert-danger">{error}</div>}
      {actionError && <div className="alert alert-danger">{actionError}</div>}
      <div className="table-responsive">
        <table className="table table-hover align-middle">
          <thead>
            <tr>
              <th>Pedido</th>
              <th>Data</th>
              <th>Tipo</th>
              <th>Cliente</th>
              <th>Responsável</th>
              <th>Itens</th>
              <th>Status</th>
              <th>Total</th>
              {canCancel && <th>Ações</th>}
            </tr>
          </thead>
          <tbody>
            {pedidos.map((pedido) => (
              <tr key={pedido.id}>
                <td>#{pedido.id}</td>
                <td>
                  {pedido.created_at
                    ? new Date(pedido.created_at).toLocaleString("pt-BR")
                    : "—"}
                </td>
                <td>{pedido.tipo}</td>
                <td>
                  {pedido.tipo === "MESA"
                    ? "Presencial"
                    : pedido.cliente?.nome || "—"}
                </td>
                <td>{pedido.usuario?.nome || "—"}</td>
                <td>
                  {pedido.itens.map((item) => (
                    <div key={item.id}>
                      {item.quantidade} ×{" "}
                      {item.produto?.nome || `Produto ${item.produto_id}`}
                      {item.observacao && ` · ${item.observacao}`}
                    </div>
                  ))}
                </td>
                <td>{pedido.status}</td>
                <td>{money(pedido.total)}</td>
                {canCancel && (
                  <td>
                    {!['PAGO', 'CANCELADO'].includes(pedido.status) && (
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        disabled={cancelingId === pedido.id}
                        onClick={() => cancelOrder(pedido)}
                      >
                        {cancelingId === pedido.id ? "Cancelando..." : "Cancelar pedido"}
                      </button>
                    )}
                  </td>
                )}
              </tr>
            ))}
            {!pedidos.length && (
              <tr>
                <td colSpan={canCancel ? 9 : 8} className="text-center text-secondary py-4">
                  Nenhum pedido encontrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <button
        type="button"
        className="btn btn-outline-secondary"
        onClick={refresh}
      >
        Atualizar agora
      </button>
    </main>
  );
}
