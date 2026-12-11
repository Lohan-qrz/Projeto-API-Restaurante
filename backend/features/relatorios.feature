# language: pt
Funcionalidade: Relatorios e metricas
  Cenario: Caixa nao acessa metricas restritas
    Dado que estou autenticado como caixa
    Quando tento consultar metricas de gestao
    Entao o acesso as metricas e negado

  Cenario: Gerente consulta todas as metricas
    Dado que estou autenticado como gerente
    Quando consulto todas as metricas
    Entao todas as metricas sao calculadas
