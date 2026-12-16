import { exigirAcesso } from '@/lib/supabase/acesso'
import OrcamentosClient from './OrcamentosClient'
import type { Orcamento, Produto } from '@/lib/types/domain'
import { CHAVE_ORDEM_COLUNAS_PLANILHA, normalizarOrdemColunas } from '@/lib/utils/orcamento'

// Aprovar/editar um orçamento gera ou altera o pedido e refaz o lembrete diário da Google Agenda
// (chamada externa) — dá mais tempo que o padrão da Vercel, como na tela de Pedidos.
export const maxDuration = 60

export default async function OrcamentosPage() {
  const supabase = await exigirAcesso('orcamentos')
  const [{ data, error }, { data: produtos }, { data: preferencia }] = await Promise.all([
    supabase.from('orcamentos').select('*').order('data_orcamento', { ascending: false }).order('numero', { ascending: false }),
    supabase.from('produtos').select('*').eq('ativo', true).order('nome', { ascending: true }),
    // Ordem das colunas da planilha escolhida por quem está logado (a política da tabela só deixa
    // ler a própria linha). Sem preferência salva — ou se a leitura falhar — vale a ordem padrão.
    supabase.from('preferencias_usuario').select('valor').eq('chave', CHAVE_ORDEM_COLUNAS_PLANILHA).maybeSingle(),
  ])

  if (error) {
    return <p className="form-error">Erro ao carregar orçamentos: {error.message}</p>
  }

  const ordemColunasPlanilha = normalizarOrdemColunas((preferencia?.valor as { ordem?: unknown } | null)?.ordem)

  return (
    <OrcamentosClient
      orcamentos={(data ?? []) as unknown as Orcamento[]}
      produtos={(produtos ?? []) as Produto[]}
      ordemColunasPlanilha={ordemColunasPlanilha}
    />
  )
}
