// Tipos de domínio usados pela aplicação (formulários, filtros, listagens).
// As constantes abaixo são a fonte única da verdade para os valores
// permitidos — usadas tanto na validação (Zod) quanto nos <select>/filtros.

export const ENTIDADE_TIPOS = ['PF', 'PJ'] as const
export type EntidadeTipo = (typeof ENTIDADE_TIPOS)[number]
// Como o tipo aparece nas telas; no banco continua gravado só "PF"/"PJ".
export const ENTIDADE_LABEL: Record<EntidadeTipo, string> = {
  PF: 'Pessoa Física - PF',
  PJ: 'Pessoa Jurídica - PJ',
}

// A ordem aqui é a ordem das opções nas telas (Pedidos e Despesas). A primeira
// é também o padrão de uma despesa nova.
export const FORMAS_PAGAMENTO = [
  'Pix',
  'Cartão de crédito',
  'Cartão de débito',
  'Transferência bancária',
  'Boleto',
  'Dinheiro',
] as const
export type FormaPagamento = (typeof FORMAS_PAGAMENTO)[number]

export const STATUS_PEDIDO = ['pendente', '50% pago', 'pago'] as const
export type StatusPedido = (typeof STATUS_PEDIDO)[number]

export const STATUS_ORCAMENTO = ['pendente', 'enviado', 'aprovado', 'recusado'] as const
export type StatusOrcamento = (typeof STATUS_ORCAMENTO)[number]
export const STATUS_ORCAMENTO_LABEL: Record<StatusOrcamento, string> = {
  pendente: 'Pendente',
  enviado: 'Enviado para cliente',
  aprovado: 'Aprovado',
  recusado: 'Recusado',
}

export const CATEGORIAS_DESPESA = [
  'Aluguel/Equipamento',
  'Despesas pessoais',
  'Insumo Bebidas',
  'Insumo Embalagens',
  'Insumo Frios e Laticínios',
  'Insumo Hortifruti',
  'Insumo Limpeza',
  'Insumo Mercearia',
  'Insumo Proteínas',
  'Insumos/Compras',
  'Mão de obra',
  'Outras despesas',
  'Transporte',
] as const
export type CategoriaDespesa = (typeof CATEGORIAS_DESPESA)[number]

// As 7 categorias de sempre. A lista completa mostrada na tela (ver
// lib/utils/categoriasEstoque.ts) soma a ela as categorias novas que o usuário
// criar ao cadastrar um item — por isso o tipo da categoria é texto livre.
export const CATEGORIAS_ESTOQUE = [
  'BEBIDAS',
  'EMBALAGENS',
  'FRIOS E LATICÍNIOS',
  'HORTIFRUTI',
  'MERCEARIA',
  'PRODUTOS PRONTOS',
  'PROTEÍNAS',
] as const
export type CategoriaEstoque = string

export const UNIDADES_MEDIDA = ['KG', 'L', 'UND', 'CX', 'PCT'] as const
export type UnidadeMedida = (typeof UNIDADES_MEDIDA)[number]

export const TIPOS_MOVIMENTO = ['entrada', 'saida'] as const
export type TipoMovimento = (typeof TIPOS_MOVIMENTO)[number]

export interface Pedido {
  id: string
  numero: number
  data_venda: string
  data_evento: string | null
  hora_evento: string | null
  cliente: string
  valor_total: number
  valor_pago: number
  falta_pagar: number
  entidade: EntidadeTipo
  emissao_nota: boolean
  forma_pagamento: FormaPagamento | null
  banco: string | null
  data_pagamento: string | null
  status: StatusPedido
  // Id do evento correspondente na Google Agenda (null se a integração não
  // estiver configurada ou o pedido não tiver data/hora de evento — ver
  // lib/google/calendar.ts). Gerenciado automaticamente pelas actions, nunca
  // aparece no formulário.
  google_calendar_event_id: string | null
  created_by: string | null
  created_at: string
  updated_at: string
}

export const TIPOS_PRODUTO = ['comida', 'servico'] as const
export type TipoProduto = (typeof TIPOS_PRODUTO)[number]

// Catálogo reaproveitável ao montar um Orçamento — ver o seletor "do
// catálogo" em OrcamentoItensEditor, que usa peso_kg_padrao/valor_unit_padrao
// pra preencher um novo item sem precisar digitar do zero. `ativo=false`
// aposenta um produto sem apagar o histórico de orçamentos que já o usaram
// (o item fica gravado com os valores da época dentro do orçamento).
export interface Produto {
  id: string
  nome: string
  tipo: TipoProduto
  categoria: string | null
  peso_kg_padrao: number | null
  valor_unit_padrao: number
  observacao: string | null
  ativo: boolean
  created_by: string | null
  created_at: string
  updated_at: string
}

// Uma linha da lista de itens de uma seção do orçamento (ex.: um salgado
// dentro de "Mesa Fixa", ou "Hora Chef" dentro de "Serviço"). peso_kg é
// null para itens sem peso (a maioria dos itens de Serviço) — nesse caso a
// coluna "Peso total" não se aplica.
export interface ItemOrcamento {
  nome: string
  peso_kg: number | null
  valor_unit: number
  quantidade: number
  // Nota livre do item neste orçamento (ex.: "sem cebola", "mínimo 20
  // unidades"). Vem preenchida com a observação do produto quando o item
  // é inserido do catálogo, e pode ser editada. Opcional porque orçamentos
  // antigos foram gravados sem ela.
  observacao?: string | null
  // Desconto só neste item (sobre valor unitário × quantidade): em % ou em R$.
  // Opcional porque orçamentos antigos foram gravados sem ele.
  desconto_tipo?: TipoDesconto | null
  desconto?: number | null
}

// Desconto dado em porcentagem ou em reais.
export type TipoDesconto = 'percentual' | 'valor'

// Uma seção da planilha de custo (ex.: "Mesa Fixa", "Prato Quente",
// "Serviço") — o nome é livre porque cada evento usa nomes diferentes
// ("Volante", "Prato Principal" etc.). `tipo` só controla se a seção
// mostra as colunas de peso (comida) ou não (serviço).
export interface SecaoOrcamento {
  nome: string
  tipo: 'comida' | 'servico'
  itens: ItemOrcamento[]
}

// Proposta enviada a um cliente em potencial, antes de virar um Pedido
// confirmado. `pedido_id` só é preenchido quando o orçamento é convertido
// (ver converterEmPedido em app/(protected)/orcamentos/actions.ts) — a
// partir daí ele não pode ser convertido de novo.
//
// `itens` é o detalhamento por seções (ver SecaoOrcamento) no formato das
// planilhas de custo do usuário — quando preenchido, `valor_total` é
// recalculado a partir dele no servidor (ver actions.ts), em vez de vir do
// campo digitado no formulário.
export interface Orcamento {
  id: string
  numero: number
  data_orcamento: string
  cliente: string
  entidade: EntidadeTipo
  data_evento: string | null
  hora_evento: string | null
  descricao: string | null
  valor_total: number
  validade: string | null
  status: StatusOrcamento
  pedido_id: string | null
  // Preenchido quando o orçamento é "excluído": ele continua na lista,
  // realçado em vermelho, e pode ser restaurado (null = ativo).
  excluido_em: string | null
  numero_pessoas: number | null
  percentual_extras: number
  // Desconto no valor total do orçamento (depois dos extras): em % ou em R$.
  // null/0 = sem desconto.
  desconto_tipo: TipoDesconto | null
  desconto_valor: number
  itens: SecaoOrcamento[]
  created_by: string | null
  created_at: string
  updated_at: string
}

export interface Despesa {
  id: string
  data: string
  categoria: CategoriaDespesa
  descricao: string
  valor: number
  forma_pagamento: FormaPagamento | null
  created_by: string | null
  created_at: string
  updated_at: string
}

// preco_corrente/custo_unidade/marca_fornecedor são digitados pelo usuário.
// valor_total_estoque é sempre calculado pelo banco (custo_unidade ×
// quantidade_atual). data_atualizacao_preco e data_atualizacao_estoque
// também são automáticas — marcadas sozinhas quando o preço/custo ou a
// quantidade mudam (ver triggers em 0016_estoque_colunas_detalhadas.sql) —
// nunca aparecem como campo editável no formulário.
export interface EstoqueItem {
  id: string
  nome: string
  categoria: CategoriaEstoque
  unidade_medida: UnidadeMedida
  preco_corrente: number | null
  // Fator de correção. null = sem valor (nunca assumido como 1).
  fc: number | null
  // true = a importação do FC não conseguiu obter a informação do arquivo de
  // origem com clareza; a tela realça o item até alguém preencher o FC.
  fc_sem_origem: boolean
  custo_unidade: number | null
  data_atualizacao_preco: string | null
  marca_fornecedor: string | null
  // Texto livre digitado no formulário do item (opcional).
  observacao: string | null
  quantidade_minima: number
  quantidade_atual: number
  valor_total_estoque: number
  data_atualizacao_estoque: string | null
  created_at: string
  updated_at: string
}

// Ficha técnica de preparo (aba "Fichas técnicas"). Hoje só existe o tipo
// "bases" (planilha: FICHA TÉCNICA DE PREPARO - BASES). Custos e pesos
// calculados (peso bruto, preço unitário, custo total, custo do kg) NÃO são
// gravados — ver lib/utils/fichaTecnica.ts.
export const TIPOS_FICHA = ['bases', 'finalizacao'] as const
export type TipoFicha = (typeof TIPOS_FICHA)[number]
export const TIPO_FICHA_LABEL: Record<TipoFicha, string> = {
  bases: 'Ficha técnica - Base',
  finalizacao: 'Ficha técnica - Finalização',
}
// Texto da faixa do meio no topo da ficha (igual ao da planilha).
export const TIPO_FICHA_TITULO: Record<TipoFicha, string> = {
  bases: 'FICHA TÉCNICA DE PREPARO - BASES',
  finalizacao: 'FICHA TÉCNICA DE PREPARO - FINALIZAÇÃO',
}

// BASE: tem rendimento (kg) e custo do kg. FINALIZAÇÃO: gerada a partir da Base
// do mesmo produto, tem markup e "serve" (porções) e não tem rendimento.
export interface FichaTecnica {
  id: string
  tipo: TipoFicha
  nome: string
  rendimento_kg: number | null
  markup: number | null
  serve: number | null
  data_atualizacao: string | null
  modo_preparo: string | null
  // Nome da aba da planilha de origem (só para rastreio).
  nome_aba: string | null
  created_at: string
  updated_at: string
}

// Cada linha aponta para UM item do Estoque OU para UMA ficha de Base — ou para
// nenhum dos dois quando a importação não conseguiu associar com clareza
// (sem_origem): aí o campo fica em branco, a tela realça a linha e mostra
// `ingrediente_origem` (o nome que estava no arquivo) e o motivo. Peso líquido e
// FC podem ser nulos: o sistema não assume valor que o arquivo não trouxe.
export interface FichaTecnicaIngrediente {
  id: string
  ficha_id: string
  ordem: number
  estoque_item_id: string | null
  ficha_ingrediente_id: string | null
  ingrediente_origem: string | null
  sem_origem: boolean
  sem_origem_motivo: string | null
  observacao: string | null
  peso_liquido: number | null
  fc: number | null
  medida_caseira: string | null
}

// Dados do item do Estoque que a ficha usa (unidade e Preço do Kg = preco_corrente).
export type ItemEstoqueFicha = Pick<
  EstoqueItem,
  'id' | 'nome' | 'categoria' | 'unidade_medida' | 'preco_corrente' | 'fc'
>

export interface EstoqueMovimento {
  id: string
  item_id: string
  tipo: TipoMovimento
  quantidade: number
  data: string
  motivo: string | null
  // Preenchido quando o movimento veio da confirmação de um item de nota de
  // compra (ver NotaCompraItem) — usado só para, ao excluir o movimento,
  // devolver esse item para "pendente" em vez de deixar a nota inconsistente.
  nota_item_id: string | null
  created_by: string | null
  created_at: string
}

export const STATUS_NOTA_COMPRA = [
  'processando',
  'aguardando_aprovacao',
  'aprovada',
  'concluida',
  'falha_leitura',
] as const
export type StatusNotaCompra = (typeof STATUS_NOTA_COMPRA)[number]

// Comprovante de compra (nota fiscal, recibo, cupom, print) lido por IA em
// duas etapas: aprovar em Despesas grava a despesa geral (status vira
// 'aprovada'); confirmar os itens em Estoque (ver NotaCompraItem) lança as
// entradas reais de estoque (status vira 'concluida' quando não sobra item
// pendente). Ver components/plano em supabase/migrations/0024_notas_compra.sql.
export interface NotaCompra {
  id: string
  arquivo_path: string
  nome_exibicao: string | null
  mime_type: string
  estabelecimento: string | null
  data_compra: string | null
  valor_total_lido: number | null
  status: StatusNotaCompra
  despesa_id: string | null
  erro_processamento: string | null
  created_by: string | null
  created_at: string
  updated_at: string
}

// Uma linha (produto) identificada pela IA numa nota de compra.
// `estoque_item_id`/`quantidade`/`valor_total` começam com o que a IA leu e
// só ficam definitivos quando `validado` vira true (confirmação manual na
// tela de Estoque, nunca automática).
export interface NotaCompraItem {
  id: string
  nota_id: string
  texto_original: string
  estoque_item_id: string | null
  quantidade: number
  valor_total: number
  confianca: number | null
  validado: boolean
  created_at: string
}

// Rastreia emissão/pagamento da nota fiscal de um pedido — independente do
// status de pagamento do próprio pedido, pois na prática uma nota pode ser
// paga em data/condição diferente da venda que a originou.
//
// O ciclo de vida é automático (trigger `sync_nota_fiscal_from_pedido` no
// banco): quando o pedido tem "emissão de nota" marcada como Sim, uma linha
// aqui é criada automaticamente (copiando venda/valor/pago do pedido) — o
// usuário só preenche número da nota e data de emissão. Se a emissão do
// pedido voltar para Não: a nota é excluída se ainda não tinha número, ou
// marcada como `cancelada` se já tinha (documento fiscal numerado não some
// sozinho). `previsao_pagamento` é sempre `data_emissao + 15 dias`
// (coluna gerada pelo banco, não é editável).
export interface NotaFiscal {
  id: string
  pedido_id: string
  numero_nota: string | null
  valor: number
  valor_pago: number
  falta_pagar: number
  data_emissao: string | null
  previsao_pagamento: string | null
  pago: boolean
  cancelada: boolean
  forma_pagamento: FormaPagamento | null
  banco: string | null
  data_pagamento: string | null
  created_by: string | null
  created_at: string
  updated_at: string
}

// Formato usado pela listagem: nota fiscal com os dados do pedido vinculado
// (cliente, número da venda, data da venda) já unidos via join.
export interface NotaFiscalComPedido extends NotaFiscal {
  pedido_numero: number
  pedido_cliente: string
  pedido_data_venda: string
}

export const OPERACOES_HISTORICO = ['insert', 'update', 'delete'] as const
export type OperacaoHistorico = (typeof OPERACOES_HISTORICO)[number]

// Uma linha do histórico de alterações — gravada automaticamente por
// trigger (ver registrar_historico() em 0015_historico_alteracoes.sql)
// sempre que um usuário cria, edita ou exclui algo em qualquer tabela de
// negócio. dados_antigos/dados_novos são o retrato completo da linha antes
// e depois; a tela de Histórico calcula o "o que mudou" comparando os dois.
export interface HistoricoAlteracao {
  id: string
  tabela: string
  registro_id: string | null
  operacao: OperacaoHistorico
  dados_antigos: Record<string, unknown> | null
  dados_novos: Record<string, unknown> | null
  usuario_id: string | null
  usuario_email: string | null
  criado_em: string
}

export const TIPOS_USUARIO = ['usuario', 'adm'] as const
export type TipoUsuario = (typeof TIPOS_USUARIO)[number]

// Chaves usadas tanto no array `paginas` do usuário quanto no `href` das
// rotas em NavBar — mudar aqui exige atualizar as policies em
// 0009_usuarios_paginas_acesso.sql (usuario_tem_acesso) também.
export const PAGINAS_SISTEMA = [
  { key: 'dashboard', label: 'Resumo financeiro (mensal)' },
  { key: 'resumo-anual', label: 'Resumo financeiro (anual)' },
  { key: 'orcamentos', label: 'Orçamentos' },
  { key: 'produtos', label: 'Produtos' },
  { key: 'pedidos', label: 'Pedidos' },
  { key: 'notas-fiscais', label: 'Relatório NF' },
  { key: 'despesas', label: 'Despesas' },
  { key: 'estoque', label: 'Estoque' },
  { key: 'fichas-tecnicas', label: 'Fichas técnicas' },
] as const
export type PaginaSistema = (typeof PAGINAS_SISTEMA)[number]['key']

// Espelho de auth.users criado automaticamente (trigger no banco) a cada
// novo cadastro, sempre com aprovado=false. Sem uma linha aprovada aqui,
// o usuário fica preso na tela de espera em (protected)/layout.tsx — e o
// bloqueio vale também no banco (RLS exige usuario_esta_aprovado()), não
// só na interface. Só quem tem tipo='adm' aprova cadastros e define quem
// mais é ADM (RLS exige usuario_e_adm() nas policies de update). `paginas`
// controla quais abas o usuário vê e quais dados ele lê/grava — ADM
// ignora essa lista e sempre tem acesso a tudo (ver usuario_tem_acesso()).
export interface Usuario {
  id: string
  email: string
  aprovado: boolean
  tipo: TipoUsuario
  paginas: string[]
  created_at: string
  updated_at: string
}
