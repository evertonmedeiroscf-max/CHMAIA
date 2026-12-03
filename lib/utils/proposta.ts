// Como os itens aparecem na proposta enviada ao cliente: sem gramatura,
// fatias, "serve X pessoas" e afins, e com os itens de mesmo começo
// ("SALGADOS - …") juntos sob um título. Vale só para a proposta — o
// orçamento e o catálogo continuam com o nome completo, que é o que
// distingue os tamanhos na hora de montar.

const NUMERO = String.raw`\d+(?:[.,]\d+)?`
const PESO_OU_VOLUME = String.raw`${NUMERO}\s*(?:kg|gr|g|ml|litros?|l)`
const CONTAGEM = String.raw`[\d/]+\s*(?:fatias?|pessoas?|unidades?)`

// Conteúdo de parênteses que é só medida ou marcação interna. Qualquer
// outro parêntese (sabores, ingredientes) permanece no nome.
const PARENTESES_DE_MEDIDA = [
  new RegExp(`^${PESO_OU_VOLUME}$`, 'i'), // (850g), (1,2kg)
  new RegExp(`^${CONTAGEM}$`, 'i'), // (12 fatias)
  /^serve\b.*\b(?:pessoas?|fatias?)$/i, // (serve até 11/13 pessoas)
  /^(?:preço )?por (?:kg|litro|unidade|pessoa|cento)$/i, // (preço por kg)
  /^(?:unidade|cento)$/i,
  /^natal$/i, // categoria do catálogo
]

// A mesma coisa escrita depois de um traço no fim do nome:
// "— 1 litro", "- 10/12 pessoas", "— 10 unidades", "— por pessoa".
const FIM_COM_TRACO = new RegExp(String.raw`\s+[-–—]\s+(?:${PESO_OU_VOLUME}|${CONTAGEM}|por pessoa)$`, 'i')
// Peso solto no fim, em item digitado à mão: "Bolo 2kg".
const FIM_COM_PESO = new RegExp(String.raw`\s+${PESO_OU_VOLUME}$`, 'i')

export function nomeNaProposta(nome: string): string {
  const limpo = nome
    .replace(/\(([^()]*)\)/g, (trecho, conteudo: string) =>
      PARENTESES_DE_MEDIDA.some((medida) => medida.test(conteudo.trim())) ? '' : trecho
    )
    .replace(/\s+/g, ' ')
    .trim()
    .replace(FIM_COM_TRACO, '')
    .replace(FIM_COM_PESO, '')
    .trim()
  return limpo || nome.trim()
}

// "SALGADOS - COXINHA" → começo "SALGADOS", resto "COXINHA". Só o hífen
// agrupa; o travessão ("Tábua completa — opção 1") faz parte do nome.
function separarGrupo(nome: string) {
  const partes = /^(.+?) - (.+)$/.exec(nome)
  return partes ? { titulo: partes[1], resto: partes[2], chave: partes[1].toLocaleUpperCase('pt-BR') } : null
}

export interface LinhaProposta {
  texto: string
  subitens: string[]
}

// Linhas de uma seção da proposta. Quando dois ou mais itens começam igual,
// o começo vira uma linha de título e o resto de cada um entra como subitem;
// um item sozinho fica com o nome inteiro. Nomes que ficam idênticos depois
// de tirar as medidas (dois tamanhos do mesmo patê) aparecem uma vez só.
export function linhasDaProposta(nomes: string[]): LinhaProposta[] {
  const unicos = new Map<string, string>()
  for (const nome of nomes) {
    const limpo = nomeNaProposta(nome)
    const chave = limpo.toLocaleLowerCase('pt-BR')
    if (!unicos.has(chave)) unicos.set(chave, limpo)
  }

  const itens = [...unicos.values()].map((nome) => ({ nome, grupo: separarGrupo(nome) }))
  const linhas: LinhaProposta[] = []
  const agrupados = new Set<string>()
  for (const { nome, grupo } of itens) {
    const irmaos = grupo ? itens.filter((outro) => outro.grupo?.chave === grupo.chave) : []
    if (!grupo || irmaos.length < 2) {
      linhas.push({ texto: nome, subitens: [] })
    } else if (!agrupados.has(grupo.chave)) {
      agrupados.add(grupo.chave)
      linhas.push({ texto: grupo.titulo, subitens: irmaos.map((irmao) => irmao.grupo!.resto) })
    }
  }
  return linhas
}
