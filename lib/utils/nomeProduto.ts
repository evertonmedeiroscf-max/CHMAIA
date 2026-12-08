// Padrão dos nomes do catálogo: em maiúsculas, menos o que está entre
// parênteses — "MINI HAMBÚRGUER (cheddar, alface e tomate)".
export function nomePadraoProduto(nome: string): string {
  return nome.replace(/\([^()]*\)|[^()]+/g, (trecho) => {
    const maiusculo = trecho.toLocaleUpperCase('pt-BR')
    if (!trecho.startsWith('(')) return maiusculo
    // Dentro do parêntese vale o que foi digitado ("(Natal)"); só o que veio
    // todo em maiúsculas (caps lock) passa para minúsculas.
    return trecho === maiusculo ? trecho.toLocaleLowerCase('pt-BR') : trecho
  })
}

// Nas listas, o que vem a partir do primeiro parêntese vai na linha de baixo.
export function linhasDoNomeProduto(nome: string): string[] {
  const corte = nome.indexOf('(')
  if (corte <= 0) return [nome]
  return [nome.slice(0, corte).trim(), nome.slice(corte).trim()]
}
