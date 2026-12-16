// Tipos manuais no formato gerado por `supabase gen types typescript`.
// Quando o CLI do Supabase estiver disponível, rode:
//   npx supabase gen types typescript --project-id <id> > lib/types/database.types.ts
// para substituir este arquivo por um gerado automaticamente a partir do
// schema real — a forma (Database.public.Tables.<tabela>.Row/Insert/Update)
// é a mesma, então nenhum outro arquivo precisa mudar.
//
// `Relationships` (mesmo vazio) é exigido pelo tipo `GenericTable` do
// @supabase/postgrest-js para a inferência de `.insert()`/`.update()` funcionar.

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export interface Database {
  public: {
    Tables: {
      pedidos: {
        Row: {
          id: string
          numero: number
          data_venda: string
          data_evento: string | null
          hora_evento: string | null
          cliente: string
          valor_total: number
          valor_pago: number
          falta_pagar: number
          entidade: string
          emissao_nota: boolean
          forma_pagamento: string | null
          banco: string | null
          data_pagamento: string | null
          status: string
          google_calendar_event_id: string | null
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          numero?: number
          data_venda: string
          data_evento?: string | null
          hora_evento?: string | null
          cliente: string
          valor_total: number
          valor_pago?: number
          entidade: string
          emissao_nota?: boolean
          forma_pagamento?: string | null
          banco?: string | null
          data_pagamento?: string | null
          status?: string
          google_calendar_event_id?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['pedidos']['Insert']>
        Relationships: []
      }
      historico_alteracoes: {
        Row: {
          id: string
          tabela: string
          registro_id: string | null
          operacao: string
          dados_antigos: Json | null
          dados_novos: Json | null
          usuario_id: string | null
          usuario_email: string | null
          criado_em: string
        }
        Insert: {
          id?: string
          tabela: string
          registro_id?: string | null
          operacao: string
          dados_antigos?: Json | null
          dados_novos?: Json | null
          usuario_id?: string | null
          usuario_email?: string | null
          criado_em?: string
        }
        Update: Partial<Database['public']['Tables']['historico_alteracoes']['Insert']>
        Relationships: []
      }
      produtos: {
        Row: {
          id: string
          nome: string
          tipo: string
          categoria: string | null
          peso_kg_padrao: number | null
          valor_unit_padrao: number
          observacao: string | null
          ativo: boolean
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          nome: string
          tipo?: string
          categoria?: string | null
          peso_kg_padrao?: number | null
          valor_unit_padrao: number
          observacao?: string | null
          ativo?: boolean
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['produtos']['Insert']>
        Relationships: []
      }
      orcamentos: {
        Row: {
          id: string
          numero: number
          data_orcamento: string
          cliente: string
          entidade: string
          data_evento: string | null
          hora_evento: string | null
          descricao: string | null
          valor_total: number
          validade: string | null
          status: string
          pedido_id: string | null
          excluido_em: string | null
          numero_pessoas: number | null
          percentual_extras: number
          desconto_tipo: string | null
          desconto_valor: number
          itens: Json
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          numero?: number
          data_orcamento?: string
          cliente: string
          entidade: string
          data_evento?: string | null
          hora_evento?: string | null
          descricao?: string | null
          valor_total: number
          validade?: string | null
          status?: string
          pedido_id?: string | null
          excluido_em?: string | null
          numero_pessoas?: number | null
          percentual_extras?: number
          desconto_tipo?: string | null
          desconto_valor?: number
          itens?: Json
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['orcamentos']['Insert']>
        Relationships: []
      }
      despesas: {
        Row: {
          id: string
          data: string
          categoria: string
          descricao: string
          valor: number
          forma_pagamento: string | null
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          data: string
          categoria: string
          descricao: string
          valor: number
          forma_pagamento?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['despesas']['Insert']>
        Relationships: []
      }
      estoque_itens: {
        Row: {
          id: string
          nome: string
          categoria: string
          unidade_medida: string
          preco_corrente: number | null
          fc: number | null
          fc_sem_origem: boolean
          custo_unidade: number | null
          data_atualizacao_preco: string | null
          marca_fornecedor: string | null
          observacao: string | null
          quantidade_atual: number
          quantidade_minima: number
          valor_total_estoque: number
          data_atualizacao_estoque: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          nome: string
          categoria: string
          unidade_medida: string
          preco_corrente?: number | null
          fc?: number | null
          fc_sem_origem?: boolean
          custo_unidade?: number | null
          marca_fornecedor?: string | null
          observacao?: string | null
          quantidade_atual?: number
          quantidade_minima?: number
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['estoque_itens']['Insert']>
        Relationships: []
      }
      estoque_movimentos: {
        Row: {
          id: string
          item_id: string
          tipo: string
          quantidade: number
          data: string
          motivo: string | null
          nota_item_id: string | null
          created_by: string | null
          created_at: string
        }
        Insert: {
          id?: string
          item_id: string
          tipo: string
          quantidade: number
          data?: string
          motivo?: string | null
          nota_item_id?: string | null
          created_by?: string | null
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['estoque_movimentos']['Insert']>
        Relationships: [
          {
            foreignKeyName: 'estoque_movimentos_item_id_fkey'
            columns: ['item_id']
            referencedRelation: 'estoque_itens'
            referencedColumns: ['id']
          },
        ]
      }
      notas_compra: {
        Row: {
          id: string
          arquivo_path: string
          nome_exibicao: string | null
          mime_type: string
          estabelecimento: string | null
          data_compra: string | null
          valor_total_lido: number | null
          status: string
          despesa_id: string | null
          erro_processamento: string | null
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          arquivo_path: string
          nome_exibicao?: string | null
          mime_type: string
          estabelecimento?: string | null
          data_compra?: string | null
          valor_total_lido?: number | null
          status?: string
          despesa_id?: string | null
          erro_processamento?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['notas_compra']['Insert']>
        Relationships: []
      }
      notas_compra_itens: {
        Row: {
          id: string
          nota_id: string
          texto_original: string
          estoque_item_id: string | null
          quantidade: number
          valor_total: number
          confianca: number | null
          validado: boolean
          created_at: string
        }
        Insert: {
          id?: string
          nota_id: string
          texto_original: string
          estoque_item_id?: string | null
          quantidade: number
          valor_total: number
          confianca?: number | null
          validado?: boolean
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['notas_compra_itens']['Insert']>
        Relationships: [
          {
            foreignKeyName: 'notas_compra_itens_nota_id_fkey'
            columns: ['nota_id']
            referencedRelation: 'notas_compra'
            referencedColumns: ['id']
          },
        ]
      }
      estoque_apelidos: {
        Row: {
          id: string
          estoque_item_id: string
          texto_normalizado: string
          created_at: string
        }
        Insert: {
          id?: string
          estoque_item_id: string
          texto_normalizado: string
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['estoque_apelidos']['Insert']>
        Relationships: []
      }
      fichas_tecnicas: {
        Row: {
          id: string
          tipo: string
          nome: string
          rendimento_kg: number | null
          markup: number | null
          serve: number | null
          nome_aba: string | null
          data_atualizacao: string | null
          modo_preparo: string | null
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          tipo?: string
          nome: string
          rendimento_kg?: number | null
          markup?: number | null
          serve?: number | null
          nome_aba?: string | null
          data_atualizacao?: string | null
          modo_preparo?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['fichas_tecnicas']['Insert']>
        Relationships: []
      }
      fichas_tecnicas_ingredientes: {
        Row: {
          id: string
          ficha_id: string
          ordem: number
          estoque_item_id: string | null
          ficha_ingrediente_id: string | null
          ingrediente_origem: string | null
          sem_origem: boolean
          sem_origem_motivo: string | null
          observacao: string | null
          peso_liquido: number | null
          fc: number | null
          medida_caseira: string | null
          created_at: string
        }
        Insert: {
          id?: string
          ficha_id: string
          ordem: number
          estoque_item_id?: string | null
          ficha_ingrediente_id?: string | null
          ingrediente_origem?: string | null
          sem_origem?: boolean
          sem_origem_motivo?: string | null
          observacao?: string | null
          peso_liquido?: number | null
          fc?: number | null
          medida_caseira?: string | null
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['fichas_tecnicas_ingredientes']['Insert']>
        Relationships: [
          {
            foreignKeyName: 'fichas_tecnicas_ingredientes_ficha_id_fkey'
            columns: ['ficha_id']
            referencedRelation: 'fichas_tecnicas'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'fichas_tecnicas_ingredientes_estoque_item_id_fkey'
            columns: ['estoque_item_id']
            referencedRelation: 'estoque_itens'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'fichas_tecnicas_ingredientes_ficha_ingrediente_id_fkey'
            columns: ['ficha_ingrediente_id']
            referencedRelation: 'fichas_tecnicas'
            referencedColumns: ['id']
          },
        ]
      }
      fichas_lembretes: {
        Row: {
          id: string
          coluna: string
          texto: string
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          coluna: string
          texto: string
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['fichas_lembretes']['Insert']>
        Relationships: []
      }
      fichas_fotos: {
        Row: {
          id: string
          ficha_id: string
          posicao: string
          ordem: number
          arquivo_path: string
          legenda: string | null
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          ficha_id: string
          posicao: string
          ordem?: number
          arquivo_path: string
          legenda?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['fichas_fotos']['Insert']>
        Relationships: []
      }
      agenda_lembretes_financeiros: {
        Row: {
          data_evento: string
          google_event_id: string
          created_at: string
          updated_at: string
        }
        Insert: {
          data_evento: string
          google_event_id: string
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['agenda_lembretes_financeiros']['Insert']>
        Relationships: []
      }
      notas_fiscais: {
        Row: {
          id: string
          pedido_id: string
          numero_nota: string | null
          valor: number
          valor_pago: number
          falta_pagar: number
          data_emissao: string | null
          previsao_pagamento: string | null
          pago: boolean
          cancelada: boolean
          forma_pagamento: string | null
          banco: string | null
          data_pagamento: string | null
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          pedido_id: string
          numero_nota?: string | null
          valor: number
          valor_pago?: number
          data_emissao?: string | null
          pago?: boolean
          cancelada?: boolean
          forma_pagamento?: string | null
          banco?: string | null
          data_pagamento?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['notas_fiscais']['Insert']>
        Relationships: [
          {
            foreignKeyName: 'notas_fiscais_pedido_id_fkey'
            columns: ['pedido_id']
            referencedRelation: 'pedidos'
            referencedColumns: ['id']
          },
        ]
      }
      usuarios: {
        Row: {
          id: string
          email: string
          aprovado: boolean
          tipo: string
          paginas: string[]
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          aprovado?: boolean
          tipo?: string
          paginas?: string[]
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['usuarios']['Insert']>
        Relationships: []
      }
      preferencias_usuario: {
        Row: {
          user_id: string
          chave: string
          valor: Json
          updated_at: string
        }
        Insert: {
          user_id: string
          chave: string
          valor?: Json
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['preferencias_usuario']['Insert']>
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}
