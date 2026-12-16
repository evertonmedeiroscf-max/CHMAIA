import type { EntidadeTipo, ItemOrcamento, SecaoOrcamento, TipoDesconto } from '@/lib/types/domain'

const arredondar = (v: number) => Math.round((v + Number.EPSILON) * 100) / 100

// Desconto em reais que um desconto (% ou R$) representa sobre `base`. Nunca
// passa do valor da base (o preço não fica negativo): mais de 100% ou mais
// reais do que o valor valem como "tudo". Arredondado em centavos, para a
// soma das linhas na tela bater com o total.
export function calcularDesconto(base: number, tipo: TipoDesconto | null | undefined, valor: number | null | undefined): number {
  if (!tipo || !valor || valor <= 0 || base <= 0) return 0
  const desconto = tipo === 'percentual' ? base * (Math.min(valor, 100) / 100) : valor
  return Math.min(arredondar(desconto), base)
}

// Mesma lógica das planilhas de custo: peso total = peso/kg × quantidade,
// valor = valor unitário × quantidade. peso_kg null (comum em itens de
// Serviço) simplesmente não gera peso total.
export function pesoTotalItem(item: ItemOrcamento): number {
  return (item.peso_kg ?? 0) * item.quantidade
}

// Valor do item antes do desconto.
export function valorBrutoItem(item: ItemOrcamento): number {
  return item.valor_unit * item.quantidade
}

// Quanto o desconto do item tira (em R$).
export function descontoItem(item: ItemOrcamento): number {
  return calcularDesconto(valorBrutoItem(item), item.desconto_tipo, item.desconto)
}

// Valor do item JÁ com o desconto do próprio item.
export function valorItem(item: ItemOrcamento): number {
  return valorBrutoItem(item) - descontoItem(item)
}

export function subtotalSecao(secao: SecaoOrcamento): { peso: number; valor: number } {
  return secao.itens.reduce(
    (acc, item) => ({ peso: acc.peso + pesoTotalItem(item), valor: acc.valor + valorItem(item) }),
    { peso: 0, valor: 0 }
  )
}

// "Panelinha para adicionar" é opcional: na proposta aparece como valor
// por pessoa a acrescentar ("R$12,00 POR PESSOA"), fora do total do
// cardápio — igual ao modelo de proposta do usuário.
export const SECAO_OPCIONAL = 'Panelinha para adicionar'

export function secaoOpcional(secao: SecaoOrcamento): boolean {
  return secao.nome.trim().toLowerCase() === SECAO_OPCIONAL.toLowerCase()
}

// Soma das seções que entram no preço (comida + serviço, sem as opcionais)
// — é o "Total" antes dos extras, igual às planilhas de referência.
export function subtotalGeral(secoes: SecaoOrcamento[]): number {
  return secoes.filter((s) => !secaoOpcional(s)).reduce((soma, secao) => soma + subtotalSecao(secao).valor, 0)
}

// Preço por pessoa de uma seção opcional, com o mesmo % de extras do
// orçamento (é o valor que o cliente acrescenta se quiser o adicional).
export function valorOpcionalPorPessoa(secao: SecaoOrcamento, percentualExtras: number, numeroPessoas: number | null) {
  if (!numeroPessoas) return 0
  return (subtotalSecao(secao).valor * (1 + percentualExtras / 100)) / numeroPessoas
}

export interface ResumoOrcamento {
  // Soma dos itens (já com o desconto de cada item).
  subtotal: number
  extras: number
  // Desconto dado no total (em R$), depois dos extras.
  desconto: number
  valorTotal: number
  valorPorPessoa: number
}

export interface DescontoTotal {
  tipo: TipoDesconto | null
  valor: number
}

// Extras (ex.: 12%, 6%) incide sobre o total de entradas+serviço (já com os
// descontos dos itens); o desconto no total vem por último, sobre o valor com
// extras — é o valor que o cliente vê. Valor por pessoa divide o valor final
// pelo número de pessoas do evento.
export function calcularResumo(
  secoes: SecaoOrcamento[],
  percentualExtras: number,
  numeroPessoas: number | null,
  descontoTotal: DescontoTotal | null = null
): ResumoOrcamento {
  const subtotal = subtotalGeral(secoes)
  const extras = subtotal * (percentualExtras / 100)
  const desconto = descontoTotal ? calcularDesconto(subtotal + extras, descontoTotal.tipo, descontoTotal.valor) : 0
  const valorTotal = subtotal + extras - desconto
  const valorPorPessoa = numeroPessoas ? valorTotal / numeroPessoas : 0
  return { subtotal, extras, desconto, valorTotal, valorPorPessoa }
}

// Regra de equipe do modelo de orçamento do usuário: auxiliares = 1 a cada
// 20 pessoas + 1 só para as taças; garçons = 1 a cada 50 pessoas na bebida
// + 1 a cada 20 na comida (o maître conta como garçom). Arredonda para
// baixo, com no mínimo 1 em cada frente — no modelo, 50 pessoas → 3
// auxiliares + 3 garçons (2 garçons + maître) = 6.
export function sugerirEquipe(pessoas: number): { auxiliares: number; garcons: number } {
  const porFaixa = (divisor: number) => Math.max(1, Math.floor(pessoas / divisor))
  return {
    auxiliares: porFaixa(20) + 1,
    garcons: porFaixa(50) + porFaixa(20),
  }
}

// Ponto de partida de um orçamento novo: só as seções Mesa fixa (comida,
// com peso) e Serviços, sem nenhum item — os itens entram pelo "+ do
// catálogo" ou "+ item". Mais seções podem ser adicionadas depois.
export function planilhaModelo(): SecaoOrcamento[] {
  return [
    { nome: 'Mesa fixa', tipo: 'comida', itens: [] },
    { nome: 'Serviços', tipo: 'servico', itens: [] },
  ]
}

// Opções fixas do nome de seção da planilha (seletor no cabeçalho de cada
// seção), na ordem em que aparecem. O tipo é o sugerido ao escolher —
// "Serviços" não tem peso; as demais são comida.
export const SECOES_ORCAMENTO: { nome: string; tipo: SecaoOrcamento['tipo'] }[] = [
  { nome: 'Para começar', tipo: 'comida' },
  { nome: 'Mesa fixa', tipo: 'comida' },
  { nome: 'Panelinha para adicionar', tipo: 'comida' },
  { nome: 'Serviços', tipo: 'servico' },
  { nome: 'Mini refeição', tipo: 'comida' },
  { nome: 'Refeição', tipo: 'comida' },
]

// Colunas da planilha de itens do orçamento, na ordem padrão. O "#" (primeira)
// e o "×" de remover (última) são fixos; estas aqui cada usuário reordena no
// próprio perfil (botão "Ordem das colunas").
export type ColunaPlanilha = 'item' | 'peso_kg' | 'valor_unit' | 'peso_total' | 'quantidade' | 'desconto' | 'valor'

export const COLUNAS_PLANILHA: { chave: ColunaPlanilha; rotulo: string }[] = [
  { chave: 'item', rotulo: 'Item' },
  { chave: 'peso_kg', rotulo: 'Peso Kg' },
  { chave: 'valor_unit', rotulo: 'Valor Unit.' },
  { chave: 'peso_total', rotulo: 'Peso total' },
  { chave: 'quantidade', rotulo: 'Qtd.' },
  { chave: 'desconto', rotulo: 'Desconto' },
  { chave: 'valor', rotulo: 'Valor' },
]

export const ORDEM_PADRAO_COLUNAS_PLANILHA: ColunaPlanilha[] = COLUNAS_PLANILHA.map((c) => c.chave)

// Chave, em preferencias_usuario, onde fica a ordem que o usuário escolheu.
export const CHAVE_ORDEM_COLUNAS_PLANILHA = 'orcamento_planilha_colunas'

// Ordem válida a partir do que veio salvo: ignora o que não é coluna (ou está
// repetido) e encaixa coluna nova — criada depois que a ordem foi salva — logo
// após a que a precede na ordem padrão, em vez de largá-la no fim.
export function normalizarOrdemColunas(salva: unknown): ColunaPlanilha[] {
  const resultado: ColunaPlanilha[] = []
  if (Array.isArray(salva)) {
    for (const k of salva) {
      if (ORDEM_PADRAO_COLUNAS_PLANILHA.includes(k as ColunaPlanilha) && !resultado.includes(k as ColunaPlanilha)) {
        resultado.push(k as ColunaPlanilha)
      }
    }
  }
  ORDEM_PADRAO_COLUNAS_PLANILHA.forEach((chave, i) => {
    if (resultado.includes(chave)) return
    const anterior = i > 0 ? resultado.indexOf(ORDEM_PADRAO_COLUNAS_PLANILHA[i - 1]) : -1
    resultado.splice(anterior + 1, 0, chave)
  })
  return resultado
}

export const DIAS_VALIDADE_ORCAMENTO = 30

// % de extras com que o orçamento começa, conforme o tipo de cliente:
// 12% para PJ (pessoa jurídica) e 6% para PF (pessoa física). Pode ser
// alterado em cada orçamento (inclusive para 0) no campo "% extras".
export const PERCENTUAL_EXTRAS_PADRAO: Record<EntidadeTipo, number> = { PJ: 12, PF: 6 }

// Validade da proposta: sempre 30 dias corridos após a data do orçamento.
// Conta em UTC sobre a data "yyyy-MM-dd" para não pular/perder um dia por
// causa do fuso horário.
export function calcularValidade(dataOrcamento: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dataOrcamento)) return null
  const data = new Date(`${dataOrcamento}T00:00:00Z`)
  data.setUTCDate(data.getUTCDate() + DIAS_VALIDADE_ORCAMENTO)
  return data.toISOString().slice(0, 10)
}
