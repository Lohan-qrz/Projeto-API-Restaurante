import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../useAuth";
import { usePolling } from "../usePolling";

export default function Comanda() {
  const [params] = useSearchParams();
  const comandaId = params.get("comanda_id");
  const mesaNumero = params.get("mesa_numero") || params.get("mesa_id");
  const { user } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState("");
  const [productId, setProductId] = useState("");
  const [qty, setQty] = useState(1);
  const [obs, setObs] = useState("");
  const [message, setMessage] = useState("");
  const [sendError, setSendError] = useState("");
  const [sending, setSending] = useState(false);
  const [closing, setClosing] = useState(false);
  const loadItems = useCallback(
    () =>
      comandaId ? api(`/comandas/${comandaId}/itens`) : Promise.resolve([]),
    [comandaId],
  );
  const { data: items, error, refresh } = usePolling(loadItems);
  const loadSummary = useCallback(
    () =>
      comandaId ? api(`/comandas/${comandaId}/resumo`) : Promise.resolve(null),
    [comandaId],
  );
  const { data: summary, refresh: refreshSummary } = usePolling(loadSummary);
  const requestedItems = [
    ...(summary?.pedido?.itens || []).map((item) => ({
      ...item,
      enviado: true,
    })),
    ...items.map((item) => ({ ...item, enviado: false })),
  ];
  const pedidoTotal = Number(summary?.pedido?.total || 0);
  const pendingTotal = items.reduce(
    (sum, item) => sum + Number(item.preco_unitario) * Number(item.quantidade),
    0,
  );
  useEffect(() => {
    api("/produtos")
      .then(setProducts)
      .catch((e) => setMessage(e.message));
    api("/categorias")
      .then(setCategories)
      .catch((e) => setMessage(e.message));
  }, []);
  async function addItem(e) {
    e.preventDefault();
    const p = products.find((x) => x.id === Number(productId));
    try {
      await api(`/comandas/${comandaId}/itens`, {
        method: "POST",
        body: JSON.stringify({
          produto_id: p.id,
          quantidade: Number(qty),
          preco_unitario: Number(p.preco),
          observacao: obs,
        }),
      });
      setObs("");
      refresh();
    } catch (e) {
      setMessage(e.message);
    }
  }
  async function removeItem(itemId) {
    try {
      await api(`/comandas/${comandaId}/itens/${itemId}`, { method: "DELETE" });
      await refresh();
    } catch (e) {
      setMessage(e.message);
    }
  }
  async function sendKitchen() {
    setSending(true);
    setSendError("");
    setMessage("");
    try {
      if (!comandaId)
        throw new Error(
          "Esta tela não está ligada a uma comanda. Volte às mesas e abra a comanda novamente.",
        );
      const result = await api(`/comandas/${comandaId}/enviar-cozinha`, {
        method: "POST",
        body: JSON.stringify({}),
      });
      setMessage(
        `Pedido #${result.pedido.id} enviado com ${result.quantidade_itens} item(ns). Os próximos envios incluirão somente novos itens.`,
      );
      await refresh();
      await refreshSummary();
    } catch (e) {
      setSendError(e.message);
    } finally {
      setSending(false);
    }
  }
  async function closeComanda() {
    if (!window.confirm("Fechar esta comanda e liberar a mesa?")) return;
    setClosing(true);
    setSendError("");
    try {
      await api(`/comandas/${comandaId}/fechar`, { method: "POST" });
      navigate("/atendimento", { replace: true });
    } catch (e) {
      setSendError(e.message);
      setClosing(false);
    }
  }
  return (
    <main className="container py-4">
      <Link to="/atendimento">← Mesas</Link>
      <h1 className="h3 mt-3">Comanda da mesa {mesaNumero}</h1>
      {["ADMIN", "GERENTE", "GARCOM"].includes(user?.funcao) && (
        <button
          type="button"
          className="btn btn-outline-danger mb-3"
          disabled={closing || !comandaId}
          onClick={closeComanda}
        >
          {closing ? "Fechando..." : "Fechar comanda"}
        </button>
      )}
      {message && (
        <div className="alert alert-success" role="status">
          {message}
        </div>
      )}
      {(sendError || error) && (
        <div className="alert alert-danger" role="alert">
          {sendError || error}
        </div>
      )}
      <div className="row g-4">
        <section className="col-lg-7">
          {summary?.pedido && (
            <h2 className="h5">
              Pedido único #{summary.pedido.id} · acumulado para pagamento
            </h2>
          )}
          <h3 className="h6 mt-3">Tudo que foi pedido nesta comanda</h3>
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Produto</th>
                  <th className="text-end text-nowrap">Qtd.</th>
                  <th className="text-end text-nowrap">Preço</th>
                  <th className="text-end">Envio</th>
                  <th className="text-end">Ações</th>
                </tr>
              </thead>
              <tbody>
                {requestedItems.map((i) => (
                  <tr key={`${i.enviado ? "pedido" : "pendente"}-${i.id}`}>
                    <td>
                      {i.produto?.nome || i.produto_id}
                      <small className="d-block text-secondary">
                        {i.observacao}
                      </small>
                    </td>
                    <td className="text-end">{i.quantidade}</td>
                    <td className="text-end text-nowrap">
                      {(Number(i.preco_unitario) * i.quantidade).toLocaleString(
                        "pt-BR",
                        { style: "currency", currency: "BRL" },
                      )}
                    </td>
                    <td className="text-end text-nowrap">
                      {i.enviado ? "Enviado" : "Pendente"}
                    </td>
                    <td className="text-end">
                      {!i.enviado && (
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => removeItem(i.id)}
                          aria-label={`Remover ${i.produto?.nome || "item"}`}
                        >
                          Remover
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {!requestedItems.length && (
                  <tr>
                    <td colSpan="5" className="text-center text-secondary">
                      Nenhum item adicionado.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <strong>
            Total acumulado:{" "}
            {(pedidoTotal + pendingTotal).toLocaleString("pt-BR", {
              style: "currency",
              currency: "BRL",
            })}
          </strong>
        </section>
        <form className="col-lg-5" onSubmit={addItem}>
          <label className="form-label">Categoria</label>
          <select
            className="form-select mb-2"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            <option value="">Todas as categorias</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.nome}
              </option>
            ))}
          </select>
          <label className="form-label">Produto</label>
          <select
            className="form-select mb-2"
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
            required
          >
            <option value="">Selecione</option>
            {products
              .filter(
                (p) => !categoryId || String(p.categoria_id) === categoryId,
              )
              .map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nome} · R$ {p.preco}
                </option>
              ))}
          </select>
          <label className="form-label">Quantidade</label>
          <input
            className="form-control mb-2"
            type="number"
            min="1"
            value={qty}
            onChange={(e) => setQty(e.target.value)}
          />
          <label className="form-label">Observação</label>
          <input
            className="form-control mb-3"
            value={obs}
            onChange={(e) => setObs(e.target.value)}
          />
          <button className="btn btn-outline-primary me-2">
            Adicionar item
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={sending || !comandaId || !items.length}
            onClick={sendKitchen}
          >
            {sending
              ? "Enviando..."
              : !items.length
                ? "Adicione itens para enviar"
                : "Enviar para cozinha"}
          </button>
        </form>
      </div>
    </main>
  );
}
