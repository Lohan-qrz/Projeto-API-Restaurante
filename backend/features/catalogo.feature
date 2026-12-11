# language: pt
Funcionalidade: Cadastro e catalogo
  Cenario: Categorias produtos e mesas suportam CRUD
    Dado que estou autenticado como administrador
    Quando crio atualizo consulto e removo categoria produto e mesa
    Entao as operacoes CRUD terminam corretamente

  Cenario: Validacoes rejeitam produto com preco invalido
    Dado que estou autenticado como administrador
    Quando tento criar produto com preco zero
    Entao a validacao rejeita o produto

  Cenario: Itens de pedido podem ser alterados e removidos
    Dado que estou autenticado como administrador
    Quando atualizo e removo um item de pedido
    Entao a quantidade atualizada e persistida e o item removido
