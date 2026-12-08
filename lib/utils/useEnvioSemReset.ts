'use client'

import { useTransition, type FormEvent } from 'react'

// Envio de formulário sem o "reset" automático do React.
//
// Só com `<form action={formAction}>`, o React usado pelo App Router limpa o
// formulário quando a action termina — mesmo quando ela devolve erro. Os campos
// voltam ao valor com que a tela abriu (e um `<select>` controlado passa a
// mostrar uma opção diferente da que está no estado), então salvar de novo
// gravava o valor antigo. Cancelando o envio padrão no `onSubmit` e chamando a
// action daqui, o reset não acontece.
//
// O `action` continua no form de propósito: se alguém enviar antes de a página
// terminar de carregar, o envio segue pelo caminho do Next (POST), e não por um
// GET com os campos (inclusive senha) na URL.
//
// `enviando` deve desabilitar o botão de salvar (evita gravar em dobro). Botão
// fora do <form> (ligado por `form={id}`) não enxerga o useFormStatus, por isso
// recebe esse valor por propriedade.
export function useEnvioSemReset(formAction: (dados: FormData) => void) {
  const [enviando, iniciarEnvio] = useTransition()

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (enviando) return
    const dados = new FormData(e.currentTarget)
    iniciarEnvio(() => formAction(dados))
  }

  return { enviando, formProps: { action: formAction, onSubmit } }
}
