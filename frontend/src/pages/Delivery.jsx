import { useCallback } from "react";
import { api } from "../api";
import { usePolling } from "../usePolling";

export default function Delivery() {
    const load = useCallback(() => api("/integracoes/ifood/pedidos"), []);
    const { data, error, refresh } = usePolling(load, 5000);
    return (
        <main className="container py-4">
            <h1 className="h3">Delivery · iFood</h1>
            <p className="text-secondary">Pedidos recebidos pela integração</p>
            {error && <div className="alert alert-danger">{error}</div>}
            <div className="row g-3">
                {data.map((p) => (
                    <div className="col-md-6 col-xl-4" key={p.id}>
                        <article className="card p-3 h-100">
                            <h2 className="h5">
                                Pedido externo {p.ifood_order_id}
                            </h2>
                            <p>Status: {p.status_ifood}</p>
                            <p>
                                Recebido em:{" "}
                                {new Date(p.sincronizado_em).toLocaleString(
                                    "pt-BR",
                                )}
                            </p>
                            <pre className="small text-wrap">
                                {JSON.stringify(
                                    p.payload_json?.customer || {},
                                    null,
                                    2,
                                )}
                            </pre>
                        </article>
                    </div>
                ))}
            </div>
            {!data.length && !error && <p>Nenhum pedido integrado ainda.</p>}
            <button className="btn btn-link" onClick={refresh}>
                Atualizar
            </button>
        </main>
    );
}
