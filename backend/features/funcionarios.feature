# language: pt
Funcionalidade: Gerenciamento de funcionarios
  Cenario: Gerente edita funcionario mas nao pode promover a administrador
    Dado que estou autenticado como gerente
    Quando edito um funcionario e tento promover alguem a administrador
    Entao o perfil do funcionario muda e a promocao e negada
