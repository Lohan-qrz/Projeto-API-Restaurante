import { useCallback, useEffect, useState } from "react";
import { api } from "../api";
import { usePolling } from "../usePolling";

export default function Cozinha() {
    const load = useCallback(() => api("/pedidos"), []);
    const { data, error, refresh } = usePolling(load, 3000);
    const orders = data.filter((p) =>
        ["AGUARDANDO", "PREPARANDO"].includes(p.status),
    );
    async function advance(p, status) {
        try {
            await api(`/pedidos/${p.id}`, {
                method: "PATCH",
                body: JSON.stringify({ status }),
            });
            refresh();
        } catch (e) {
            alert(e.message);
        }
    }
    return (
        <main className="container py-4">
            <h1 className="h3">Cozinha · Pedidos ativos</h1>
            <p className="text-secondary">
                Atualização automática a cada 3 segundos
            </p>
            {error && <div className="alert alert-danger">{error}</div>}
            <div className="row g-3">
                {orders.map((p) => (
                    <OrderCard key={p.id} order={p} onAdvance={advance} />
                ))}
                {!orders.length && <p>Nenhum pedido aguardando preparo.</p>}
            </div>
            <button className="btn btn-link" onClick={refresh}>
                Atualizar agora
            </button>
        </main>
    );
}
function OrderCard({ order, onAdvance }) {
    return (
        <div className="col-md-6 col-xl-4">
            <article className="card p-3 h-100">
                <h2 className="h5">
                    Pedido #{order.id} · {order.tipo}
                </h2>
                <p>
                    Status: {order.status} ·{" "}
                    {new Date(order.created_at).toLocaleTimeString("pt-BR")}
                </p>
                <OrderItems id={order.id} />
                <button
                    className="btn btn-primary mt-3"
                    onClick={() =>
                        onAdvance(
                            order,
                            order.status === "AGUARDANDO"
                                ? "PREPARANDO"
                                : "ENTREGUE",
                        )
                    }
                >
                    {order.status === "AGUARDANDO"
                        ? "Iniciar preparo"
                        : "Marcar pronto"}
                </button>
            </article>
        </div>
    );
}
function OrderItems({ id }) {
    const [items, setItems] = useState([]);
    useEffect(() => {
        api(`/pedidos/${id}/itens`)
            .then(setItems)
            .catch(() => {});
    }, [id]);
    return (
        <ul>
            {items.map((i) => (
                <li key={i.id}>
                    {i.quantidade} × {i.produto?.nome || i.produto_id}
                    {i.observacao && ` - ${i.observacao}`}
                </li>
            ))}
        </ul>
    );
}
