-- Desconto no valor total do orçamento (depois dos extras), em % ou em R$.
-- O desconto de cada item fica dentro do JSON `itens` (campos desconto_tipo e
-- desconto de cada item) e não precisa de coluna.
-- Só acrescenta colunas: o código antigo continua funcionando sem elas.
alter table orcamentos
  add column if not exists desconto_tipo text check (desconto_tipo in ('percentual', 'valor')),
  add column if not exists desconto_valor numeric(12,2) not null default 0 check (desconto_valor >= 0);
