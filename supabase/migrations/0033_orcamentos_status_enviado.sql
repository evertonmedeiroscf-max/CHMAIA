-- Novo status de orçamento: "enviado" (proposta enviada ao cliente,
-- aguardando resposta). Só amplia os valores aceitos; nada que já está
-- gravado muda.
alter table orcamentos drop constraint if exists orcamentos_status_check;
alter table orcamentos add constraint orcamentos_status_check
  check (status in ('pendente', 'enviado', 'aprovado', 'recusado'));
