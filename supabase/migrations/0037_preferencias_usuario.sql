-- Preferências de cada usuário (ex.: a ordem das colunas da planilha do
-- orçamento). Uma linha por usuário e por chave; o valor é um JSON livre.
-- Cada pessoa só enxerga e mexe nas próprias linhas (user_id = auth.uid()),
-- então a preferência acompanha o login em qualquer computador e uma pessoa
-- nunca altera a de outra.
create table if not exists preferencias_usuario (
  user_id uuid not null references auth.users(id) on delete cascade,
  chave text not null check (length(chave) between 1 and 80),
  valor jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, chave)
);

create trigger trg_preferencias_usuario_updated_at
before update on preferencias_usuario
for each row execute function set_updated_at();

alter table preferencias_usuario enable row level security;

create policy "preferencias_usuario_select_proprio" on preferencias_usuario
  for select to authenticated using (user_id = auth.uid());
create policy "preferencias_usuario_insert_proprio" on preferencias_usuario
  for insert to authenticated with check (user_id = auth.uid());
create policy "preferencias_usuario_update_proprio" on preferencias_usuario
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "preferencias_usuario_delete_proprio" on preferencias_usuario
  for delete to authenticated using (user_id = auth.uid());
