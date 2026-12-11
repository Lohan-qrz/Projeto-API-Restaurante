# language: pt
Funcionalidade: Autenticacao e controle de acesso
  Cenario: Login com credenciais validas
    Dado que estou autenticado como administrador
    Entao recebo um token valido

  Cenario: Login rejeita senha incorreta
    Quando tento autenticar com senha incorreta
    Entao a autenticacao e rejeitada

  Cenario: Rotas protegidas rejeitam requisicoes sem token
    Quando tento acessar uma rota protegida sem token
    Entao a requisicao e negada por falta de autenticacao
