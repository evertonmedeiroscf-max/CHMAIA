'use client'

import type { ReactNode } from 'react'
import type { ItemOrcamento, Produto, SecaoOrcamento, TipoDesconto } from '@/lib/types/domain'
import {
  calcularResumo,
  COLUNAS_PLANILHA,
  type ColunaPlanilha,
  descontoItem,
  normalizarOrdemColunas,
  pesoTotalItem,
  SECOES_ORCAMENTO,
  secaoOpcional,
  subtotalSecao,
  sugerirEquipe,
  valorBrutoItem,
  valorItem,
  valorOpcionalPorPessoa,
} from '@/lib/utils/orcamento'
import { formatCurrency } from '@/lib/utils/format'
import OrdemColunasPlanilha from './OrdemColunasPlanilha'
import SeletorCatalogo from './SeletorCatalogo'

const ITEM_VAZIO: ItemOrcamento = { nome: '', peso_kg: null, valor_unit: 0, quantidade: 1, observacao: null }

const kg = (v: number, casas = 3) => `${v.toLocaleString('pt-BR', { maximumFractionDigits: casas })} kg`

const numero = (valor: string) => (valor === '' ? 0 : Number(valor.replace(',', '.')) || 0)

// Largura de cada coluna (a do Item é o que sobra) e o texto do cabeçalho.
const LARGURA_COLUNA: Record<ColunaPlanilha, number | undefined> = {
  item: undefined,
  peso_kg: 86,
  valor_unit: 104,
  peso_total: 92,
  quantidade: 76,
  desconto: 138,
  valor: 118,
}
const ROTULO_COLUNA = Object.fromEntries(COLUNAS_PLANILHA.map((c) => [c.chave, c.rotulo])) as Record<ColunaPlanilha, string>

// Desconto em % ou em R$: seletor do tipo + valor. `valor` null = campo vazio.
function CampoDesconto({
  tipo,
  valor,
  onChange,
  rotulo,
}: {
  tipo: TipoDesconto
  valor: number | null
  onChange: (tipo: TipoDesconto, valor: number | null) => void
  rotulo: string
}) {
  return (
    <div className="planilha-desconto-campo">
      <select
        value={tipo}
        aria-label={`Tipo do desconto (${rotulo})`}
        onChange={(e) => onChange(e.target.value as TipoDesconto, valor)}
      >
        <option value="percentual">%</option>
        <option value="valor">R$</option>
      </select>
      <input
        type="number"
        step="any"
        min="0"
        max={tipo === 'percentual' ? 100 : undefined}
        className="num"
        value={valor ?? ''}
        placeholder="0"
        aria-label={`Desconto (${rotulo})`}
        onChange={(e) => onChange(tipo, e.target.value === '' ? null : numero(e.target.value))}
      />
    </div>
  )
}

// Planilha de orçamento no formato do "modelo orçamento.xlsx" do usuário:
// uma tabela contínua (Item / Peso Kg / Valor Unit. / Peso total / Qtd. /
// Desconto / Valor) com as seções em faixas ("Mesa Fixa", "Jantar",
// "Serviço"...), total e "por pessoa" de cada seção, Peso Total Comida /
// Comida por Pessoa, e o fechamento (Valor Total, % extras, Desconto no
// total, Valor por Pessoa). O desconto de cada item já abate o valor do item;
// o desconto no total vem depois dos extras.
//
// A sequência das colunas (menos o "#" e o "×") é de cada usuário, escolhida
// no botão "Ordem das colunas" e gravada no perfil dele. Toda linha da tabela
// — itens, totais, por pessoa e fechamento — é montada na ordem escolhida.
export default function OrcamentoItensEditor({
  secoes,
  onChangeSecoes,
  percentualExtras,
  onChangePercentualExtras,
  numeroPessoas,
  produtos,
  ordemColunas,
  onChangeOrdemColunas,
  descontoTipo,
  descontoValor,
  onChangeDesconto,
}: {
  secoes: SecaoOrcamento[]
  onChangeSecoes: (secoes: SecaoOrcamento[]) => void
  percentualExtras: number
  onChangePercentualExtras: (valor: number) => void
  numeroPessoas: number | null
  produtos: Produto[]
  ordemColunas: ColunaPlanilha[]
  onChangeOrdemColunas: (ordem: ColunaPlanilha[]) => Promise<string | undefined>
  descontoTipo: TipoDesconto
  descontoValor: number | null
  onChangeDesconto: (tipo: TipoDesconto, valor: number | null) => void
}) {
  const colunas = normalizarOrdemColunas(ordemColunas)
  const resumo = calcularResumo(secoes, percentualExtras, numeroPessoas, { tipo: descontoTipo, valor: descontoValor ?? 0 })
  const pessoas = numeroPessoas || 0
  const porPessoa = (v: number) => (pessoas ? v / pessoas : 0)

  const secoesComida = secoes.filter((s) => s.tipo === 'comida' && !secaoOpcional(s))
  const comida = secoesComida.reduce(
    (acc, s) => {
      const sub = subtotalSecao(s)
      return { peso: acc.peso + sub.peso, valor: acc.valor + sub.valor }
    },
    { peso: 0, valor: 0 }
  )
  const equipe = pessoas ? sugerirEquipe(pessoas) : null

  function atualizarSecao(index: number, patch: Partial<SecaoOrcamento>) {
    onChangeSecoes(secoes.map((s, i) => (i === index ? { ...s, ...patch } : s)))
  }

  function removerSecao(index: number) {
    const secao = secoes[index]
    const temConteudo = secao.itens.some((it) => it.nome || it.valor_unit)
    if (temConteudo && !confirm(`Remover a seção "${secao.nome || 'sem nome'}" e todos os itens dela?`)) return
    onChangeSecoes(secoes.filter((_, i) => i !== index))
  }

  function moverSecao(index: number, delta: number) {
    const destino = index + delta
    if (destino < 0 || destino >= secoes.length) return
    const copia = [...secoes]
    ;[copia[index], copia[destino]] = [copia[destino], copia[index]]
    onChangeSecoes(copia)
  }

  // Nova seção já vem com a primeira opção do seletor ainda não usada
  // naquele tipo (ex.: depois de "Mesa fixa", a próxima de comida).
  function adicionarSecao(tipo: SecaoOrcamento['tipo']) {
    const usadas = new Set(secoes.map((s) => s.nome))
    const opcoes = SECOES_ORCAMENTO.filter((o) => o.tipo === tipo)
    const nome = (opcoes.find((o) => !usadas.has(o.nome)) ?? opcoes[0]).nome
    onChangeSecoes([...secoes, { nome, tipo, itens: [] }])
  }

  function atualizarItem(secaoIndex: number, itemIndex: number, patch: Partial<ItemOrcamento>) {
    const secao = secoes[secaoIndex]
    atualizarSecao(secaoIndex, { itens: secao.itens.map((it, i) => (i === itemIndex ? { ...it, ...patch } : it)) })
  }

  function removerItem(secaoIndex: number, itemIndex: number) {
    const secao = secoes[secaoIndex]
    atualizarSecao(secaoIndex, { itens: secao.itens.filter((_, i) => i !== itemIndex) })
  }

  function adicionarItem(secaoIndex: number) {
    const secao = secoes[secaoIndex]
    atualizarSecao(secaoIndex, { itens: [...secao.itens, { ...ITEM_VAZIO }] })
  }

  // Itens do catálogo entram depois dos já preenchidos; uma linha ainda em
  // branco (a que o modelo cria) é substituída em vez de ficar sobrando.
  function adicionarDoCatalogo(secaoIndex: number, selecionados: Produto[]) {
    if (!selecionados.length) return
    const secao = secoes[secaoIndex]
    const preenchidos = secao.itens.filter((it) => it.nome.trim() || it.valor_unit)
    const novos: ItemOrcamento[] = selecionados.map((p) => ({
      nome: p.nome,
      peso_kg: p.peso_kg_padrao,
      valor_unit: p.valor_unit_padrao,
      quantidade: 1,
      observacao: p.observacao,
    }))
    atualizarSecao(secaoIndex, { itens: [...preenchidos, ...novos] })
  }

  // Célula de um item na coluna `coluna` (a tabela monta as colunas na ordem do usuário).
  function celulaItem(
    coluna: ColunaPlanilha,
    item: ItemOrcamento,
    secaoIndex: number,
    itemIndex: number,
    ehComida: boolean,
    linha: number
  ) {
    switch (coluna) {
      case 'item':
        return (
          <td key={coluna} className="planilha-item-nome">
            <input
              type="text"
              value={item.nome}
              placeholder="Nome do item"
              title={item.nome}
              onChange={(e) => atualizarItem(secaoIndex, itemIndex, { nome: e.target.value })}
            />
            <input
              type="text"
              className="planilha-item-obs"
              value={item.observacao ?? ''}
              placeholder="observação"
              title={item.observacao ?? undefined}
              onChange={(e) => atualizarItem(secaoIndex, itemIndex, { observacao: e.target.value || null })}
            />
          </td>
        )
      case 'peso_kg':
        return (
          <td key={coluna}>
            {ehComida && (
              <input
                type="number"
                step="any"
                min="0"
                className="num"
                value={item.peso_kg ?? ''}
                onChange={(e) =>
                  atualizarItem(secaoIndex, itemIndex, {
                    peso_kg: e.target.value === '' ? null : numero(e.target.value),
                  })
                }
              />
            )}
          </td>
        )
      case 'valor_unit':
        return (
          <td key={coluna}>
            <input
              type="number"
              step="any"
              min="0"
              className="num"
              value={item.valor_unit || ''}
              placeholder="0,00"
              onChange={(e) => atualizarItem(secaoIndex, itemIndex, { valor_unit: numero(e.target.value) })}
            />
          </td>
        )
      case 'peso_total':
        return (
          <td key={coluna} className="num text-muted">
            {ehComida && item.peso_kg != null ? kg(pesoTotalItem(item)) : ''}
          </td>
        )
      case 'quantidade':
        return (
          <td key={coluna}>
            <input
              type="number"
              step="any"
              min="0"
              className="num"
              value={item.quantidade || ''}
              placeholder="0"
              onChange={(e) => atualizarItem(secaoIndex, itemIndex, { quantidade: numero(e.target.value) })}
            />
          </td>
        )
      case 'desconto':
        return (
          <td key={coluna} className="planilha-desconto">
            <CampoDesconto
              tipo={item.desconto_tipo ?? 'percentual'}
              valor={item.desconto ?? null}
              rotulo={`item ${linha}`}
              onChange={(tipo, valor) => atualizarItem(secaoIndex, itemIndex, { desconto_tipo: tipo, desconto: valor })}
            />
          </td>
        )
      case 'valor':
        return (
          <td key={coluna} className="num text-strong">
            {descontoItem(item) > 0 && <span className="planilha-valor-antes">{formatCurrency(valorBrutoItem(item))}</span>}
            {formatCurrency(valorItem(item))}
          </td>
        )
    }
  }

  // Linha de resumo (total da seção, por pessoa, fechamento): o texto fica na coluna "Item" — e se
  // estende sobre as colunas vazias logo depois dela — e cada valor cai na coluna dele, seja qual for
  // a ordem. Coluna sem valor (undefined) fica em branco.
  function linhaResumo(
    chave: string,
    className: string | undefined,
    rotulo: ReactNode,
    valores: Partial<Record<ColunaPlanilha, ReactNode>>
  ) {
    const posItem = colunas.indexOf('item')
    let extensao = 1
    while (posItem + extensao < colunas.length && valores[colunas[posItem + extensao]] === undefined) extensao += 1
    return (
      <tr key={chave} className={className}>
        <td />
        {colunas.map((coluna, i) => {
          if (i > posItem && i < posItem + extensao) return null
          if (coluna === 'item') {
            return (
              <td key={coluna} colSpan={extensao}>
                {rotulo}
              </td>
            )
          }
          return (
            <td key={coluna} className="num">
              {valores[coluna]}
            </td>
          )
        })}
        <td />
      </tr>
    )
  }

  let contador = 0

  return (
    <div>
      <OrdemColunasPlanilha ordem={colunas} onChange={onChangeOrdemColunas} />
      <div className="planilha-wrap">
        <table className="planilha">
          <colgroup>
            <col style={{ width: 34 }} />
            {colunas.map((coluna) => (
              <col key={coluna} style={LARGURA_COLUNA[coluna] ? { width: LARGURA_COLUNA[coluna] } : undefined} />
            ))}
            <col style={{ width: 30 }} />
          </colgroup>
          <thead>
            <tr>
              <th>#</th>
              {colunas.map((coluna) => (
                <th
                  key={coluna}
                  className={coluna === 'item' ? undefined : 'num'}
                  title={coluna === 'desconto' ? 'Desconto só neste item, em % ou em R$ (sobre valor unitário × quantidade)' : undefined}
                >
                  {ROTULO_COLUNA[coluna]}
                </th>
              ))}
              <th />
            </tr>
          </thead>

          {secoes.map((secao, secaoIndex) => {
            const subtotal = subtotalSecao(secao)
            const ehComida = secao.tipo === 'comida'
            const catalogo = produtos.filter((p) => p.tipo === secao.tipo)
            const nome = secao.nome.trim() || (ehComida ? 'seção' : 'Serviço')
            return (
              <tbody key={secaoIndex}>
                <tr className="planilha-secao">
                  <td colSpan={colunas.length + 2}>
                    <div className="planilha-secao-conteudo">
                      <select
                        className="select-control planilha-secao-nome"
                        value={secao.nome}
                        aria-label="Seção"
                        onChange={(e) => {
                          const opcao = SECOES_ORCAMENTO.find((o) => o.nome === e.target.value)
                          atualizarSecao(secaoIndex, { nome: e.target.value, ...(opcao && { tipo: opcao.tipo }) })
                        }}
                      >
                        {!secao.nome && <option value="">Escolha a seção…</option>}
                        {SECOES_ORCAMENTO.map((o) => (
                          <option key={o.nome} value={o.nome}>
                            {o.nome.toUpperCase()}
                          </option>
                        ))}
                        {/* Orçamentos antigos podem ter nomes fora da lista (ex.: "Jantar"). */}
                        {!!secao.nome && !SECOES_ORCAMENTO.some((o) => o.nome === secao.nome) && (
                          <option value={secao.nome}>{secao.nome.toUpperCase()}</option>
                        )}
                      </select>
                      <select
                        className="select-control"
                        value={secao.tipo}
                        onChange={(e) => atualizarSecao(secaoIndex, { tipo: e.target.value as SecaoOrcamento['tipo'] })}
                      >
                        <option value="comida">Comida (com peso)</option>
                        <option value="servico">Serviço (sem peso)</option>
                      </select>
                      <div style={{ flex: 1 }} />
                      <button type="button" className="action-link" onClick={() => moverSecao(secaoIndex, -1)} title="Subir seção">
                        ↑
                      </button>
                      <button type="button" className="action-link" onClick={() => moverSecao(secaoIndex, 1)} title="Descer seção">
                        ↓
                      </button>
                      <button type="button" className="action-link" onClick={() => removerSecao(secaoIndex)}>
                        remover seção
                      </button>
                    </div>
                  </td>
                </tr>

                {secao.itens.map((item, itemIndex) => {
                  contador += 1
                  return (
                    <tr key={itemIndex} className="planilha-item">
                      <td className="planilha-indice">{contador}</td>
                      {colunas.map((coluna) => celulaItem(coluna, item, secaoIndex, itemIndex, ehComida, contador))}
                      <td>
                        <button
                          type="button"
                          className="planilha-remover"
                          onClick={() => removerItem(secaoIndex, itemIndex)}
                          title="Remover item"
                        >
                          ×
                        </button>
                      </td>
                    </tr>
                  )
                })}

                <tr className="planilha-acoes">
                  <td />
                  <td colSpan={colunas.length + 1}>
                    <button type="button" className="action-link" onClick={() => adicionarItem(secaoIndex)}>
                      + item
                    </button>
                    {!!catalogo.length && (
                      <SeletorCatalogo produtos={catalogo} onAdicionar={(sel) => adicionarDoCatalogo(secaoIndex, sel)} />
                    )}
                    {!ehComida && equipe && (
                      <span className="planilha-dica">
                        Regra de equipe p/ {pessoas} pessoas: {equipe.auxiliares} auxiliares + {equipe.garcons} garçons (
                        {equipe.auxiliares + equipe.garcons} no total)
                      </span>
                    )}
                  </td>
                </tr>

                {linhaResumo(
                  'total',
                  'planilha-total',
                  <>
                    Total {ehComida ? `de ${nome.toLowerCase()}` : nome.toLowerCase()}
                    {secaoOpcional(secao) && <span className="planilha-opcional"> · opcional, fora do total</span>}
                  </>,
                  { peso_total: ehComida ? kg(subtotal.peso) : undefined, valor: formatCurrency(subtotal.valor) }
                )}
                {secaoOpcional(secao)
                  ? linhaResumo(
                      'por-pessoa',
                      'planilha-por-pessoa',
                      `Adicional por pessoa (com ${percentualExtras}% extras) — aparece assim na proposta`,
                      { valor: pessoas ? formatCurrency(valorOpcionalPorPessoa(secao, percentualExtras, pessoas)) : '—' }
                    )
                  : ehComida &&
                    linhaResumo('por-pessoa', 'planilha-por-pessoa', `${nome.charAt(0).toUpperCase() + nome.slice(1)} por pessoa`, {
                      peso_total: pessoas ? kg(porPessoa(subtotal.peso)) : '—',
                      valor: pessoas ? formatCurrency(porPessoa(subtotal.valor)) : '—',
                    })}
              </tbody>
            )
          })}

          {!!secoes.length && (
            <tbody className="planilha-fechamento">
              {!!secoesComida.length && (
                <>
                  {linhaResumo('peso-comida', 'planilha-total', 'Peso Total Comida', {
                    peso_total: kg(comida.peso),
                    valor: formatCurrency(comida.valor),
                  })}
                  {linhaResumo('comida-pessoa', 'planilha-por-pessoa', 'Comida por Pessoa', {
                    peso_total: pessoas ? kg(porPessoa(comida.peso)) : '—',
                    valor: pessoas ? formatCurrency(porPessoa(comida.valor)) : '—',
                  })}
                </>
              )}
              {linhaResumo('subtotal', 'planilha-total', 'Valor Total', { valor: formatCurrency(resumo.subtotal) })}
              {linhaResumo(
                'extras',
                undefined,
                <label className="planilha-extras">
                  <input
                    type="number"
                    step="any"
                    min="0"
                    className="num"
                    value={percentualExtras || ''}
                    placeholder="0"
                    onChange={(e) => onChangePercentualExtras(numero(e.target.value))}
                  />
                  % extras
                </label>,
                { valor: formatCurrency(resumo.extras) }
              )}
              {linhaResumo(
                'desconto',
                undefined,
                <div className="planilha-extras">
                  <span>Desconto no valor total</span>
                  <CampoDesconto tipo={descontoTipo} valor={descontoValor} rotulo="valor total" onChange={onChangeDesconto} />
                  <span className="planilha-dica">sobre o valor com extras</span>
                </div>,
                { valor: resumo.desconto > 0 ? `− ${formatCurrency(resumo.desconto)}` : formatCurrency(0) }
              )}
              {linhaResumo('total-final', 'planilha-final', 'Valor Total', { valor: formatCurrency(resumo.valorTotal) })}
              {linhaResumo(
                'valor-pessoa',
                'planilha-final',
                `Valor por Pessoa ${pessoas ? `(${pessoas} pessoas)` : ''}`,
                { valor: pessoas ? formatCurrency(resumo.valorPorPessoa) : '—' }
              )}
            </tbody>
          )}
        </table>

        {!pessoas && !!secoes.length && (
          <p className="planilha-dica" style={{ marginTop: 8 }}>
            Preencha o Nº de pessoas acima para ver os valores e pesos por pessoa.
          </p>
        )}

        <div className="planilha-rodape">
          <button type="button" className="btn-secondary" onClick={() => adicionarSecao('comida')}>
            + seção de comida
          </button>
          <button type="button" className="btn-secondary" onClick={() => adicionarSecao('servico')}>
            + seção de serviço
          </button>
        </div>
      </div>
    </div>
  )
}
