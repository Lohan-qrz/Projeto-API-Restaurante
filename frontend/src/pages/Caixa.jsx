import { useCallback } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { usePolling } from "../usePolling";

export default function Caixa() {
    const load = useCallback(() => api("/pedidos"), []);
    const { data, error, refresh } = usePolling(load, 4000);
    const orders = data.filter(
        (p) => !["PAGO", "CANCELADO"].includes(p.status),
    );
    return (
        <main className="container py-4">
            <h1 className="h3">Caixa · Pedidos</h1>
            <p className="text-secondary">
                Pedidos atualizados automaticamente
            </p>
            {error && <div className="alert alert-danger">{error}</div>}
            <div className="table-responsive">
                <table className="table">
                    <thead>
                        <tr>
                            <th>Pedido</th>
                            <th>Tipo</th>
                            <th>Status</th>
                            <th>Total</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.map((p) => (
                            <tr key={p.id}>
                                <td>#{p.id}</td>
                                <td>{p.tipo}</td>
                                <td>{p.status}</td>
                                <td>
                                    {Number(p.total).toLocaleString("pt-BR", {
                                        style: "currency",
                                        currency: "BRL",
                                    })}
                                </td>
                                <td>
                                    <Link
                                        className="btn btn-sm btn-primary"
                                        to={`/pagamento?pedido_id=${p.id}`}
                                    >
                                        Receber
                                    </Link>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <button className="btn btn-link" onClick={refresh}>
                Atualizar
            </button>
        </main>
    );
}
