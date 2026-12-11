# language: pt
Funcionalidade: Atendimento por comanda
  Cenario: Itens novos sao acrescentados ao mesmo pedido e pagos juntos
    Dado que estou autenticado como garcom
    Quando envio itens em momentos diferentes na mesma comanda e pago no caixa
    Entao o pedido conserva o mesmo identificador total e historico

  Cenario: Fechar comanda libera mesa e preserva historico do pedido
    Dado que estou autenticado como administrador
    Quando fecho a comanda de uma mesa ocupada
    Entao a comanda fecha a mesa fica livre e os itens continuam consultaveis
