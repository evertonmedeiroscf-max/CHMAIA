import type { createClient } from '@/lib/supabase/server'

type Supabase = Awaited<ReturnType<typeof createClient>>

// O FC de um ingrediente que é item do Estoque só se altera no Estoque: a ficha sempre usa o de lá.
// Item sem FC cadastrado no Estoque conta como 1 (sem correção).
export function fcParaFicha(fcDoEstoque: number | string | null | undefined): number {
  const n = fcDoEstoque === null || fcDoEstoque === undefined ? NaN : Number(fcDoEstoque)
  return Number.isFinite(n) && n > 0 ? n : 1
}

// FC atual (no Estoque) de cada um dos itens, por id.
export async function fcAtualDosItens(supabase: Supabase, ids: string[]): Promise<{ erro: string } | { fcPorItem: Map<string, number> }> {
  const unicos = [...new Set(ids)]
  const fcPorItem = new Map<string, number>()
  for (let inicio = 0; inicio < unicos.length; inicio += 200) {
    const { data, error } = await supabase.from('estoque_itens').select('id, fc').in('id', unicos.slice(inicio, inicio + 200))
    if (error) return { erro: error.message }
    for (const item of data ?? []) fcPorItem.set(item.id, fcParaFicha(item.fc))
  }
  return { fcPorItem }
}
