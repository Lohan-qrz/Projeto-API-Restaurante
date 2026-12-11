import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../api";

export default function Pagamento() {
    const [params] = useSearchParams();
    const id = params.get("pedido_id");
    const navigate = useNavigate();
    const [order, setOrder] = useState(null);
    const [method, setMethod] = useState("PIX");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    useEffect(() => {
        if (id)
            api(`/pedidos/${id}`)
                .then(setOrder)
                .catch((e) => setError(e.message));
    }, [id]);
    async function pay() {
        if (!order) return;
        setBusy(true);
        setError("");
        try {
            await api("/pagamentos", {
                method: "POST",
                body: JSON.stringify({
                    pedido_id: order.id,
                    metodo: method,
                    valor: Number(order.total),
                    status: "PAGO",
                    pago_em: new Date().toISOString(),
                }),
            });
            await api(`/pedidos/${order.id}`, {
                method: "PATCH",
                body: JSON.stringify({ status: "PAGO" }),
            });
            navigate("/caixa");
        } catch (e) {
            setError(e.message);
        } finally {
            setBusy(false);
        }
    }
    return (
        <main className="container py-4" style={{ maxWidth: 700 }}>
            <Link to="/caixa">← Caixa</Link>
            <h1 className="h3 mt-3">Receber pagamento</h1>
            {error && <div className="alert alert-danger">{error}</div>}
            {!id ? (
                <p>Selecione um pedido na tela do caixa.</p>
            ) : (
                order && (
                    <section className="card p-4">
                        <p>
                            Pedido #{order.id} · {order.tipo} · {order.status}
                        </p>
                        <strong className="fs-3 mb-3">
                            {Number(order.total).toLocaleString("pt-BR", {
                                style: "currency",
                                currency: "BRL",
                            })}
                        </strong>
                        <label className="form-label">Forma de pagamento</label>
                        <select
                            className="form-select mb-4"
                            value={method}
                            onChange={(e) => setMethod(e.target.value)}
                        >
                            <option value="PIX">PIX</option>
                            <option value="CARTAO">Cartão</option>
                            <option value="DINHEIRO">Dinheiro</option>
                        </select>
                        <button
                            className="btn btn-primary"
                            disabled={busy || order.status === "PAGO"}
                            onClick={pay}
                        >
                            {busy
                                ? "Registrando..."
                                : order.status === "PAGO"
                                  ? "Pagamento registrado"
                                  : "Confirmar pagamento"}
                        </button>
                    </section>
                )
            )}
        </main>
    );
}
