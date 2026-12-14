-- Categorias do Estoque passam a ser gravadas em MAIÚSCULAS, como já eram os nomes dos itens.
-- Só o texto da categoria muda: preço, custo, quantidade e as datas de atualização não são
-- tocados (os gatilhos de data só agem quando esses valores mudam).
-- Aplicar DEPOIS de publicar o código: a versão anterior do sistema esperava a grafia antiga.
update estoque_itens set categoria = upper(categoria) where categoria <> upper(categoria);
