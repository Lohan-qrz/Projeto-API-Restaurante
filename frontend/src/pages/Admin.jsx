import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../useAuth";

export default function Admin() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [metrics, setMetrics] = useState(null);
    const [error, setError] = useState("");
    useEffect(() => {
        Promise.all([
            api("/relatorios/vendas"),
            api("/relatorios/faturamento"),
            api("/relatorios/ticket-medio"),
            api("/relatorios/produtos-mais-vendidos"),
            api("/relatorios/vendas-por-funcionario"),
        ])
            .then(([vendas, faturamento, ticket, produtos, funcionarios]) =>
                setMetrics({
                    ...vendas,
                    ...faturamento,
                    ...ticket,
                    produtos,
                    funcionarios,
                }),
            )
            .catch((e) => setError(e.message));
    }, []);
    function exit() {
        logout();
        navigate("/");
    }
    return (
        <main className="container py-4">
            <header className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h1 className="h3">Painel do restaurante</h1>
                    <p className="text-secondary">
                        Olá, {user?.nome} · {user?.funcao}
                    </p>
                </div>
                <button className="btn btn-outline-secondary" onClick={exit}>
                    Sair
                </button>
            </header>
            {error && <div className="alert alert-warning">{error}</div>}
            <div className="row g-3 mb-4">
                {[
                    ["Pedidos concluídos", metrics?.total_pedidos ?? "—"],
                    [
                        "Vendas concluídas",
                        metrics
                            ? Number(metrics.valor_total).toLocaleString(
                                  "pt-BR",
                                  { style: "currency", currency: "BRL" },
                              )
                            : "—",
                    ],
                    [
                        "Recebido",
                        metrics
                            ? Number(metrics.faturamento_total).toLocaleString(
                                  "pt-BR",
                                  { style: "currency", currency: "BRL" },
                              )
                            : "—",
                    ],
                    [
                        "Ticket médio",
                        metrics
                            ? Number(metrics.ticket_medio).toLocaleString(
                                  "pt-BR",
                                  { style: "currency", currency: "BRL" },
                              )
                            : "—",
                    ],
                ].map(([label, value]) => (
                    <div className="col-md-4" key={label}>
                        <section className="card p-3 h-100">
                            <span className="text-secondary">{label}</span>
                            <strong className="fs-4">{value}</strong>
                        </section>
                    </div>
                ))}
            </div>
            <div className="row g-4 mb-4">
                <section className="col-lg-6">
                    <h2 className="h5">Produtos mais vendidos</h2>
                    <div className="table-responsive">
                        <table className="table table-sm align-middle">
                            <thead>
                                <tr>
                                    <th>Produto</th>
                                    <th>Unidades</th>
                                </tr>
                            </thead>
                            <tbody>
                                {(metrics?.produtos || []).map((item) => (
                                    <tr key={item.produto}>
                                        <td>{item.produto}</td>
                                        <td>{item.quantidade}</td>
                                    </tr>
                                ))}
                                {metrics && !metrics.produtos.length && (
                                    <tr>
                                        <td
                                            colSpan="2"
                                            className="text-secondary"
                                        >
                                            Sem vendas concluídas.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>
                <section className="col-lg-6">
                    <h2 className="h5">Vendas por funcionário</h2>
                    <div className="table-responsive">
                        <table className="table table-sm align-middle">
                            <thead>
                                <tr>
                                    <th>Funcionário</th>
                                    <th>Total vendido</th>
                                </tr>
                            </thead>
                            <tbody>
                                {(metrics?.funcionarios || []).map((item) => (
                                    <tr key={item.funcionario}>
                                        <td>{item.funcionario}</td>
                                        <td>
                                            {Number(
                                                item.total_vendas,
                                            ).toLocaleString("pt-BR", {
                                                style: "currency",
                                                currency: "BRL",
                                            })}
                                        </td>
                                    </tr>
                                ))}
                                {metrics && !metrics.funcionarios.length && (
                                    <tr>
                                        <td
                                            colSpan="2"
                                            className="text-secondary"
                                        >
                                            Sem vendas concluídas.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>
            <nav className="d-flex flex-wrap gap-2">
                <Link className="btn btn-primary" to="/produtos">
                    Produtos
                </Link>
                {user?.funcao === "ADMIN" && (
                    <Link className="btn btn-outline-primary" to="/usuarios">
                        Usuários
                    </Link>
                )}
                <Link className="btn btn-outline-secondary" to="/atendimento">
                    Atendimento
                </Link>
                <Link className="btn btn-outline-secondary" to="/caixa">
                    Caixa
                </Link>
                <Link className="btn btn-outline-secondary" to="/cozinha">
                    Cozinha
                </Link>
                <Link className="btn btn-outline-secondary" to="/delivery">
                    Delivery
                </Link>
            </nav>
        </main>
    );
}
