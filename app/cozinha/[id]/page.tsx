import { notFound } from 'next/navigation'
import { exigirAcesso } from '@/lib/supabase/acesso'
import type { Orcamento } from '@/lib/types/domain'
import PedidoCozinha from './PedidoCozinha'

// Pedido para a cozinha de um orçamento aprovado (botão no topo da janela do
// orçamento). Como a proposta, fica fora do grupo (protected) para imprimir
// sem a barra lateral, mas exige o mesmo acesso da aba Orçamentos.
export default async function CozinhaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await exigirAcesso('orcamentos')
  const { data } = await supabase.from('orcamentos').select('*').eq('id', id).single()
  if (!data) notFound()
  const orcamento = data as unknown as Orcamento

  if (orcamento.status !== 'aprovado' || orcamento.excluido_em) {
    return (
      <div className="pc-pagina">
        <p className="pc-aviso">
          O pedido para a cozinha do orçamento nº {orcamento.numero} só pode ser emitido depois de salvá-lo com status{' '}
          <strong>Aprovado</strong>.
        </p>
      </div>
    )
  }

  let numeroPedido: number | null = null
  if (orcamento.pedido_id) {
    const { data: pedido } = await supabase.from('pedidos').select('numero').eq('id', orcamento.pedido_id).maybeSingle()
    numeroPedido = pedido?.numero ?? null
  }

  // Horário de Natal (o servidor da Vercel roda em UTC).
  const emitidoEm = new Date()
    .toLocaleString('pt-BR', {
      timeZone: 'America/Fortaleza',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
    .replace(',', '')

  return <PedidoCozinha orcamento={orcamento} numeroPedido={numeroPedido} emitidoEm={emitidoEm} />
}
