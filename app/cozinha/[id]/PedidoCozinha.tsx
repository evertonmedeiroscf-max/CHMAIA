import BotaoImprimir from '@/app/proposta/[id]/BotaoImprimir'
import type { ItemOrcamento, Orcamento } from '@/lib/types/domain'
import { formatDateBR } from '@/lib/utils/format'
import { secaoOpcional } from '@/lib/utils/orcamento'

const quantidade = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 3 })

// Cada linha do cupom: quantidade, nome completo (com peso/tamanho, que é o
// que a cozinha precisa) e a observação do item. Nunca mostra preço.
function Itens({ itens }: { itens: ItemOrcamento[] }) {
  return (
    <ul className="pc-itens">
      {itens.map((item, i) => (
        <li key={i}>
          <span className="pc-qtde">{quantidade.format(item.quantidade)}</span>
          <div>
            <div>{item.nome}</div>
            {item.observacao?.trim() && <div className="pc-obs">OBS.: {item.observacao.trim()}</div>}
          </div>
        </li>
      ))}
    </ul>
  )
}

// Pedido de produção no formato de cupom (modelo do usuário). Os itens de
// "Panelinha para adicionar" ficam de fora: são oferta opcional, não entram
// no valor do orçamento. Serviços vão num bloco separado, depois da comida.
export default function PedidoCozinha({
  orcamento,
  numeroPedido,
  emitidoEm,
}: {
  orcamento: Orcamento
  // null quando o orçamento aprovado ainda não tem pedido vinculado.
  numeroPedido: number | null
  emitidoEm: string
}) {
  const secoes = orcamento.itens.filter((s) => !secaoOpcional(s))
  const comida = secoes.filter((s) => s.tipo === 'comida').flatMap((s) => s.itens)
  const servicos = secoes.filter((s) => s.tipo === 'servico').flatMap((s) => s.itens)

  return (
    <div className="pc-pagina">
      {/* A proposta define @page A4 para o site inteiro; o cupom usa o papel escolhido na impressora. */}
      <style>{'@media print { @page { size: auto; margin: 0; } html, body { background: #fff !important; } }'}</style>
      <div className="pc-acoes">
        <BotaoImprimir />
      </div>

      <article className="pc-cupom">
        <header className="pc-topo">
          <strong>CHEF HILANA MAIA</strong>
          <span>PEDIDO PARA A COZINHA</span>
        </header>

        <div className="pc-dados">
          <div className="pc-destaque">
            DATA DO EVENTO: {orcamento.data_evento ? formatDateBR(orcamento.data_evento) : 'A DEFINIR'}
          </div>
          <div className="pc-destaque">
            HORA DO EVENTO: {orcamento.hora_evento ? orcamento.hora_evento.slice(0, 5) : 'A DEFINIR'}
          </div>
          <div>
            Nº DE PESSOAS: <strong>{orcamento.numero_pessoas ?? 'A DEFINIR'}</strong>
          </div>
          <div>
            CLIENTE: <strong>{orcamento.cliente}</strong>
          </div>
          {orcamento.descricao?.trim() && <div>EVENTO: {orcamento.descricao.trim()}</div>}
          <div className="pc-destaque">
            {numeroPedido === null ? `ORÇAMENTO: ${orcamento.numero}` : `PEDIDO: ${numeroPedido}`}
          </div>
          <div>EMISSÃO: {emitidoEm}</div>
        </div>

        <div className="pc-cabecalho-itens">
          <span className="pc-qtde">QTDE</span>
          <span>DESCRIÇÃO</span>
        </div>
        {comida.length > 0 ? <Itens itens={comida} /> : <p className="pc-vazio">Nenhum item de comida.</p>}

        {servicos.length > 0 && (
          <>
            <h2 className="pc-bloco">SERVIÇOS</h2>
            <Itens itens={servicos} />
          </>
        )}
      </article>
    </div>
  )
}
