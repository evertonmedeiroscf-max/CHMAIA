'use client'

import { useEffect, useRef, useState } from 'react'
import { COLUNAS_PLANILHA, ORDEM_PADRAO_COLUNAS_PLANILHA, type ColunaPlanilha } from '@/lib/utils/orcamento'

const ROTULO = new Map(COLUNAS_PLANILHA.map((c) => [c.chave, c.rotulo]))

// Botão "Ordem das colunas" da planilha do orçamento: abre a lista das colunas
// para trocar a sequência (arrastando ou pelas setas). A ordem é gravada no
// perfil de quem está logado — só muda para ele, em qualquer computador.
export default function OrdemColunasPlanilha({
  ordem,
  onChange,
}: {
  ordem: ColunaPlanilha[]
  // Grava a nova ordem; devolve a mensagem de erro se não conseguir gravar.
  onChange: (ordem: ColunaPlanilha[]) => Promise<string | undefined>
}) {
  const [aberto, setAberto] = useState(false)
  const [erro, setErro] = useState('')
  const [arrastando, setArrastando] = useState<ColunaPlanilha | null>(null)
  const arrastoRef = useRef<ColunaPlanilha | null>(null)
  const raiz = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function foraDoPainel(e: MouseEvent) {
      if (raiz.current && !raiz.current.contains(e.target as Node)) setAberto(false)
    }
    document.addEventListener('mousedown', foraDoPainel)
    return () => document.removeEventListener('mousedown', foraDoPainel)
  }, [])

  async function aplicar(nova: ColunaPlanilha[]) {
    setErro('')
    const falha = await onChange(nova)
    if (falha) setErro(falha)
  }

  function mover(chave: ColunaPlanilha, delta: number) {
    const i = ordem.indexOf(chave)
    const destino = i + delta
    if (destino < 0 || destino >= ordem.length) return
    const nova = [...ordem]
    ;[nova[i], nova[destino]] = [nova[destino], nova[i]]
    void aplicar(nova)
  }

  function soltarSobre(alvo: ColunaPlanilha) {
    const origem = arrastoRef.current
    arrastoRef.current = null
    setArrastando(null)
    if (!origem || origem === alvo) return
    const nova = ordem.filter((k) => k !== origem)
    nova.splice(nova.indexOf(alvo), 0, origem)
    void aplicar(nova)
  }

  const ehPadrao = ordem.every((k, i) => k === ORDEM_PADRAO_COLUNAS_PLANILHA[i])

  return (
    <div className="planilha-barra">
      {erro && <span className="form-error planilha-barra-erro">{erro}</span>}
      <div className="column-manager" ref={raiz}>
        <button
          type="button"
          className="btn-secondary"
          aria-expanded={aberto}
          title="Escolha a sequência das colunas da planilha. Fica salva no seu perfil."
          onClick={() => setAberto((v) => !v)}
        >
          Ordem das colunas
        </button>
        {aberto && (
          <div className="column-manager-panel planilha-ordem-painel" role="dialog" aria-label="Ordem das colunas">
            <p className="planilha-dica" style={{ margin: '2px 4px 8px' }}>
              Arraste ou use as setas. A ordem fica salva no seu perfil — não muda para os outros usuários.
            </p>
            {ordem.map((chave, i) => (
              <div
                key={chave}
                className={`column-manager-row${arrastando === chave ? ' dragging' : ''}`}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => soltarSobre(chave)}
              >
                <div className="column-manager-row-main">
                  <span
                    className="column-manager-handle"
                    title="Arrastar para reordenar"
                    draggable
                    onDragStart={() => {
                      arrastoRef.current = chave
                      setArrastando(chave)
                    }}
                    onDragEnd={() => {
                      arrastoRef.current = null
                      setArrastando(null)
                    }}
                  >
                    ⠿
                  </span>
                  <span className="column-manager-checkbox" style={{ cursor: 'default' }}>
                    {ROTULO.get(chave)}
                  </span>
                  <button
                    type="button"
                    className="action-link"
                    disabled={i === 0}
                    aria-label={`Subir a coluna ${ROTULO.get(chave)} (mais para a esquerda)`}
                    title="Mais para a esquerda"
                    onClick={() => mover(chave, -1)}
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    className="action-link"
                    disabled={i === ordem.length - 1}
                    aria-label={`Descer a coluna ${ROTULO.get(chave)} (mais para a direita)`}
                    title="Mais para a direita"
                    onClick={() => mover(chave, 1)}
                  >
                    →
                  </button>
                </div>
              </div>
            ))}
            <button
              type="button"
              className="action-link"
              style={{ margin: '6px 4px 2px' }}
              disabled={ehPadrao}
              onClick={() => void aplicar([...ORDEM_PADRAO_COLUNAS_PLANILHA])}
            >
              restaurar ordem padrão
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
