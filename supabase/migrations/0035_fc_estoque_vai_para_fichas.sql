-- O FC de um ingrediente que é item do Estoque só se altera no Estoque: quando o FC de um item muda lá,
-- as linhas de ficha técnica que usam esse item passam a ter o mesmo FC (item sem FC = 1, sem correção).
--
-- SECURITY DEFINER de propósito: quem edita o Estoque pode não ter acesso a 'fichas-tecnicas', e as linhas
-- das fichas só aceitam gravação de quem tem esse acesso. A função só mexe na coluna fc, só das linhas do
-- próprio item que mudou, e o search_path fica fixo.
--
-- Só age quando o FC do item MUDA: as linhas que já estão com FC diferente do Estoque não são tocadas
-- até alguém alterar o FC do item (ou salvar a ficha pela tela, que também usa o FC do Estoque).
create or replace function propagar_fc_estoque_para_fichas()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update fichas_tecnicas_ingredientes
     set fc = coalesce(new.fc, 1)
   where estoque_item_id = new.id
     and fc is distinct from coalesce(new.fc, 1);
  return new;
end;
$$;

drop trigger if exists trg_estoque_fc_para_fichas on estoque_itens;
create trigger trg_estoque_fc_para_fichas
after update of fc on estoque_itens
for each row
when (new.fc is distinct from old.fc)
execute function propagar_fc_estoque_para_fichas();
