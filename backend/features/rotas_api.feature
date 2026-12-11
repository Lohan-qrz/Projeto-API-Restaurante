# language: pt
Funcionalidade: Integracao das rotas da API
  Cenario: Endpoint protegido exige token JWT
    Quando consulto produtos pela API sem token
    Entao a API responde 401

  Cenario: Caixa nao pode alterar catalogo nem criar mesas
    Dado que me autentico como caixa pela API
    Quando tento criar categoria e mesa pela API
    Entao as duas operacoes sao negadas com 403

  Cenario: Gerente acessa as metricas restritas
    Dado que me autentico como gerente pela API
    Quando consulto vendas pela API
    Entao o relatorio retorna status 200

  Cenario: API retorna erro de validacao para produto invalido
    Dado que me autentico como administrador pela API
    Quando tento cadastrar produto com preco zero pela API
    Entao a API retorna erro de validacao 422

  Cenario: Caixa nao pode alterar o valor comercial do pedido
    Dado que me autentico como administrador pela API
    Quando tento alterar o total do pedido autenticado como caixa
    Entao a alteracao de valor e negada com 403

  Cenario: Administrador realiza CRUD de categoria pelas rotas HTTP
    Dado que me autentico como administrador pela API
    Quando crio consulto atualizo e excluo uma categoria pela API
    Entao as respostas HTTP confirmam cada operacao CRUD

  Cenario: Comanda percorre envio cozinha pagamento e fechamento pelas rotas
    Dado que me autentico como administrador pela API
    Quando completo um pedido usando as rotas da aplicacao
    Entao o mesmo pedido e pago uma vez e a mesa fica livre

  Cenario: Garcom cancela pedido e caixa nao consegue paga-lo
    Dado que me autentico como garcom pela API
    Quando cancelo um pedido e tento paga-lo pela API
    Entao o pedido fica cancelado e o pagamento e recusado
