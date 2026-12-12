export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      afiliaciones_federacion: {
        Row: {
          aprobada_en: string | null
          aprobada_por: string | null
          comprobante_path: string | null
          correo_verificado_en: string | null
          created_at: string
          datos_verificados_en: string | null
          estado: string
          finca_id: string | null
          id: string
          motivo_rechazo: string | null
          pago_enviado_en: string | null
          tercero_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          aprobada_en?: string | null
          aprobada_por?: string | null
          comprobante_path?: string | null
          correo_verificado_en?: string | null
          created_at?: string
          datos_verificados_en?: string | null
          estado?: string
          finca_id?: string | null
          id?: string
          motivo_rechazo?: string | null
          pago_enviado_en?: string | null
          tercero_id: string
          user_id: string
        }
        Update: {
          aprobada_en?: string | null
          aprobada_por?: string | null
          comprobante_path?: string | null
          correo_verificado_en?: string | null
          created_at?: string
          datos_verificados_en?: string | null
          estado?: string
          finca_id?: string | null
          id?: string
          motivo_rechazo?: string | null
          pago_enviado_en?: string | null
          tercero_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "afiliaciones_federacion_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
        ]
      }
      analisis_leche: {
        Row: {
          animal_id: string | null
          client_request_id: string | null
          created_at: string
          created_by: string | null
          crioscopia_c: number | null
          fecha: string
          finca_id: string
          grasa_pct: number | null
          id: string
          laboratorio: string | null
          lactosa_pct: number | null
          muestra: string | null
          observaciones: string | null
          proteina_pct: number | null
          rcs_miles_ml: number | null
          residuos_antibioticos: string | null
          solidos_totales_pct: number | null
          soporte_path: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          animal_id?: string | null
          client_request_id?: string | null
          created_at?: string
          created_by?: string | null
          crioscopia_c?: number | null
          fecha?: string
          finca_id: string
          grasa_pct?: number | null
          id?: string
          laboratorio?: string | null
          lactosa_pct?: number | null
          muestra?: string | null
          observaciones?: string | null
          proteina_pct?: number | null
          rcs_miles_ml?: number | null
          residuos_antibioticos?: string | null
          solidos_totales_pct?: number | null
          soporte_path?: string | null
          updated_at?: string
        }
        Update: {
          animal_id?: string | null
          client_request_id?: string | null
          created_at?: string
          created_by?: string | null
          crioscopia_c?: number | null
          fecha?: string
          finca_id?: string
          grasa_pct?: number | null
          id?: string
          laboratorio?: string | null
          lactosa_pct?: number | null
          muestra?: string | null
          observaciones?: string | null
          proteina_pct?: number | null
          rcs_miles_ml?: number | null
          residuos_antibioticos?: string | null
          solidos_totales_pct?: number | null
          soporte_path?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "analisis_leche_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "animales"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "analisis_leche_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_pediluvio_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "analisis_leche_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_podologia_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "analisis_leche_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_repro_hembras"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "analisis_leche_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
        ]
      }
      animales: {
        Row: {
          ceba_pospuesto_hasta: string | null
          chip: string | null
          client_request_id: string | null
          cobertura: string | null
          color: string | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          especie: Database["public"]["Enums"]["especie"]
          estado: string
          fecha_baja: string | null
          fecha_compra: string | null
          fecha_nacimiento: string | null
          fecha_nacimiento_aprox: boolean
          finca_id: string
          foto_path: string | null
          id: string
          importacion_id: string | null
          libro_id: string | null
          lote_ceba_id: string | null
          lote_id: string | null
          madre_externa: string | null
          madre_id: string | null
          marcas: string | null
          nombre: string | null
          notas: string | null
          numero_arete: string
          origen: string
          padre_externo: string | null
          padre_id: string | null
          partos_previos: number | null
          peso_nacer_kg: number | null
          rasgos: string | null
          raza_id: number | null
          sexo: Database["public"]["Enums"]["sexo_animal"]
          tipo_parto_origen: number | null
          turnos_ordeno: string[] | null
          updated_at: string
          uso_macho: string | null
          valor_compra: number | null
          vocacion: Database["public"]["Enums"]["vocacion_animal"]
        }
        ComputedFields: never
        Insert: {
          ceba_pospuesto_hasta?: string | null
          chip?: string | null
          client_request_id?: string | null
          cobertura?: string | null
          color?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          especie: Database["public"]["Enums"]["especie"]
          estado?: string
          fecha_baja?: string | null
          fecha_compra?: string | null
          fecha_nacimiento?: string | null
          fecha_nacimiento_aprox?: boolean
          finca_id: string
          foto_path?: string | null
          id?: string
          importacion_id?: string | null
          libro_id?: string | null
          lote_ceba_id?: string | null
          lote_id?: string | null
          madre_externa?: string | null
          madre_id?: string | null
          marcas?: string | null
          nombre?: string | null
          notas?: string | null
          numero_arete: string
          origen?: string
          padre_externo?: string | null
          padre_id?: string | null
          partos_previos?: number | null
          peso_nacer_kg?: number | null
          rasgos?: string | null
          raza_id?: number | null
          sexo: Database["public"]["Enums"]["sexo_animal"]
          tipo_parto_origen?: number | null
          turnos_ordeno?: string[] | null
          updated_at?: string
          uso_macho?: string | null
          valor_compra?: number | null
          vocacion?: Database["public"]["Enums"]["vocacion_animal"]
        }
        Update: {
          ceba_pospuesto_hasta?: string | null
          chip?: string | null
          client_request_id?: string | null
          cobertura?: string | null
          color?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          especie?: Database["public"]["Enums"]["especie"]
          estado?: string
          fecha_baja?: string | null
          fecha_compra?: string | null
          fecha_nacimiento?: string | null
          fecha_nacimiento_aprox?: boolean
          finca_id?: string
          foto_path?: string | null
          id?: string
          importacion_id?: string | null
          libro_id?: string | null
          lote_ceba_id?: string | null
          lote_id?: string | null
          madre_externa?: string | null
          madre_id?: string | null
          marcas?: string | null
          nombre?: string | null
          notas?: string | null
          numero_arete?: string
          origen?: string
          padre_externo?: string | null
          padre_id?: string | null
          partos_previos?: number | null
          peso_nacer_kg?: number | null
          rasgos?: string | null
          raza_id?: number | null
          sexo?: Database["public"]["Enums"]["sexo_animal"]
          tipo_parto_origen?: number | null
          turnos_ordeno?: string[] | null
          updated_at?: string
          uso_macho?: string | null
          valor_compra?: number | null
          vocacion?: Database["public"]["Enums"]["vocacion_animal"]
        }
        Relationships: [
          {
            foreignKeyName: "animales_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "animales_importacion_fk"
            columns: ["importacion_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "importaciones"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "animales_libro_id_fkey"
            columns: ["libro_id"]
            isOneToOne: false
            referencedRelation: "libro_genealogico"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "animales_lote_ceba_fk"
            columns: ["lote_ceba_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "lotes_ceba"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "animales_lote_fk"
            columns: ["lote_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "lotes"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "animales_madre_fk"
            columns: ["madre_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "animales"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "animales_madre_fk"
            columns: ["madre_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_pediluvio_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "animales_madre_fk"
            columns: ["madre_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_podologia_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "animales_madre_fk"
            columns: ["madre_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_repro_hembras"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "animales_padre_fk"
            columns: ["padre_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "animales"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "animales_padre_fk"
            columns: ["padre_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_pediluvio_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "animales_padre_fk"
            columns: ["padre_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_podologia_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "animales_padre_fk"
            columns: ["padre_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_repro_hembras"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "animales_raza_id_fkey"
            columns: ["raza_id"]
            isOneToOne: false
            referencedRelation: "razas"
            referencedColumns: ["id"]
          },
        ]
      }
      asociacion_socios: {
        Row: {
          asociacion_id: string
          created_at: string
          tercero_id: string
          tipo_socio: string | null
          tipo_tercero: string | null
        }
        ComputedFields: never
        Insert: {
          asociacion_id: string
          created_at?: string
          tercero_id: string
          tipo_socio?: string | null
          tipo_tercero?: string | null
        }
        Update: {
          asociacion_id?: string
          created_at?: string
          tercero_id?: string
          tipo_socio?: string | null
          tipo_tercero?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "asociacion_socios_asociacion_id_fkey"
            columns: ["asociacion_id"]
            isOneToOne: false
            referencedRelation: "asociaciones"
            referencedColumns: ["nid"]
          },
          {
            foreignKeyName: "asociacion_socios_tercero_id_fkey"
            columns: ["tercero_id"]
            isOneToOne: false
            referencedRelation: "terceros"
            referencedColumns: ["id"]
          },
        ]
      }
      asociaciones: {
        Row: {
          correo: string | null
          created_at: string
          departamento_dane: string | null
          direccion: string | null
          fecha_ingreso: string | null
          municipio_dane: string | null
          nid: string
          nombre: string
          telefonos: string | null
          tercero_id: string | null
          url: string | null
        }
        ComputedFields: never
        Insert: {
          correo?: string | null
          created_at?: string
          departamento_dane?: string | null
          direccion?: string | null
          fecha_ingreso?: string | null
          municipio_dane?: string | null
          nid: string
          nombre: string
          telefonos?: string | null
          tercero_id?: string | null
          url?: string | null
        }
        Update: {
          correo?: string | null
          created_at?: string
          departamento_dane?: string | null
          direccion?: string | null
          fecha_ingreso?: string | null
          municipio_dane?: string | null
          nid?: string
          nombre?: string
          telefonos?: string | null
          tercero_id?: string | null
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "asociaciones_departamento_dane_fkey"
            columns: ["departamento_dane"]
            isOneToOne: false
            referencedRelation: "divipola_departamentos"
            referencedColumns: ["codigo"]
          },
          {
            foreignKeyName: "asociaciones_municipio_dane_fkey"
            columns: ["municipio_dane"]
            isOneToOne: false
            referencedRelation: "divipola_municipios"
            referencedColumns: ["codigo"]
          },
          {
            foreignKeyName: "asociaciones_tercero_id_fkey"
            columns: ["tercero_id"]
            isOneToOne: true
            referencedRelation: "terceros"
            referencedColumns: ["id"]
          },
        ]
      }
      auditoria_admin: {
        Row: {
          accion: string
          actor_email: string
          actor_id: string | null
          created_at: string
          detalle: NonNullable<Json>
          finca_id: string | null
          finca_nombre: string | null
          id: number
        }
        ComputedFields: never
        Insert: {
          accion: string
          actor_email?: string
          actor_id?: string | null
          created_at?: string
          detalle?: NonNullable<Json>
          finca_id?: string | null
          finca_nombre?: string | null
          id?: never
        }
        Update: {
          accion?: string
          actor_email?: string
          actor_id?: string | null
          created_at?: string
          detalle?: NonNullable<Json>
          finca_id?: string | null
          finca_nombre?: string | null
          id?: never
        }
        Relationships: []
      }
      bajas: {
        Row: {
          animal_id: string
          client_request_id: string | null
          cobrado_en: string | null
          cobro_vence: string | null
          comprador: string | null
          created_at: string
          created_by: string | null
          destino: string | null
          destino_consumo: boolean
          detalle: string | null
          fecha: string
          finca_id: string
          guia_movilizacion: string | null
          id: string
          iva_tarifa: number | null
          iva_valor: number | null
          motivo: string | null
          peso_kg: number | null
          tercero_id: string | null
          tipo: string
          updated_at: string
          valor: number | null
        }
        ComputedFields: never
        Insert: {
          animal_id: string
          client_request_id?: string | null
          cobrado_en?: string | null
          cobro_vence?: string | null
          comprador?: string | null
          created_at?: string
          created_by?: string | null
          destino?: string | null
          destino_consumo?: boolean
          detalle?: string | null
          fecha?: string
          finca_id: string
          guia_movilizacion?: string | null
          id?: string
          iva_tarifa?: number | null
          iva_valor?: never
          motivo?: string | null
          peso_kg?: number | null
          tercero_id?: string | null
          tipo: string
          updated_at?: string
          valor?: number | null
        }
        Update: {
          animal_id?: string
          client_request_id?: string | null
          cobrado_en?: string | null
          cobro_vence?: string | null
          comprador?: string | null
          created_at?: string
          created_by?: string | null
          destino?: string | null
          destino_consumo?: boolean
          detalle?: string | null
          fecha?: string
          finca_id?: string
          guia_movilizacion?: string | null
          id?: string
          iva_tarifa?: number | null
          iva_valor?: never
          motivo?: string | null
          peso_kg?: number | null
          tercero_id?: string | null
          tipo?: string
          updated_at?: string
          valor?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "bajas_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "animales"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "bajas_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_pediluvio_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "bajas_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_podologia_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "bajas_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_repro_hembras"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "bajas_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bajas_tercero_fk"
            columns: ["tercero_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "finca_terceros"
            referencedColumns: ["id", "finca_id"]
          },
        ]
      }
      bot_contactos: {
        Row: {
          aviso_aceptado_en: string | null
          aviso_canal: string | null
          aviso_version: string | null
          canal_origen: string
          celular: string | null
          created_at: string
          estado: string
          id: string
          nombre: string | null
          primera_vez: string
          ultima_vez: string
          updated_at: string
          user_id: string | null
          vinculo: string | null
        }
        ComputedFields: never
        Insert: {
          aviso_aceptado_en?: string | null
          aviso_canal?: string | null
          aviso_version?: string | null
          canal_origen: string
          celular?: string | null
          created_at?: string
          estado?: string
          id?: string
          nombre?: string | null
          primera_vez?: string
          ultima_vez?: string
          updated_at?: string
          user_id?: string | null
          vinculo?: string | null
        }
        Update: {
          aviso_aceptado_en?: string | null
          aviso_canal?: string | null
          aviso_version?: string | null
          canal_origen?: string
          celular?: string | null
          created_at?: string
          estado?: string
          id?: string
          nombre?: string | null
          primera_vez?: string
          ultima_vez?: string
          updated_at?: string
          user_id?: string | null
          vinculo?: string | null
        }
        Relationships: []
      }
      bot_mensajes: {
        Row: {
          canal: string
          client_request_id: string | null
          contacto_id: string
          conversacion: string
          created_at: string
          error: string | null
          id: string
          pregunta: string
          respondida_en: string | null
          respuesta: string | null
          resultado: string
        }
        ComputedFields: never
        Insert: {
          canal: string
          client_request_id?: string | null
          contacto_id: string
          conversacion: string
          created_at?: string
          error?: string | null
          id?: string
          pregunta: string
          respondida_en?: string | null
          respuesta?: string | null
          resultado?: string
        }
        Update: {
          canal?: string
          client_request_id?: string | null
          contacto_id?: string
          conversacion?: string
          created_at?: string
          error?: string | null
          id?: string
          pregunta?: string
          respondida_en?: string | null
          respuesta?: string | null
          resultado?: string
        }
        Relationships: [
          {
            foreignKeyName: "bot_mensajes_contacto_id_fkey"
            columns: ["contacto_id"]
            isOneToOne: false
            referencedRelation: "bot_contactos"
            referencedColumns: ["id"]
          },
        ]
      }
      bot_notas: {
        Row: {
          autor_email: string
          autor_id: string | null
          contacto_id: string
          created_at: string
          id: string
          texto: string
        }
        ComputedFields: never
        Insert: {
          autor_email?: string
          autor_id?: string | null
          contacto_id: string
          created_at?: string
          id?: string
          texto: string
        }
        Update: {
          autor_email?: string
          autor_id?: string | null
          contacto_id?: string
          created_at?: string
          id?: string
          texto?: string
        }
        Relationships: [
          {
            foreignKeyName: "bot_notas_contacto_id_fkey"
            columns: ["contacto_id"]
            isOneToOne: false
            referencedRelation: "bot_contactos"
            referencedColumns: ["id"]
          },
        ]
      }
      canales: {
        Row: {
          animal_id: string
          client_request_id: string | null
          conformacion: string | null
          created_at: string
          created_by: string | null
          engrasamiento: number | null
          fecha: string
          finca_id: string
          grasa_dorsal_mm: number | null
          grasa_visceral: string | null
          id: string
          observaciones: string | null
          peso_canal_caliente_kg: number
          peso_canal_fria_kg: number | null
          peso_vivo_kg: number | null
          planta: string | null
          tipo_baja: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          animal_id: string
          client_request_id?: string | null
          conformacion?: string | null
          created_at?: string
          created_by?: string | null
          engrasamiento?: number | null
          fecha?: string
          finca_id: string
          grasa_dorsal_mm?: number | null
          grasa_visceral?: string | null
          id?: string
          observaciones?: string | null
          peso_canal_caliente_kg: number
          peso_canal_fria_kg?: number | null
          peso_vivo_kg?: number | null
          planta?: string | null
          tipo_baja?: never
          updated_at?: string
        }
        Update: {
          animal_id?: string
          client_request_id?: string | null
          conformacion?: string | null
          created_at?: string
          created_by?: string | null
          engrasamiento?: number | null
          fecha?: string
          finca_id?: string
          grasa_dorsal_mm?: number | null
          grasa_visceral?: string | null
          id?: string
          observaciones?: string | null
          peso_canal_caliente_kg?: number
          peso_canal_fria_kg?: number | null
          peso_vivo_kg?: number | null
          planta?: string | null
          tipo_baja?: never
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "canales_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "animales"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "canales_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_pediluvio_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "canales_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_podologia_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "canales_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_repro_hembras"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "canales_baja_fk"
            columns: ["animal_id", "tipo_baja"]
            isOneToOne: false
            referencedRelation: "bajas"
            referencedColumns: ["animal_id", "tipo"]
          },
          {
            foreignKeyName: "canales_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
        ]
      }
      celos: {
        Row: {
          created_at: string
          created_by: string | null
          fecha: string
          finca_id: string
          hembra_id: string
          id: string
          observaciones: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          fecha?: string
          finca_id: string
          hembra_id: string
          id?: string
          observaciones?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          fecha?: string
          finca_id?: string
          hembra_id?: string
          id?: string
          observaciones?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "celos_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "celos_hembra_fk"
            columns: ["hembra_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "animales"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "celos_hembra_fk"
            columns: ["hembra_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_pediluvio_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "celos_hembra_fk"
            columns: ["hembra_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_podologia_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "celos_hembra_fk"
            columns: ["hembra_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_repro_hembras"
            referencedColumns: ["animal_id", "finca_id"]
          },
        ]
      }
      chips: {
        Row: {
          chip_maestro: string
          created_at: string
          entidad: string
          estado: number | null
          fecha_recepcion: string | null
          homologado: string | null
          id: number
          nid_propietario: string | null
        }
        ComputedFields: never
        Insert: {
          chip_maestro: string
          created_at?: string
          entidad?: string
          estado?: number | null
          fecha_recepcion?: string | null
          homologado?: string | null
          id: number
          nid_propietario?: string | null
        }
        Update: {
          chip_maestro?: string
          created_at?: string
          entidad?: string
          estado?: number | null
          fecha_recepcion?: string | null
          homologado?: string | null
          id?: number
          nid_propietario?: string | null
        }
        Relationships: []
      }
      comisiones_referido: {
        Row: {
          created_at: string
          desde: string
          finca_id: string | null
          id: string
          meses: number
          plan: string
          porcentaje: number
          referido_id: string
          referidor_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          desde?: string
          finca_id?: string | null
          id?: string
          meses: number
          plan: string
          porcentaje: number
          referido_id: string
          referidor_id: string
        }
        Update: {
          created_at?: string
          desde?: string
          finca_id?: string | null
          id?: string
          meses?: number
          plan?: string
          porcentaje?: number
          referido_id?: string
          referidor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "comisiones_referido_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
        ]
      }
      consecutivos: {
        Row: {
          animal_id: string | null
          consec_solicitud: number | null
          created_at: string
          dominio: string | null
          entidad: string
          estado: number | null
          fecha_origen: string | null
          fecha_uso: string | null
          formulario_codigo: string
          id: number
          nid_propietario: string
          numero: string
          observaciones: string | null
          sigla: string | null
          solicitud_registro_id: string | null
          tercero_id: string | null
        }
        ComputedFields: never
        Insert: {
          animal_id?: string | null
          consec_solicitud?: number | null
          created_at?: string
          dominio?: string | null
          entidad?: string
          estado?: number | null
          fecha_origen?: string | null
          fecha_uso?: string | null
          formulario_codigo: string
          id: number
          nid_propietario: string
          numero: string
          observaciones?: string | null
          sigla?: string | null
          solicitud_registro_id?: string | null
          tercero_id?: string | null
        }
        Update: {
          animal_id?: string | null
          consec_solicitud?: number | null
          created_at?: string
          dominio?: string | null
          entidad?: string
          estado?: number | null
          fecha_origen?: string | null
          fecha_uso?: string | null
          formulario_codigo?: string
          id?: number
          nid_propietario?: string
          numero?: string
          observaciones?: string | null
          sigla?: string | null
          tercero_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "consecutivos_animal_id_fkey"
            columns: ["animal_id"]
            isOneToOne: false
            referencedRelation: "libro_genealogico"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consecutivos_formulario_codigo_fkey"
            columns: ["formulario_codigo"]
            isOneToOne: false
            referencedRelation: "formularios"
            referencedColumns: ["codigo"]
          },
          {
            foreignKeyName: "consecutivos_tercero_id_fkey"
            columns: ["tercero_id"]
            isOneToOne: false
            referencedRelation: "terceros"
            referencedColumns: ["id"]
          },
        ]
      }
      consumo_lote: {
        Row: {
          alimento: string | null
          client_request_id: string | null
          costo: number | null
          created_at: string
          created_by: string | null
          fecha: string
          finca_id: string
          id: string
          kg_alimento: number
          lote_id: string
          observaciones: string | null
          producto_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          alimento?: string | null
          client_request_id?: string | null
          costo?: number | null
          created_at?: string
          created_by?: string | null
          fecha?: string
          finca_id: string
          id?: string
          kg_alimento: number
          lote_id: string
          observaciones?: string | null
          producto_id?: string | null
          updated_at?: string
        }
        Update: {
          alimento?: string | null
          client_request_id?: string | null
          costo?: number | null
          created_at?: string
          created_by?: string | null
          fecha?: string
          finca_id?: string
          id?: string
          kg_alimento?: number
          lote_id?: string
          observaciones?: string | null
          producto_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "consumo_lote_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consumo_lote_lote_fk"
            columns: ["lote_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "lotes_ceba"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "consumo_lote_producto_fk"
            columns: ["producto_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "finca_productos"
            referencedColumns: ["id", "finca_id"]
          },
        ]
      }
      controles_calidad: {
        Row: {
          analisis_id: string | null
          animal_id: string | null
          created_at: string
          created_by: string | null
          despacho_id: string | null
          detalle: string | null
          estado: string
          fecha: string | null
          finca_id: string
          id: string
          motivo: string | null
          resultado: string | null
          soporte_path: string | null
          tipo: string
          updated_at: string
          valor: number | null
        }
        ComputedFields: never
        Insert: {
          analisis_id?: string | null
          animal_id?: string | null
          created_at?: string
          created_by?: string | null
          despacho_id?: string | null
          detalle?: string | null
          estado: string
          fecha?: string | null
          finca_id: string
          id?: string
          motivo?: string | null
          resultado?: string | null
          soporte_path?: string | null
          tipo: string
          updated_at?: string
          valor?: number | null
        }
        Update: {
          analisis_id?: string | null
          animal_id?: string | null
          created_at?: string
          created_by?: string | null
          despacho_id?: string | null
          detalle?: string | null
          estado?: string
          fecha?: string | null
          finca_id?: string
          id?: string
          motivo?: string | null
          resultado?: string | null
          soporte_path?: string | null
          tipo?: string
          updated_at?: string
          valor?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "controles_calidad_analisis_fk"
            columns: ["analisis_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "analisis_leche"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "controles_calidad_analisis_fk"
            columns: ["analisis_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_analisis_leche_ultimo"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "controles_calidad_analisis_fk"
            columns: ["analisis_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_rcs_leche_ultimo"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "controles_calidad_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "animales"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "controles_calidad_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_pediluvio_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "controles_calidad_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_podologia_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "controles_calidad_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_repro_hembras"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "controles_calidad_despacho_fk"
            columns: ["despacho_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "despachos_leche"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "controles_calidad_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
        ]
      }
      controles_frio: {
        Row: {
          client_request_id: string | null
          created_at: string
          created_by: string | null
          equipo: string | null
          fecha: string
          finca_id: string
          hora: string | null
          id: string
          momento: string
          observaciones: string | null
          temperatura_c: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          client_request_id?: string | null
          created_at?: string
          created_by?: string | null
          equipo?: string | null
          fecha?: string
          finca_id: string
          hora?: string | null
          id?: string
          momento: string
          observaciones?: string | null
          temperatura_c: number
          updated_at?: string
        }
        Update: {
          client_request_id?: string | null
          created_at?: string
          created_by?: string | null
          equipo?: string | null
          fecha?: string
          finca_id?: string
          hora?: string | null
          id?: string
          momento?: string
          observaciones?: string | null
          temperatura_c?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "controles_frio_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
        ]
      }
      crias: {
        Row: {
          consecutivo_servicio_numero: string | null
          formulario_servicio: string | null
          formulario_servicio_nombre: string | null
          animal_id: string | null
          created_at: string
          finca_id: string
          id: string
          notas: string | null
          parto_id: string
          peso_nacer_kg: number | null
          sexo: Database["public"]["Enums"]["sexo_animal"] | null
          updated_at: string
          vivo: boolean
        }
        ComputedFields: never
        Insert: {
          consecutivo_servicio_numero?: string | null
          formulario_servicio?: string | null
          formulario_servicio_nombre?: string | null
          animal_id?: string | null
          created_at?: string
          finca_id: string
          id?: string
          notas?: string | null
          parto_id: string
          peso_nacer_kg?: number | null
          sexo?: Database["public"]["Enums"]["sexo_animal"] | null
          updated_at?: string
          vivo?: boolean
        }
        Update: {
          consecutivo_servicio_numero?: string | null
          formulario_servicio?: string | null
          formulario_servicio_nombre?: string | null
          animal_id?: string | null
          created_at?: string
          finca_id?: string
          id?: string
          notas?: string | null
          parto_id?: string
          peso_nacer_kg?: number | null
          sexo?: Database["public"]["Enums"]["sexo_animal"] | null
          updated_at?: string
          vivo?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "crias_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "animales"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "crias_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_pediluvio_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "crias_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_podologia_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "crias_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_repro_hembras"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "crias_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crias_parto_fk"
            columns: ["parto_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "partos"
            referencedColumns: ["id", "finca_id"]
          },
        ]
      }
      cuentas_pago_fedeanco: {
        Row: {
          activa: boolean
          banco: string
          concepto: string
          created_at: string
          id: number
          numero_cuenta: string
          tipo_cuenta: string
          titular: string | null
        }
        ComputedFields: never
        Insert: {
          activa?: boolean
          banco: string
          concepto?: string
          created_at?: string
          id?: never
          numero_cuenta: string
          tipo_cuenta: string
          titular?: string | null
        }
        Update: {
          activa?: boolean
          banco?: string
          concepto?: string
          created_at?: string
          id?: never
          numero_cuenta?: string
          tipo_cuenta?: string
          titular?: string | null
        }
        Relationships: []
      }
      despachos_leche: {
        Row: {
          client_request_id: string | null
          cobrado_en: string | null
          cobro_vence: string | null
          comprador: string | null
          created_at: string
          created_by: string | null
          destino_tipo: string
          fecha: string
          finca_id: string
          guia: string | null
          id: string
          iva_tarifa: number | null
          iva_valor: number | null
          litros: number
          observaciones: string | null
          precio_litro: number | null
          tanque: string | null
          temperatura_c: number | null
          tercero_id: string | null
          updated_at: string
          valor_total: number | null
        }
        ComputedFields: never
        Insert: {
          client_request_id?: string | null
          cobrado_en?: string | null
          cobro_vence?: string | null
          comprador?: string | null
          created_at?: string
          created_by?: string | null
          destino_tipo: string
          fecha?: string
          finca_id: string
          guia?: string | null
          id?: string
          iva_tarifa?: number | null
          iva_valor?: never
          litros: number
          observaciones?: string | null
          precio_litro?: number | null
          tanque?: string | null
          temperatura_c?: number | null
          tercero_id?: string | null
          updated_at?: string
          valor_total?: never
        }
        Update: {
          client_request_id?: string | null
          cobrado_en?: string | null
          cobro_vence?: string | null
          comprador?: string | null
          created_at?: string
          created_by?: string | null
          destino_tipo?: string
          fecha?: string
          finca_id?: string
          guia?: string | null
          id?: string
          iva_tarifa?: number | null
          iva_valor?: never
          litros?: number
          observaciones?: string | null
          precio_litro?: number | null
          tanque?: string | null
          temperatura_c?: number | null
          tercero_id?: string | null
          updated_at?: string
          valor_total?: never
        }
        Relationships: [
          {
            foreignKeyName: "despachos_leche_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "despachos_tercero_fk"
            columns: ["tercero_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "finca_terceros"
            referencedColumns: ["id", "finca_id"]
          },
        ]
      }
      diagnosticos_gestacion: {
        Row: {
          client_request_id: string | null
          condicion_corporal: number | null
          created_at: string
          created_by: string | null
          dias_gestacion: number | null
          fecha: string
          finca_id: string
          hembra_id: string
          id: string
          indicador_palpacion: string | null
          metodo: string
          num_fetos: number | null
          observaciones: string | null
          prueba_nombre: string | null
          prueba_resultado: string | null
          responsable: string | null
          resultado: string
          servicio_id: string | null
          updated_at: string
          viabilidad_fetal: string | null
        }
        ComputedFields: never
        Insert: {
          client_request_id?: string | null
          condicion_corporal?: number | null
          created_at?: string
          created_by?: string | null
          dias_gestacion?: number | null
          fecha?: string
          finca_id: string
          hembra_id: string
          id?: string
          indicador_palpacion?: string | null
          metodo?: string
          num_fetos?: number | null
          observaciones?: string | null
          prueba_nombre?: string | null
          prueba_resultado?: string | null
          responsable?: string | null
          resultado: string
          servicio_id?: string | null
          updated_at?: string
          viabilidad_fetal?: string | null
        }
        Update: {
          client_request_id?: string | null
          condicion_corporal?: number | null
          created_at?: string
          created_by?: string | null
          dias_gestacion?: number | null
          fecha?: string
          finca_id?: string
          hembra_id?: string
          id?: string
          indicador_palpacion?: string | null
          metodo?: string
          num_fetos?: number | null
          observaciones?: string | null
          prueba_nombre?: string | null
          prueba_resultado?: string | null
          responsable?: string | null
          resultado?: string
          servicio_id?: string | null
          updated_at?: string
          viabilidad_fetal?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "diagnosticos_gestacion_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "diagnosticos_hembra_fk"
            columns: ["hembra_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "animales"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "diagnosticos_hembra_fk"
            columns: ["hembra_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_pediluvio_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "diagnosticos_hembra_fk"
            columns: ["hembra_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_podologia_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "diagnosticos_hembra_fk"
            columns: ["hembra_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_repro_hembras"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "diagnosticos_servicio_fk"
            columns: ["servicio_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "servicios"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "diagnosticos_servicio_fk"
            columns: ["servicio_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_servicios"
            referencedColumns: ["id", "finca_id"]
          },
        ]
      }
      divipola_departamentos: {
        Row: {
          codigo: string
          nombre: string
        }
        ComputedFields: never
        Insert: {
          codigo: string
          nombre: string
        }
        Update: {
          codigo?: string
          nombre?: string
        }
        Relationships: []
      }
      divipola_municipios: {
        Row: {
          codigo: string
          departamento_codigo: string
          nombre: string
          tipo: string
        }
        ComputedFields: never
        Insert: {
          codigo: string
          departamento_codigo: string
          nombre: string
          tipo: string
        }
        Update: {
          codigo?: string
          departamento_codigo?: string
          nombre?: string
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "divipola_municipios_departamento_codigo_fkey"
            columns: ["departamento_codigo"]
            isOneToOne: false
            referencedRelation: "divipola_departamentos"
            referencedColumns: ["codigo"]
          },
        ]
      }
      empadronamiento_hembras: {
        Row: {
          created_at: string
          created_by: string | null
          empadronamiento_id: string
          endogamia: number
          excepcion: boolean
          finca_id: string
          hembra_id: string
          id: string
          macho_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          empadronamiento_id: string
          endogamia: number
          excepcion?: boolean
          finca_id: string
          hembra_id: string
          id?: string
          macho_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          empadronamiento_id?: string
          endogamia?: number
          excepcion?: boolean
          finca_id?: string
          hembra_id?: string
          id?: string
          macho_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "emp_hembras_animal_fk"
            columns: ["hembra_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "animales"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "emp_hembras_animal_fk"
            columns: ["hembra_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_pediluvio_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "emp_hembras_animal_fk"
            columns: ["hembra_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_podologia_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "emp_hembras_animal_fk"
            columns: ["hembra_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_repro_hembras"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "emp_hembras_lote_fk"
            columns: ["empadronamiento_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "empadronamientos"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "emp_hembras_lote_fk"
            columns: ["empadronamiento_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_empadronamientos"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "emp_hembras_macho_fk"
            columns: ["empadronamiento_id", "macho_id"]
            isOneToOne: false
            referencedRelation: "empadronamiento_machos"
            referencedColumns: ["empadronamiento_id", "macho_id"]
          },
        ]
      }
      empadronamiento_machos: {
        Row: {
          created_at: string
          created_by: string | null
          empadronamiento_id: string
          externo: boolean
          finca_id: string
          macho_id: string
          num_hembras: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          empadronamiento_id: string
          externo?: boolean
          finca_id: string
          macho_id: string
          num_hembras?: number | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          empadronamiento_id?: string
          externo?: boolean
          finca_id?: string
          macho_id?: string
          num_hembras?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "emp_machos_lote_fk"
            columns: ["empadronamiento_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "empadronamientos"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "emp_machos_lote_fk"
            columns: ["empadronamiento_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_empadronamientos"
            referencedColumns: ["id", "finca_id"]
          },
        ]
      }
      empadronamientos: {
        Row: {
          cc_min: number
          cerrado_en: string | null
          client_request_id: string | null
          created_at: string
          created_by: string | null
          edad_min_meses: number
          especie: Database["public"]["Enums"]["especie"]
          fecha_base: string | null
          fecha_fin_prevista: string
          fecha_inicio: string
          finca_id: string
          hembras_por_macho: number | null
          id: string
          nombre: string
          observaciones: string | null
          peso_min_kg: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cc_min?: number
          cerrado_en?: string | null
          client_request_id?: string | null
          created_at?: string
          created_by?: string | null
          edad_min_meses: number
          especie: Database["public"]["Enums"]["especie"]
          fecha_base?: string | null
          fecha_fin_prevista: string
          fecha_inicio?: string
          finca_id: string
          hembras_por_macho?: number | null
          id?: string
          nombre: string
          observaciones?: string | null
          peso_min_kg: number
          updated_at?: string
        }
        Update: {
          cc_min?: number
          cerrado_en?: string | null
          client_request_id?: string | null
          created_at?: string
          created_by?: string | null
          edad_min_meses?: number
          especie?: Database["public"]["Enums"]["especie"]
          fecha_base?: string | null
          fecha_fin_prevista?: string
          fecha_inicio?: string
          finca_id?: string
          hembras_por_macho?: number | null
          id?: string
          nombre?: string
          observaciones?: string | null
          peso_min_kg?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "empadronamientos_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
        ]
      }
      esquila_animales: {
        Row: {
          animal_id: string
          created_at: string
          esquila_id: string
          finca_id: string
          id: string
          peso_vellon_kg: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          animal_id: string
          created_at?: string
          esquila_id: string
          finca_id: string
          id?: string
          peso_vellon_kg?: number | null
          updated_at?: string
        }
        Update: {
          animal_id?: string
          created_at?: string
          esquila_id?: string
          finca_id?: string
          id?: string
          peso_vellon_kg?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "esquila_animales_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "animales"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "esquila_animales_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_pediluvio_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "esquila_animales_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_podologia_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "esquila_animales_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_repro_hembras"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "esquila_animales_esquila_fk"
            columns: ["esquila_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "esquilas"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "esquila_animales_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
        ]
      }
      esquilas: {
        Row: {
          anulada_en: string | null
          client_request_id: string | null
          costo: number | null
          created_at: string
          created_by: string | null
          esquilador: string | null
          fecha: string
          finca_id: string
          id: string
          notas: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          anulada_en?: string | null
          client_request_id?: string | null
          costo?: number | null
          created_at?: string
          created_by?: string | null
          esquilador?: string | null
          fecha: string
          finca_id: string
          id?: string
          notas?: string | null
          updated_at?: string
        }
        Update: {
          anulada_en?: string | null
          client_request_id?: string | null
          costo?: number | null
          created_at?: string
          created_by?: string | null
          esquilador?: string | null
          fecha?: string
          finca_id?: string
          id?: string
          notas?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "esquilas_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
        ]
      }
      evaluaciones_famacha: {
        Row: {
          animal_id: string
          created_at: string
          created_by: string | null
          fecha: string
          finca_id: string
          id: string
          observaciones: string | null
          puntaje: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          animal_id: string
          created_at?: string
          created_by?: string | null
          fecha: string
          finca_id: string
          id?: string
          observaciones?: string | null
          puntaje: number
          updated_at?: string
        }
        Update: {
          animal_id?: string
          created_at?: string
          created_by?: string | null
          fecha?: string
          finca_id?: string
          id?: string
          observaciones?: string | null
          puntaje?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "evaluaciones_famacha_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "famacha_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "animales"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "famacha_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_pediluvio_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "famacha_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_podologia_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "famacha_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_repro_hembras"
            referencedColumns: ["animal_id", "finca_id"]
          },
        ]
      }
      evento_sanitario_animales: {
        Row: {
          animal_id: string
          evento_id: string
          finca_id: string
        }
        ComputedFields: never
        Insert: {
          animal_id: string
          evento_id: string
          finca_id: string
        }
        Update: {
          animal_id?: string
          evento_id?: string
          finca_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "esa_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "animales"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "esa_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_pediluvio_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "esa_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_podologia_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "esa_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_repro_hembras"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "esa_evento_fk"
            columns: ["evento_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "eventos_sanitarios"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "esa_evento_fk"
            columns: ["evento_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_eventos_animal"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "esa_evento_fk"
            columns: ["evento_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_eventos_sanitarios"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "evento_sanitario_animales_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
        ]
      }
      eventos_sanitarios: {
        Row: {
          anestesia: string | null
          categoria: string | null
          client_request_id: string | null
          cojera: number | null
          concentracion_pct: number | null
          costo: number | null
          created_at: string
          created_by: string | null
          diagnostico: string | null
          dias_tratamiento: number | null
          dosis: number | null
          etapa: string | null
          fecha: string
          fecha_vencimiento: string | null
          fin_retiro_carne: string | null
          fin_retiro_leche: string | null
          finca_id: string
          id: string
          importacion_id: string | null
          lote_producto: string | null
          minutos: number | null
          motivo: string | null
          observaciones: string | null
          producto_id: string | null
          producto_nombre: string | null
          proxima_fecha: string | null
          responsable: string | null
          retiro_carne_dias: number
          retiro_leche_dias: number
          tipo: string
          unidad_dosis: string | null
          updated_at: string
          via: string | null
        }
        ComputedFields: never
        Insert: {
          anestesia?: string | null
          categoria?: string | null
          client_request_id?: string | null
          cojera?: number | null
          concentracion_pct?: number | null
          costo?: number | null
          created_at?: string
          created_by?: string | null
          diagnostico?: string | null
          dias_tratamiento?: number | null
          dosis?: number | null
          etapa?: string | null
          fecha?: string
          fecha_vencimiento?: string | null
          fin_retiro_carne?: never
          fin_retiro_leche?: never
          finca_id: string
          id?: string
          importacion_id?: string | null
          lote_producto?: string | null
          minutos?: number | null
          motivo?: string | null
          observaciones?: string | null
          producto_id?: string | null
          producto_nombre?: string | null
          proxima_fecha?: string | null
          responsable?: string | null
          retiro_carne_dias?: number
          retiro_leche_dias?: number
          tipo: string
          unidad_dosis?: string | null
          updated_at?: string
          via?: string | null
        }
        Update: {
          anestesia?: string | null
          categoria?: string | null
          client_request_id?: string | null
          cojera?: number | null
          concentracion_pct?: number | null
          costo?: number | null
          created_at?: string
          created_by?: string | null
          diagnostico?: string | null
          dias_tratamiento?: number | null
          dosis?: number | null
          etapa?: string | null
          fecha?: string
          fecha_vencimiento?: string | null
          fin_retiro_carne?: never
          fin_retiro_leche?: never
          finca_id?: string
          id?: string
          importacion_id?: string | null
          lote_producto?: string | null
          minutos?: number | null
          motivo?: string | null
          observaciones?: string | null
          producto_id?: string | null
          producto_nombre?: string | null
          proxima_fecha?: string | null
          responsable?: string | null
          retiro_carne_dias?: number
          retiro_leche_dias?: number
          tipo?: string
          unidad_dosis?: string | null
          updated_at?: string
          via?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "eventos_sanitarios_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "eventos_sanitarios_importacion_fk"
            columns: ["importacion_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "importaciones"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "eventos_sanitarios_producto_fk"
            columns: ["producto_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "productos_veterinarios"
            referencedColumns: ["id", "finca_id"]
          },
        ]
      }
      examenes_coprologicos: {
        Row: {
          animal_id: string
          client_request_id: string | null
          created_at: string
          created_by: string | null
          evento_id: string | null
          fecha: string
          finca_id: string
          hpg: number | null
          id: string
          laboratorio: string | null
          momento: string
          observaciones: string | null
          opg: number | null
          otros_parasitos: string[]
          tecnica: string
          tipo_muestra: string | null
          tomada_por: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          animal_id: string
          client_request_id?: string | null
          created_at?: string
          created_by?: string | null
          evento_id?: string | null
          fecha: string
          finca_id: string
          hpg?: number | null
          id?: string
          laboratorio?: string | null
          momento?: string
          observaciones?: string | null
          opg?: number | null
          otros_parasitos?: string[]
          tecnica?: string
          tipo_muestra?: string | null
          tomada_por?: string | null
          updated_at?: string
        }
        Update: {
          animal_id?: string
          client_request_id?: string | null
          created_at?: string
          created_by?: string | null
          evento_id?: string | null
          fecha?: string
          finca_id?: string
          hpg?: number | null
          id?: string
          laboratorio?: string | null
          momento?: string
          observaciones?: string | null
          opg?: number | null
          otros_parasitos?: string[]
          tecnica?: string
          tipo_muestra?: string | null
          tomada_por?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "coprologico_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "animales"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "coprologico_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_pediluvio_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "coprologico_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_podologia_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "coprologico_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_repro_hembras"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "coprologico_evento_fk"
            columns: ["evento_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "eventos_sanitarios"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "coprologico_evento_fk"
            columns: ["evento_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_eventos_animal"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "coprologico_evento_fk"
            columns: ["evento_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_eventos_sanitarios"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "examenes_coprologicos_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
        ]
      }
      federacion_evento_respuestas: {
        Row: {
          decidido_en: string
          decision: string
          evento_id: string
          tercero_id: string | null
          user_id: string
        }
        Insert: {
          decidido_en?: string
          decision: string
          evento_id: string
          tercero_id?: string | null
          user_id: string
        }
        Update: {
          decidido_en?: string
          decision?: string
          evento_id?: string
          tercero_id?: string | null
          user_id?: string
        }
        Relationships: []
      }
      ferias: {
        Row: {
          created_at: string
          created_by: string | null
          departamento: string | null
          departamento_dane: string | null
          fecha_fin: string | null
          fecha_inicio: string
          finca_id: string
          id: string
          municipio: string | null
          municipio_dane: string | null
          nivel: string
          nivel1_codigo: string | null
          nivel2_codigo: string | null
          nombre: string
          notas: string | null
          organizador: string | null
          pais: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          departamento?: string | null
          departamento_dane?: string | null
          fecha_fin?: string | null
          fecha_inicio: string
          finca_id: string
          id?: string
          municipio?: string | null
          municipio_dane?: string | null
          nivel?: string
          nivel1_codigo?: string | null
          nivel2_codigo?: string | null
          nombre: string
          notas?: string | null
          organizador?: string | null
          pais?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          departamento?: string | null
          departamento_dane?: string | null
          fecha_fin?: string | null
          fecha_inicio?: string
          finca_id?: string
          id?: string
          municipio?: string | null
          municipio_dane?: string | null
          nivel?: string
          nivel1_codigo?: string | null
          nivel2_codigo?: string | null
          nombre?: string
          notas?: string | null
          organizador?: string | null
          pais?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ferias_departamento_dane_fkey"
            columns: ["departamento_dane"]
            isOneToOne: false
            referencedRelation: "divipola_departamentos"
            referencedColumns: ["codigo"]
          },
          {
            foreignKeyName: "ferias_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ferias_municipio_dane_fkey"
            columns: ["municipio_dane"]
            isOneToOne: false
            referencedRelation: "divipola_municipios"
            referencedColumns: ["codigo"]
          },
          {
            foreignKeyName: "ferias_nivel1_fkey"
            columns: ["pais", "nivel1_codigo"]
            isOneToOne: false
            referencedRelation: "geo_divisiones"
            referencedColumns: ["pais", "codigo"]
          },
          {
            foreignKeyName: "ferias_nivel2_fkey"
            columns: ["pais", "nivel2_codigo"]
            isOneToOne: false
            referencedRelation: "geo_divisiones"
            referencedColumns: ["pais", "codigo"]
          },
          {
            foreignKeyName: "ferias_pais_fkey"
            columns: ["pais"]
            isOneToOne: false
            referencedRelation: "geo_paises"
            referencedColumns: ["codigo"]
          },
        ]
      }
      finca_ajustes: {
        Row: {
          cc_venta_max: number
          cc_venta_min: number
          ccs_limite_miles_ml: number
          corral_razon_peso: number
          created_at: string
          destete_dias: number
          dx_prenez_dia_desde: number
          dx_prenez_dia_hasta: number
          esquila_aviso_dias: number
          esquila_cada_meses: number
          factor_prestacional: number
          finca_id: string
          gdp_minima_g: number
          iva_tarifa_defecto: number | null
          meses_lluvia: number[]
          ms_mantenimiento_pct: number
          ms_produccion_max_pct: number
          ms_produccion_min_pct: number
          parto_preparar_dias: number
          parto_vigilar_dias: number
          pediluvio_dias: number
          pediluvio_dias_lluvia: number
          podologia_inspeccion_dias: number
          secado_dias_antes_parto: number
          servicio_cc_min: number
          servicio_edad_min_meses: number
          servicio_peso_adulto_pct: number
          stock_autonomia_dias: number
          ultimo_tercio_dia: number
          updated_at: string
          updated_by: string | null
          vacia_aviso_dias: number
          vacia_urgente_dias: number
          vacuna_clostridiosis_dias: number | null
          vacuna_rabia_dias: number | null
        }
        ComputedFields: never
        Insert: {
          cc_venta_max?: number
          cc_venta_min?: number
          ccs_limite_miles_ml?: number
          corral_razon_peso?: number
          created_at?: string
          destete_dias?: number
          dx_prenez_dia_desde?: number
          dx_prenez_dia_hasta?: number
          esquila_aviso_dias?: number
          esquila_cada_meses?: number
          factor_prestacional?: number
          finca_id: string
          gdp_minima_g?: number
          iva_tarifa_defecto?: number | null
          meses_lluvia?: number[]
          ms_mantenimiento_pct?: number
          ms_produccion_max_pct?: number
          ms_produccion_min_pct?: number
          parto_preparar_dias?: number
          parto_vigilar_dias?: number
          pediluvio_dias?: number
          pediluvio_dias_lluvia?: number
          podologia_inspeccion_dias?: number
          secado_dias_antes_parto?: number
          servicio_cc_min?: number
          servicio_edad_min_meses?: number
          servicio_peso_adulto_pct?: number
          stock_autonomia_dias?: number
          ultimo_tercio_dia?: number
          updated_at?: string
          updated_by?: string | null
          vacia_aviso_dias?: number
          vacia_urgente_dias?: number
          vacuna_clostridiosis_dias?: number | null
          vacuna_rabia_dias?: number | null
        }
        Update: {
          cc_venta_max?: number
          cc_venta_min?: number
          ccs_limite_miles_ml?: number
          corral_razon_peso?: number
          created_at?: string
          destete_dias?: number
          dx_prenez_dia_desde?: number
          dx_prenez_dia_hasta?: number
          esquila_aviso_dias?: number
          esquila_cada_meses?: number
          factor_prestacional?: number
          finca_id?: string
          gdp_minima_g?: number
          iva_tarifa_defecto?: number | null
          meses_lluvia?: number[]
          ms_mantenimiento_pct?: number
          ms_produccion_max_pct?: number
          ms_produccion_min_pct?: number
          parto_preparar_dias?: number
          parto_vigilar_dias?: number
          pediluvio_dias?: number
          pediluvio_dias_lluvia?: number
          podologia_inspeccion_dias?: number
          secado_dias_antes_parto?: number
          servicio_cc_min?: number
          servicio_edad_min_meses?: number
          servicio_peso_adulto_pct?: number
          stock_autonomia_dias?: number
          ultimo_tercio_dia?: number
          updated_at?: string
          updated_by?: string | null
          vacia_aviso_dias?: number
          vacia_urgente_dias?: number
          vacuna_clostridiosis_dias?: number | null
          vacuna_rabia_dias?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "finca_ajustes_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: true
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
        ]
      }
      finca_ajustes_especie: {
        Row: {
          created_at: string
          especie: Database["public"]["Enums"]["especie"]
          finca_id: string
          gestacion_dias: number
          grasa_max_pct: number | null
          grasa_min_pct: number | null
          peso_adulto_hembra_kg: number | null
          peso_faena_max_kg: number | null
          peso_faena_min_kg: number | null
          proteina_max_pct: number | null
          proteina_min_pct: number | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          especie: Database["public"]["Enums"]["especie"]
          finca_id: string
          gestacion_dias: number
          grasa_max_pct?: number | null
          grasa_min_pct?: number | null
          peso_adulto_hembra_kg?: number | null
          peso_faena_max_kg?: number | null
          peso_faena_min_kg?: number | null
          proteina_max_pct?: number | null
          proteina_min_pct?: number | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          created_at?: string
          especie?: Database["public"]["Enums"]["especie"]
          finca_id?: string
          gestacion_dias?: number
          grasa_max_pct?: number | null
          grasa_min_pct?: number | null
          peso_adulto_hembra_kg?: number | null
          peso_faena_max_kg?: number | null
          peso_faena_min_kg?: number | null
          proteina_max_pct?: number | null
          proteina_min_pct?: number | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "finca_ajustes_especie_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
        ]
      }
      finca_miembros: {
        Row: {
          created_at: string
          finca_id: string
          rol: Database["public"]["Enums"]["rol_finca"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          finca_id: string
          rol: Database["public"]["Enums"]["rol_finca"]
          user_id: string
        }
        Update: {
          created_at?: string
          finca_id?: string
          rol?: Database["public"]["Enums"]["rol_finca"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "finca_miembros_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
        ]
      }
      finca_modulos: {
        Row: {
          activo: boolean
          finca_id: string
          modulo: Database["public"]["Enums"]["modulo_app"]
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          finca_id: string
          modulo: Database["public"]["Enums"]["modulo_app"]
        }
        Update: {
          activo?: boolean
          finca_id?: string
          modulo?: Database["public"]["Enums"]["modulo_app"]
        }
        Relationships: [
          {
            foreignKeyName: "finca_modulos_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
        ]
      }
      finca_productos: {
        Row: {
          activo: boolean
          automatico: boolean
          clave: string | null
          created_at: string
          finca_id: string
          id: string
          importacion_id: string | null
          kg_por_unidad: number | null
          linea: string | null
          nombre: string
          orden: number
          precio_habitual: number | null
          rubro: string | null
          tipo: string
          unidad: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          automatico?: boolean
          clave?: string | null
          created_at?: string
          finca_id: string
          id?: string
          importacion_id?: string | null
          kg_por_unidad?: number | null
          linea?: string | null
          nombre: string
          orden?: number
          precio_habitual?: number | null
          rubro?: string | null
          tipo: string
          unidad?: string | null
          updated_at?: string
        }
        Update: {
          activo?: boolean
          automatico?: boolean
          clave?: string | null
          created_at?: string
          finca_id?: string
          id?: string
          importacion_id?: string | null
          kg_por_unidad?: number | null
          linea?: string | null
          nombre?: string
          orden?: number
          precio_habitual?: number | null
          rubro?: string | null
          tipo?: string
          unidad?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "finca_productos_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "finca_productos_importacion_fk"
            columns: ["importacion_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "importaciones"
            referencedColumns: ["id", "finca_id"]
          },
        ]
      }
      finca_terceros: {
        Row: {
          activo: boolean
          created_at: string
          finca_id: string
          id: string
          nombre: string
          tipo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          created_at?: string
          finca_id: string
          id?: string
          nombre: string
          tipo?: string
          updated_at?: string
        }
        Update: {
          activo?: boolean
          created_at?: string
          finca_id?: string
          id?: string
          nombre?: string
          tipo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "finca_terceros_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
        ]
      }
      fincas: {
        Row: {
          activada_en: string | null
          created_at: string
          created_by: string | null
          departamento: string | null
          departamento_dane: string | null
          especies: Database["public"]["Enums"]["especie"][]
          id: string
          latitud: number | null
          logo_path: string | null
          longitud: number | null
          moneda: string
          municipio: string | null
          municipio_dane: string | null
          nivel1_codigo: string | null
          nivel2_codigo: string | null
          nombre: string
          pais: string
          plan: string
          plan_vence_en: string | null
          prefijo: string | null
          proposito: Database["public"]["Enums"]["vocacion_animal"]
          tarifa: string
          umbral_endogamia: number
          updated_at: string
          vereda: string | null
          zona_horaria: string
        }
        ComputedFields: never
        Insert: {
          activada_en?: string | null
          created_at?: string
          created_by?: string | null
          departamento?: string | null
          departamento_dane?: string | null
          especies?: Database["public"]["Enums"]["especie"][]
          id?: string
          latitud?: number | null
          logo_path?: string | null
          longitud?: number | null
          moneda?: string
          municipio?: string | null
          municipio_dane?: string | null
          nivel1_codigo?: string | null
          nivel2_codigo?: string | null
          nombre: string
          pais?: string
          plan?: string
          plan_vence_en?: string | null
          prefijo?: string | null
          proposito?: Database["public"]["Enums"]["vocacion_animal"]
          tarifa?: string
          umbral_endogamia?: number
          updated_at?: string
          vereda?: string | null
          zona_horaria?: string
        }
        Update: {
          activada_en?: string | null
          created_at?: string
          created_by?: string | null
          departamento?: string | null
          departamento_dane?: string | null
          especies?: Database["public"]["Enums"]["especie"][]
          id?: string
          latitud?: number | null
          logo_path?: string | null
          longitud?: number | null
          moneda?: string
          municipio?: string | null
          municipio_dane?: string | null
          nivel1_codigo?: string | null
          nivel2_codigo?: string | null
          nombre?: string
          pais?: string
          plan?: string
          plan_vence_en?: string | null
          prefijo?: string | null
          proposito?: Database["public"]["Enums"]["vocacion_animal"]
          tarifa?: string
          umbral_endogamia?: number
          updated_at?: string
          vereda?: string | null
          zona_horaria?: string
        }
        Relationships: [
          {
            foreignKeyName: "fincas_departamento_dane_fkey"
            columns: ["departamento_dane"]
            isOneToOne: false
            referencedRelation: "divipola_departamentos"
            referencedColumns: ["codigo"]
          },
          {
            foreignKeyName: "fincas_municipio_dane_fkey"
            columns: ["municipio_dane"]
            isOneToOne: false
            referencedRelation: "divipola_municipios"
            referencedColumns: ["codigo"]
          },
          {
            foreignKeyName: "fincas_nivel1_fkey"
            columns: ["pais", "nivel1_codigo"]
            isOneToOne: false
            referencedRelation: "geo_divisiones"
            referencedColumns: ["pais", "codigo"]
          },
          {
            foreignKeyName: "fincas_nivel2_fkey"
            columns: ["pais", "nivel2_codigo"]
            isOneToOne: false
            referencedRelation: "geo_divisiones"
            referencedColumns: ["pais", "codigo"]
          },
          {
            foreignKeyName: "fincas_pais_fkey"
            columns: ["pais"]
            isOneToOne: false
            referencedRelation: "geo_paises"
            referencedColumns: ["codigo"]
          },
        ]
      }
      formularios: {
        Row: {
          anio: number | null
          aplicativo: string
          codigo: string | null
          descripcion: string | null
          id: number
          observaciones: string | null
          perfil: number
          valor: number | null
        }
        ComputedFields: never
        Insert: {
          anio?: number | null
          aplicativo?: string
          codigo?: string | null
          descripcion?: string | null
          id: number
          observaciones?: string | null
          perfil?: number
          valor?: number | null
        }
        Update: {
          anio?: number | null
          aplicativo?: string
          codigo?: string | null
          descripcion?: string | null
          id?: number
          observaciones?: string | null
          perfil?: number
          valor?: number | null
        }
        Relationships: []
      }
      gastos: {
        Row: {
          animal_id: string | null
          cantidad: number | null
          client_request_id: string | null
          created_at: string
          created_by: string | null
          descripcion: string
          destino_tipo: string
          especie: string | null
          fecha: string
          finca_id: string
          id: string
          iva_tarifa: number | null
          iva_valor: number | null
          lote_id: string | null
          lote_producto: string | null
          lote_vencimiento: string | null
          monto: number
          observaciones: string | null
          pagado_en: string | null
          producto_id: string | null
          producto_vet_id: string | null
          proveedor: string | null
          rubro: string
          soporte_path: string | null
          tercero_id: string | null
          ubicacion_id: string | null
          unidad: string | null
          updated_at: string
          vence: string | null
        }
        ComputedFields: never
        Insert: {
          animal_id?: string | null
          cantidad?: number | null
          client_request_id?: string | null
          created_at?: string
          created_by?: string | null
          descripcion: string
          destino_tipo?: string
          especie?: string | null
          fecha: string
          finca_id: string
          id?: string
          iva_tarifa?: number | null
          iva_valor?: never
          lote_id?: string | null
          lote_producto?: string | null
          lote_vencimiento?: string | null
          monto: number
          observaciones?: string | null
          pagado_en?: string | null
          producto_id?: string | null
          producto_vet_id?: string | null
          proveedor?: string | null
          rubro: string
          soporte_path?: string | null
          tercero_id?: string | null
          ubicacion_id?: string | null
          unidad?: string | null
          updated_at?: string
          vence?: string | null
        }
        Update: {
          animal_id?: string | null
          cantidad?: number | null
          client_request_id?: string | null
          created_at?: string
          created_by?: string | null
          descripcion?: string
          destino_tipo?: string
          especie?: string | null
          fecha?: string
          finca_id?: string
          id?: string
          iva_tarifa?: number | null
          iva_valor?: never
          lote_id?: string | null
          lote_producto?: string | null
          lote_vencimiento?: string | null
          monto?: number
          observaciones?: string | null
          pagado_en?: string | null
          producto_id?: string | null
          producto_vet_id?: string | null
          proveedor?: string | null
          rubro?: string
          soporte_path?: string | null
          tercero_id?: string | null
          ubicacion_id?: string | null
          unidad?: string | null
          updated_at?: string
          vence?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "gastos_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "animales"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "gastos_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_pediluvio_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "gastos_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_podologia_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "gastos_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_repro_hembras"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "gastos_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gastos_lote_fk"
            columns: ["lote_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "lotes_ceba"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "gastos_producto_fk"
            columns: ["producto_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "finca_productos"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "gastos_producto_vet_fk"
            columns: ["producto_vet_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "productos_veterinarios"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "gastos_tercero_fk"
            columns: ["tercero_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "finca_terceros"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "gastos_ubicacion_fk"
            columns: ["ubicacion_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "ubicaciones"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "gastos_ubicacion_fk"
            columns: ["ubicacion_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_ubicaciones"
            referencedColumns: ["id", "finca_id"]
          },
        ]
      }
      geo_alias: {
        Row: {
          alias: string
          codigo: string
          pais: string
        }
        ComputedFields: never
        Insert: {
          alias: string
          codigo: string
          pais: string
        }
        Update: {
          alias?: string
          codigo?: string
          pais?: string
        }
        Relationships: [
          {
            foreignKeyName: "geo_alias_pais_codigo_fkey"
            columns: ["pais", "codigo"]
            isOneToOne: false
            referencedRelation: "geo_divisiones"
            referencedColumns: ["pais", "codigo"]
          },
        ]
      }
      geo_divisiones: {
        Row: {
          codigo: string
          nivel: number
          nombre: string
          padre_codigo: string | null
          pais: string
          tipo: string | null
        }
        ComputedFields: never
        Insert: {
          codigo: string
          nivel: number
          nombre: string
          padre_codigo?: string | null
          pais: string
          tipo?: string | null
        }
        Update: {
          codigo?: string
          nivel?: number
          nombre?: string
          padre_codigo?: string | null
          pais?: string
          tipo?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "geo_divisiones_pais_fkey"
            columns: ["pais"]
            isOneToOne: false
            referencedRelation: "geo_paises"
            referencedColumns: ["codigo"]
          },
          {
            foreignKeyName: "geo_divisiones_pais_padre_codigo_fkey"
            columns: ["pais", "padre_codigo"]
            isOneToOne: false
            referencedRelation: "geo_divisiones"
            referencedColumns: ["pais", "codigo"]
          },
        ]
      }
      geo_paises: {
        Row: {
          activo: boolean
          codigo: string
          fuente: string
          moneda_defecto: string
          nivel1_nombre: string
          nivel2_nombre: string
          nombre: string
          zona_horaria: string
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          codigo: string
          fuente: string
          moneda_defecto: string
          nivel1_nombre: string
          nivel2_nombre: string
          nombre: string
          zona_horaria: string
        }
        Update: {
          activo?: boolean
          codigo?: string
          fuente?: string
          moneda_defecto?: string
          nivel1_nombre?: string
          nivel2_nombre?: string
          nombre?: string
          zona_horaria?: string
        }
        Relationships: []
      }
      importaciones: {
        Row: {
          actualizados: number
          archivo: string | null
          cambios: NonNullable<Json>
          creados: number
          created_at: string
          created_by: string | null
          deshecha_en: string | null
          deshecha_por: string | null
          estado: string
          finca_id: string
          grupo: string | null
          id: string
          modo: string
          omitidos: number
          orden: number
          tipo: string
        }
        ComputedFields: never
        Insert: {
          actualizados?: number
          archivo?: string | null
          cambios?: NonNullable<Json>
          creados?: number
          created_at?: string
          created_by?: string | null
          deshecha_en?: string | null
          deshecha_por?: string | null
          estado?: string
          finca_id: string
          grupo?: string | null
          id?: string
          modo: string
          omitidos?: number
          orden?: never
          tipo?: string
        }
        Update: {
          actualizados?: number
          archivo?: string | null
          cambios?: NonNullable<Json>
          creados?: number
          created_at?: string
          created_by?: string | null
          deshecha_en?: string | null
          deshecha_por?: string | null
          estado?: string
          finca_id?: string
          grupo?: string | null
          id?: string
          modo?: string
          omitidos?: number
          orden?: never
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "importaciones_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
        ]
      }
      inventario_inicial_afiliado: {
        Row: {
          borregos: number
          cabras_adultas: number
          cabras_hembras_cabretonas: number
          cabros_adultos: number
          cabros_jovenes: number
          cabros_reproductores: number
          carneros: number
          ovejas_adultas: number
          ovejas_hembras_borregas: number
          created_at: string
          razas: number[]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          borregos?: number
          cabras_adultas?: number
          cabras_hembras_cabretonas?: number
          cabros_adultos?: number
          cabros_jovenes?: number
          cabros_reproductores?: number
          carneros?: number
          ovejas_adultas?: number
          ovejas_hembras_borregas?: number
          created_at?: string
          razas?: number[]
          updated_at?: string
          user_id: string
        }
        Update: {
          borregos?: number
          cabras_adultas?: number
          cabras_hembras_cabretonas?: number
          cabros_adultos?: number
          cabros_jovenes?: number
          cabros_reproductores?: number
          carneros?: number
          ovejas_adultas?: number
          ovejas_hembras_borregas?: number
          created_at?: string
          razas?: number[]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      intentos_reclamo: {
        Row: {
          created_at: string
          encontrado: boolean
          id: number
          titular_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          encontrado: boolean
          id?: never
          titular_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          encontrado?: boolean
          id?: never
          titular_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "intentos_reclamo_titular_id_fkey"
            columns: ["titular_id"]
            isOneToOne: false
            referencedRelation: "libro_titulares"
            referencedColumns: ["id"]
          },
        ]
      }
      inventario_alimento_movimientos: {
        Row: {
          cantidad: number
          client_request_id: string | null
          created_at: string
          created_by: string | null
          fecha: string
          finca_id: string
          id: string
          importacion_id: string | null
          lote_id: string | null
          motivo: string | null
          observaciones: string | null
          producto_id: string
          tipo: string
          ubicacion_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cantidad: number
          client_request_id?: string | null
          created_at?: string
          created_by?: string | null
          fecha: string
          finca_id: string
          id?: string
          importacion_id?: string | null
          lote_id?: string | null
          motivo?: string | null
          observaciones?: string | null
          producto_id: string
          tipo: string
          ubicacion_id?: string | null
          updated_at?: string
        }
        Update: {
          cantidad?: number
          client_request_id?: string | null
          created_at?: string
          created_by?: string | null
          fecha?: string
          finca_id?: string
          id?: string
          importacion_id?: string | null
          lote_id?: string | null
          motivo?: string | null
          observaciones?: string | null
          producto_id?: string
          tipo?: string
          ubicacion_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "inv_alimento_lote_fk"
            columns: ["lote_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "lotes_ceba"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "inv_alimento_producto_fk"
            columns: ["producto_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "finca_productos"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "inv_alimento_ubicacion_fk"
            columns: ["ubicacion_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "ubicaciones"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "inv_alimento_ubicacion_fk"
            columns: ["ubicacion_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_ubicaciones"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "inventario_alimento_movimientos_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventario_alimento_movimientos_importacion_fk"
            columns: ["importacion_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "importaciones"
            referencedColumns: ["id", "finca_id"]
          },
        ]
      }
      inventario_movimientos: {
        Row: {
          cantidad: number
          client_request_id: string | null
          created_at: string
          created_by: string | null
          fecha: string
          finca_id: string
          id: string
          importacion_id: string | null
          lote: string | null
          motivo: string | null
          observaciones: string | null
          producto_vet_id: string
          tipo: string
          updated_at: string
          vencimiento: string | null
        }
        ComputedFields: never
        Insert: {
          cantidad: number
          client_request_id?: string | null
          created_at?: string
          created_by?: string | null
          fecha: string
          finca_id: string
          id?: string
          importacion_id?: string | null
          lote?: string | null
          motivo?: string | null
          observaciones?: string | null
          producto_vet_id: string
          tipo: string
          updated_at?: string
          vencimiento?: string | null
        }
        Update: {
          cantidad?: number
          client_request_id?: string | null
          created_at?: string
          created_by?: string | null
          fecha?: string
          finca_id?: string
          id?: string
          importacion_id?: string | null
          lote?: string | null
          motivo?: string | null
          observaciones?: string | null
          producto_vet_id?: string
          tipo?: string
          updated_at?: string
          vencimiento?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "inventario_mov_producto_fk"
            columns: ["producto_vet_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "productos_veterinarios"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "inventario_movimientos_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventario_movimientos_importacion_fk"
            columns: ["importacion_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "importaciones"
            referencedColumns: ["id", "finca_id"]
          },
        ]
      }
      invitaciones: {
        Row: {
          aceptada_en: string | null
          aceptada_por: string | null
          created_at: string
          email: string
          expira_en: string
          finca_id: string
          id: string
          invitado_por: string | null
          rol: Database["public"]["Enums"]["rol_finca"]
          token: string
        }
        ComputedFields: never
        Insert: {
          aceptada_en?: string | null
          aceptada_por?: string | null
          created_at?: string
          email: string
          expira_en?: string
          finca_id: string
          id?: string
          invitado_por?: string | null
          rol: Database["public"]["Enums"]["rol_finca"]
          token?: string
        }
        Update: {
          aceptada_en?: string | null
          aceptada_por?: string | null
          created_at?: string
          email?: string
          expira_en?: string
          finca_id?: string
          id?: string
          invitado_por?: string | null
          rol?: Database["public"]["Enums"]["rol_finca"]
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "invitaciones_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
        ]
      }
      lactancias: {
        Row: {
          animal_id: string
          created_at: string
          created_by: string | null
          fecha_parto: string
          fecha_secado: string | null
          finca_id: string
          id: string
          notas: string | null
          numero: number
          parto_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          animal_id: string
          created_at?: string
          created_by?: string | null
          fecha_parto: string
          fecha_secado?: string | null
          finca_id: string
          id?: string
          notas?: string | null
          numero: number
          parto_id?: string | null
          updated_at?: string
        }
        Update: {
          animal_id?: string
          created_at?: string
          created_by?: string | null
          fecha_parto?: string
          fecha_secado?: string | null
          finca_id?: string
          id?: string
          notas?: string | null
          numero?: number
          parto_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lactancias_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "animales"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "lactancias_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_pediluvio_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "lactancias_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_podologia_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "lactancias_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_repro_hembras"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "lactancias_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lactancias_parto_fk"
            columns: ["parto_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "partos"
            referencedColumns: ["id", "finca_id"]
          },
        ]
      }
      libro_genealogico: {
        Row: {
          consecutivo_servicio: string | null
          chip: string
          color: string | null
          composicion: string | null
          concepcion: string | null
          created_at: string
          criadero: string | null
          criador_id: string | null
          datos_origen: NonNullable<Json>
          departamento_dane: string | null
          entidad: string
          especie: Database["public"]["Enums"]["especie"]
          estado: string
          fecha_baja: string | null
          fecha_nacimiento: string | null
          fecha_solicitud: string | null
          foto_origen: string | null
          id: string
          libro: string | null
          madre_chip_origen: string | null
          madre_id: string | null
          marcas: string | null
          municipio_dane: string | null
          nombre: string
          notas_importacion: string[]
          origen_registro: string
          numero_registro: string
          observaciones: string | null
          padre_chip_origen: string | null
          padre_id: string | null
          prefijo: string | null
          puntaje_fundador: number | null
          rasgos: string | null
          raza_id: number | null
          sexo: Database["public"]["Enums"]["sexo_animal"]
          titular_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          consecutivo_servicio?: string | null
          chip: string
          color?: string | null
          composicion?: string | null
          concepcion?: string | null
          created_at?: string
          criadero?: string | null
          criador_id?: string | null
          datos_origen?: NonNullable<Json>
          departamento_dane?: string | null
          entidad?: string
          especie: Database["public"]["Enums"]["especie"]
          estado?: string
          fecha_baja?: string | null
          fecha_nacimiento?: string | null
          fecha_solicitud?: string | null
          foto_origen?: string | null
          id?: string
          libro?: string | null
          madre_chip_origen?: string | null
          madre_id?: string | null
          marcas?: string | null
          municipio_dane?: string | null
          nombre: string
          notas_importacion?: string[]
          origen_registro?: string
          numero_registro: string
          observaciones?: string | null
          padre_chip_origen?: string | null
          padre_id?: string | null
          prefijo?: string | null
          puntaje_fundador?: number | null
          rasgos?: string | null
          raza_id?: number | null
          sexo: Database["public"]["Enums"]["sexo_animal"]
          titular_id?: string | null
          updated_at?: string
        }
        Update: {
          consecutivo_servicio?: string | null
          chip?: string
          color?: string | null
          composicion?: string | null
          concepcion?: string | null
          created_at?: string
          criadero?: string | null
          criador_id?: string | null
          datos_origen?: NonNullable<Json>
          departamento_dane?: string | null
          entidad?: string
          especie?: Database["public"]["Enums"]["especie"]
          estado?: string
          fecha_baja?: string | null
          fecha_nacimiento?: string | null
          fecha_solicitud?: string | null
          foto_origen?: string | null
          id?: string
          libro?: string | null
          madre_chip_origen?: string | null
          madre_id?: string | null
          marcas?: string | null
          municipio_dane?: string | null
          nombre?: string
          notas_importacion?: string[]
          origen_registro?: string
          numero_registro?: string
          observaciones?: string | null
          padre_chip_origen?: string | null
          padre_id?: string | null
          prefijo?: string | null
          puntaje_fundador?: number | null
          rasgos?: string | null
          raza_id?: number | null
          sexo?: Database["public"]["Enums"]["sexo_animal"]
          titular_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "libro_genealogico_criador_id_fkey"
            columns: ["criador_id"]
            isOneToOne: false
            referencedRelation: "libro_titulares"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "libro_genealogico_departamento_dane_fkey"
            columns: ["departamento_dane"]
            isOneToOne: false
            referencedRelation: "divipola_departamentos"
            referencedColumns: ["codigo"]
          },
          {
            foreignKeyName: "libro_genealogico_madre_id_fkey"
            columns: ["madre_id"]
            isOneToOne: false
            referencedRelation: "libro_genealogico"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "libro_genealogico_municipio_dane_fkey"
            columns: ["municipio_dane"]
            isOneToOne: false
            referencedRelation: "divipola_municipios"
            referencedColumns: ["codigo"]
          },
          {
            foreignKeyName: "libro_genealogico_padre_id_fkey"
            columns: ["padre_id"]
            isOneToOne: false
            referencedRelation: "libro_genealogico"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "libro_genealogico_raza_id_fkey"
            columns: ["raza_id"]
            isOneToOne: false
            referencedRelation: "razas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "libro_genealogico_titular_id_fkey"
            columns: ["titular_id"]
            isOneToOne: false
            referencedRelation: "libro_titulares"
            referencedColumns: ["id"]
          },
        ]
      }
      libro_titulares: {
        Row: {
          created_at: string
          documento_hash: string
          documento_tipo: string
          documento_ultimos4: string
          entidad: string
          id: string
          persona_juridica: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          documento_hash: string
          documento_tipo: string
          documento_ultimos4: string
          entidad?: string
          id?: string
          persona_juridica?: boolean
        }
        Update: {
          created_at?: string
          documento_hash?: string
          documento_tipo?: string
          documento_ultimos4?: string
          entidad?: string
          id?: string
          persona_juridica?: boolean
        }
        Relationships: []
      }
      lotes: {
        Row: {
          created_at: string
          descripcion: string | null
          finca_id: string
          id: string
          nombre: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          descripcion?: string | null
          finca_id: string
          id?: string
          nombre: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          descripcion?: string | null
          finca_id?: string
          id?: string
          nombre?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lotes_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
        ]
      }
      lotes_ceba: {
        Row: {
          cerrado_en: string | null
          client_request_id: string | null
          created_at: string
          created_by: string | null
          fecha_inicio: string
          finca_id: string
          id: string
          nombre: string
          observaciones: string | null
          peso_meta_kg: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cerrado_en?: string | null
          client_request_id?: string | null
          created_at?: string
          created_by?: string | null
          fecha_inicio?: string
          finca_id: string
          id?: string
          nombre: string
          observaciones?: string | null
          peso_meta_kg?: number | null
          updated_at?: string
        }
        Update: {
          cerrado_en?: string | null
          client_request_id?: string | null
          created_at?: string
          created_by?: string | null
          fecha_inicio?: string
          finca_id?: string
          id?: string
          nombre?: string
          observaciones?: string | null
          peso_meta_kg?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lotes_ceba_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
        ]
      }
      mantenimiento_ordeno: {
        Row: {
          client_request_id: string | null
          created_at: string
          created_by: string | null
          equipo: string | null
          fecha: string
          finca_id: string
          id: string
          observaciones: string | null
          presion_kpa: number | null
          proxima_fecha: string | null
          responsable: string | null
          tipo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          client_request_id?: string | null
          created_at?: string
          created_by?: string | null
          equipo?: string | null
          fecha?: string
          finca_id: string
          id?: string
          observaciones?: string | null
          presion_kpa?: number | null
          proxima_fecha?: string | null
          responsable?: string | null
          tipo: string
          updated_at?: string
        }
        Update: {
          client_request_id?: string | null
          created_at?: string
          created_by?: string | null
          equipo?: string | null
          fecha?: string
          finca_id?: string
          id?: string
          observaciones?: string | null
          presion_kpa?: number | null
          proxima_fecha?: string | null
          responsable?: string | null
          tipo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mantenimiento_ordeno_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
        ]
      }
      movimientos_animales: {
        Row: {
          animal_id: string
          created_at: string
          created_by: string | null
          desde: string
          finca_id: string
          hasta: string | null
          id: string
          motivo: string
          observaciones: string | null
          ubicacion_id: string
        }
        ComputedFields: never
        Insert: {
          animal_id: string
          created_at?: string
          created_by?: string | null
          desde: string
          finca_id: string
          hasta?: string | null
          id?: string
          motivo?: string
          observaciones?: string | null
          ubicacion_id: string
        }
        Update: {
          animal_id?: string
          created_at?: string
          created_by?: string | null
          desde?: string
          finca_id?: string
          hasta?: string | null
          id?: string
          motivo?: string
          observaciones?: string | null
          ubicacion_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "movimientos_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "animales"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "movimientos_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_pediluvio_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "movimientos_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_podologia_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "movimientos_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_repro_hembras"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "movimientos_animales_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "movimientos_ubicacion_fk"
            columns: ["ubicacion_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "ubicaciones"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "movimientos_ubicacion_fk"
            columns: ["ubicacion_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_ubicaciones"
            referencedColumns: ["id", "finca_id"]
          },
        ]
      }
      notificacion_envios: {
        Row: {
          clave: string
          created_at: string
          enviado_en: string | null
          error: string | null
          estado: string
          finca_id: string
          id: string
          intentos: number
          telegram_message_id: number | null
          tipo: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          clave: string
          created_at?: string
          enviado_en?: string | null
          error?: string | null
          estado?: string
          finca_id: string
          id?: string
          intentos?: number
          telegram_message_id?: number | null
          tipo: string
          user_id: string
        }
        Update: {
          clave?: string
          created_at?: string
          enviado_en?: string | null
          error?: string | null
          estado?: string
          finca_id?: string
          id?: string
          intentos?: number
          telegram_message_id?: number | null
          tipo?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notificacion_envios_miembro_fk"
            columns: ["finca_id", "user_id"]
            isOneToOne: false
            referencedRelation: "finca_miembros"
            referencedColumns: ["finca_id", "user_id"]
          },
        ]
      }
      notificacion_preferencias: {
        Row: {
          activo: boolean
          alertas: boolean
          created_at: string
          dias: number[]
          finca_id: string
          max_diarios: number
          nivel_minimo: string
          resumen: boolean
          resumen_hora: string
          semanal: boolean
          silencio_desde: string
          silencio_hasta: string
          updated_at: string
          updated_by: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          alertas?: boolean
          created_at?: string
          dias?: number[]
          finca_id: string
          max_diarios?: number
          nivel_minimo?: string
          resumen?: boolean
          resumen_hora?: string
          semanal?: boolean
          silencio_desde?: string
          silencio_hasta?: string
          updated_at?: string
          updated_by?: string | null
          user_id: string
        }
        Update: {
          activo?: boolean
          alertas?: boolean
          created_at?: string
          dias?: number[]
          finca_id?: string
          max_diarios?: number
          nivel_minimo?: string
          resumen?: boolean
          resumen_hora?: string
          semanal?: boolean
          silencio_desde?: string
          silencio_hasta?: string
          updated_at?: string
          updated_by?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notificacion_pref_miembro_fk"
            columns: ["finca_id", "user_id"]
            isOneToOne: true
            referencedRelation: "finca_miembros"
            referencedColumns: ["finca_id", "user_id"]
          },
        ]
      }
      novedades: {
        Row: {
          anestesia: string | null
          animal_id: string | null
          categoria: string | null
          categoria_producto: string | null
          client_request_id: string | null
          cojera: number | null
          compra_producto_id: string | null
          compra_producto_nombre: string | null
          created_at: string
          created_by: string | null
          enviada_por_nombre: string
          estado: string
          etapa: string | null
          fecha: string
          finca_id: string
          grupo_compra: string | null
          id: string
          lote: string | null
          motivo: string | null
          observaciones: string | null
          producto_id: string | null
          producto_nombre: string | null
          prueba: string | null
          puntaje: number | null
          resultado_prueba: string | null
          revisada_en: string | null
          revisada_por: string | null
          tipo: string
          tipo_evento: string | null
          tipo_muestra: string | null
          updated_at: string
          via: string | null
        }
        ComputedFields: never
        Insert: {
          anestesia?: string | null
          animal_id?: string | null
          categoria?: string | null
          categoria_producto?: string | null
          client_request_id?: string | null
          cojera?: number | null
          compra_producto_id?: string | null
          compra_producto_nombre?: string | null
          created_at?: string
          created_by?: string | null
          enviada_por_nombre: string
          estado?: string
          etapa?: string | null
          fecha: string
          finca_id: string
          grupo_compra?: string | null
          id?: string
          lote?: string | null
          motivo?: string | null
          observaciones?: string | null
          producto_id?: string | null
          producto_nombre?: string | null
          prueba?: string | null
          puntaje?: number | null
          resultado_prueba?: string | null
          revisada_en?: string | null
          revisada_por?: string | null
          tipo: string
          tipo_evento?: string | null
          tipo_muestra?: string | null
          updated_at?: string
          via?: string | null
        }
        Update: {
          anestesia?: string | null
          animal_id?: string | null
          categoria?: string | null
          categoria_producto?: string | null
          client_request_id?: string | null
          cojera?: number | null
          compra_producto_id?: string | null
          compra_producto_nombre?: string | null
          created_at?: string
          created_by?: string | null
          enviada_por_nombre?: string
          estado?: string
          etapa?: string | null
          fecha?: string
          finca_id?: string
          grupo_compra?: string | null
          id?: string
          lote?: string | null
          motivo?: string | null
          observaciones?: string | null
          producto_id?: string | null
          producto_nombre?: string | null
          prueba?: string | null
          puntaje?: number | null
          resultado_prueba?: string | null
          revisada_en?: string | null
          revisada_por?: string | null
          tipo?: string
          tipo_evento?: string | null
          tipo_muestra?: string | null
          updated_at?: string
          via?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "novedades_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "animales"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "novedades_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_pediluvio_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "novedades_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_podologia_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "novedades_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_repro_hembras"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "novedades_compra_producto_fk"
            columns: ["compra_producto_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "finca_productos"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "novedades_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "novedades_producto_fk"
            columns: ["producto_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "productos_veterinarios"
            referencedColumns: ["id", "finca_id"]
          },
        ]
      }
      ordenos: {
        Row: {
          animal_id: string
          client_request_id: string | null
          cmt: string | null
          created_at: string
          created_by: string | null
          descartada: boolean
          fecha: string
          finca_id: string
          grasa_pct: number | null
          id: string
          importacion_id: string | null
          jornada: string
          lactancia_id: string | null
          litros: number
          motivo_descarte: string | null
          observaciones: string | null
          proteina_pct: number | null
          rcs_miles_ml: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          animal_id: string
          client_request_id?: string | null
          cmt?: string | null
          created_at?: string
          created_by?: string | null
          descartada?: boolean
          fecha?: string
          finca_id: string
          grasa_pct?: number | null
          id?: string
          importacion_id?: string | null
          jornada: string
          lactancia_id?: string | null
          litros: number
          motivo_descarte?: string | null
          observaciones?: string | null
          proteina_pct?: number | null
          rcs_miles_ml?: number | null
          updated_at?: string
        }
        Update: {
          animal_id?: string
          client_request_id?: string | null
          cmt?: string | null
          created_at?: string
          created_by?: string | null
          descartada?: boolean
          fecha?: string
          finca_id?: string
          grasa_pct?: number | null
          id?: string
          importacion_id?: string | null
          jornada?: string
          lactancia_id?: string | null
          litros?: number
          motivo_descarte?: string | null
          observaciones?: string | null
          proteina_pct?: number | null
          rcs_miles_ml?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ordenos_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "animales"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "ordenos_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_pediluvio_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "ordenos_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_podologia_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "ordenos_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_repro_hembras"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "ordenos_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ordenos_importacion_fk"
            columns: ["importacion_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "importaciones"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "ordenos_lactancia_fk"
            columns: ["lactancia_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "lactancias"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "ordenos_lactancia_fk"
            columns: ["lactancia_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_lactancias_resumen"
            referencedColumns: ["lactancia_id", "finca_id"]
          },
        ]
      }
      pagos: {
        Row: {
          activada_antes: string | null
          anulado_en: string | null
          anulado_por_email: string | null
          confirmado_por: string | null
          confirmado_por_email: string
          created_at: string
          finca_id: string | null
          finca_nombre: string
          id: string
          monto_cop: number | null
          monto_usd: number | null
          motivo_anulacion: string | null
          periodo: string
          plan: string
          plan_antes: string
          propietario_email: string
          referencia: string | null
          vence_antes: string | null
          vence_despues: string
        }
        ComputedFields: never
        Insert: {
          activada_antes?: string | null
          anulado_en?: string | null
          anulado_por_email?: string | null
          confirmado_por?: string | null
          confirmado_por_email?: string
          created_at?: string
          finca_id?: string | null
          finca_nombre: string
          id?: string
          monto_cop?: number | null
          monto_usd?: number | null
          motivo_anulacion?: string | null
          periodo: string
          plan: string
          plan_antes: string
          propietario_email?: string
          referencia?: string | null
          vence_antes?: string | null
          vence_despues: string
        }
        Update: {
          activada_antes?: string | null
          anulado_en?: string | null
          anulado_por_email?: string | null
          confirmado_por?: string | null
          confirmado_por_email?: string
          created_at?: string
          finca_id?: string | null
          finca_nombre?: string
          id?: string
          monto_cop?: number | null
          monto_usd?: number | null
          motivo_anulacion?: string | null
          periodo?: string
          plan?: string
          plan_antes?: string
          propietario_email?: string
          referencia?: string | null
          vence_antes?: string | null
          vence_despues?: string
        }
        Relationships: [
          {
            foreignKeyName: "pagos_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
        ]
      }
      pagos_personal: {
        Row: {
          cantidad: number
          client_request_id: string | null
          costo_total: number | null
          created_at: string
          created_by: string | null
          factor: number
          fecha: string
          finca_id: string
          id: string
          observaciones: string | null
          pagado_en: string | null
          periodo_desde: string | null
          periodo_hasta: string | null
          personal_id: string
          soporte_pila: string | null
          updated_at: string
          valor_base: number
          valor_pago: number | null
        }
        ComputedFields: never
        Insert: {
          cantidad: number
          client_request_id?: string | null
          costo_total?: never
          created_at?: string
          created_by?: string | null
          factor?: number
          fecha: string
          finca_id: string
          id?: string
          observaciones?: string | null
          pagado_en?: string | null
          periodo_desde?: string | null
          periodo_hasta?: string | null
          personal_id: string
          soporte_pila?: string | null
          updated_at?: string
          valor_base: number
          valor_pago?: never
        }
        Update: {
          cantidad?: number
          client_request_id?: string | null
          costo_total?: never
          created_at?: string
          created_by?: string | null
          factor?: number
          fecha?: string
          finca_id?: string
          id?: string
          observaciones?: string | null
          pagado_en?: string | null
          periodo_desde?: string | null
          periodo_hasta?: string | null
          personal_id?: string
          soporte_pila?: string | null
          updated_at?: string
          valor_base?: number
          valor_pago?: never
        }
        Relationships: [
          {
            foreignKeyName: "pagos_personal_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pagos_personal_persona_fk"
            columns: ["personal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "personal"
            referencedColumns: ["id", "finca_id"]
          },
        ]
      }
      parametros_especie: {
        Row: {
          ciclo_estral_dias: number
          especie: Database["public"]["Enums"]["especie"]
          gestacion_dias: number
          gestacion_max: number
          gestacion_min: number
          grasa_max_pct: number | null
          grasa_min_pct: number | null
          peso_faena_max_kg: number | null
          peso_faena_min_kg: number | null
          proteina_max_pct: number | null
          proteina_min_pct: number | null
        }
        ComputedFields: never
        Insert: {
          ciclo_estral_dias: number
          especie: Database["public"]["Enums"]["especie"]
          gestacion_dias: number
          gestacion_max: number
          gestacion_min: number
          grasa_max_pct?: number | null
          grasa_min_pct?: number | null
          peso_faena_max_kg?: number | null
          peso_faena_min_kg?: number | null
          proteina_max_pct?: number | null
          proteina_min_pct?: number | null
        }
        Update: {
          ciclo_estral_dias?: number
          especie?: Database["public"]["Enums"]["especie"]
          gestacion_dias?: number
          gestacion_max?: number
          gestacion_min?: number
          grasa_max_pct?: number | null
          grasa_min_pct?: number | null
          peso_faena_max_kg?: number | null
          peso_faena_min_kg?: number | null
          proteina_max_pct?: number | null
          proteina_min_pct?: number | null
        }
        Relationships: []
      }
      participaciones_feria: {
        Row: {
          animal_id: string
          categoria: string
          client_request_id: string | null
          created_at: string
          created_by: string | null
          feria_id: string
          finca_id: string
          foto_path: string | null
          id: string
          observaciones: string | null
          premio_descripcion: string | null
          premio_en_dinero: number | null
          puesto: number | null
          puntaje: number | null
          resultado: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          animal_id: string
          categoria: string
          client_request_id?: string | null
          created_at?: string
          created_by?: string | null
          feria_id: string
          finca_id: string
          foto_path?: string | null
          id?: string
          observaciones?: string | null
          premio_descripcion?: string | null
          premio_en_dinero?: number | null
          puesto?: number | null
          puntaje?: number | null
          resultado?: string
          updated_at?: string
        }
        Update: {
          animal_id?: string
          categoria?: string
          client_request_id?: string | null
          created_at?: string
          created_by?: string | null
          feria_id?: string
          finca_id?: string
          foto_path?: string | null
          id?: string
          observaciones?: string | null
          premio_descripcion?: string | null
          premio_en_dinero?: number | null
          puesto?: number | null
          puntaje?: number | null
          resultado?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "participaciones_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "animales"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "participaciones_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_pediluvio_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "participaciones_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_podologia_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "participaciones_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_repro_hembras"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "participaciones_feria_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "participaciones_feria_fk"
            columns: ["feria_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "ferias"
            referencedColumns: ["id", "finca_id"]
          },
        ]
      }
      partos: {
        Row: {
          asistido_por: string | null
          causa_aborto: string | null
          client_request_id: string | null
          complicaciones: string | null
          created_at: string
          created_by: string | null
          fecha: string
          finca_id: string
          id: string
          madre_id: string
          numero_crias: number
          observaciones: string | null
          protocolo_posoperatorio: string | null
          servicio_id: string | null
          tipo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          asistido_por?: string | null
          causa_aborto?: string | null
          client_request_id?: string | null
          complicaciones?: string | null
          created_at?: string
          created_by?: string | null
          fecha?: string
          finca_id: string
          id?: string
          madre_id: string
          numero_crias?: number
          observaciones?: string | null
          protocolo_posoperatorio?: string | null
          servicio_id?: string | null
          tipo?: string
          updated_at?: string
        }
        Update: {
          asistido_por?: string | null
          causa_aborto?: string | null
          client_request_id?: string | null
          complicaciones?: string | null
          created_at?: string
          created_by?: string | null
          fecha?: string
          finca_id?: string
          id?: string
          madre_id?: string
          numero_crias?: number
          observaciones?: string | null
          protocolo_posoperatorio?: string | null
          servicio_id?: string | null
          tipo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "partos_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partos_madre_fk"
            columns: ["madre_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "animales"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "partos_madre_fk"
            columns: ["madre_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_pediluvio_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "partos_madre_fk"
            columns: ["madre_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_podologia_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "partos_madre_fk"
            columns: ["madre_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_repro_hembras"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "partos_servicio_fk"
            columns: ["servicio_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "servicios"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "partos_servicio_fk"
            columns: ["servicio_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_servicios"
            referencedColumns: ["id", "finca_id"]
          },
        ]
      }
      perfiles: {
        Row: {
          codigo_referido: string | null
          created_at: string
          departamento: string | null
          direccion: string | null
          exenta_vigencia: boolean
          finca_activa_id: string | null
          id: string
          libro_resuelto_en: string | null
          municipio: string | null
          nombre: string | null
          profesion: string | null
          referido_por: string | null
          telefono: string | null
          updated_at: string
          url: string | null
        }
        ComputedFields: never
        Insert: {
          codigo_referido?: string | null
          created_at?: string
          departamento?: string | null
          direccion?: string | null
          exenta_vigencia?: boolean
          finca_activa_id?: string | null
          id: string
          libro_resuelto_en?: string | null
          municipio?: string | null
          nombre?: string | null
          profesion?: string | null
          referido_por?: string | null
          telefono?: string | null
          updated_at?: string
          url?: string | null
        }
        Update: {
          codigo_referido?: string | null
          created_at?: string
          departamento?: string | null
          direccion?: string | null
          exenta_vigencia?: boolean
          finca_activa_id?: string | null
          id?: string
          libro_resuelto_en?: string | null
          municipio?: string | null
          nombre?: string | null
          profesion?: string | null
          referido_por?: string | null
          telefono?: string | null
          updated_at?: string
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "perfiles_finca_activa_fk"
            columns: ["finca_activa_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
        ]
      }
      personal: {
        Row: {
          acreditaciones: string | null
          activo: boolean
          cargo: string | null
          correo: string | null
          created_at: string
          curso_manipulacion: boolean | null
          curso_manipulacion_vence: string | null
          es_veterinario: boolean
          especialidades: string[]
          experiencia_anios: number | null
          fecha_ingreso: string | null
          fecha_retiro: string | null
          finca_id: string
          forma_pago: string
          formacion: string | null
          id: string
          labor_principal: string | null
          nombre: string
          observaciones: string | null
          rol: Database["public"]["Enums"]["rol_finca"] | null
          tarjeta_profesional: string | null
          telefono: string | null
          tipo_contador: string | null
          tipo_ordeno: string | null
          turno_ordeno: string | null
          updated_at: string
          valor_base: number
          vinculacion: string
        }
        ComputedFields: never
        Insert: {
          acreditaciones?: string | null
          activo?: boolean
          cargo?: string | null
          correo?: string | null
          created_at?: string
          curso_manipulacion?: boolean | null
          curso_manipulacion_vence?: string | null
          es_veterinario?: boolean
          especialidades?: string[]
          experiencia_anios?: number | null
          fecha_ingreso?: string | null
          fecha_retiro?: string | null
          finca_id: string
          forma_pago: string
          formacion?: string | null
          id?: string
          labor_principal?: string | null
          nombre: string
          observaciones?: string | null
          rol?: Database["public"]["Enums"]["rol_finca"] | null
          tarjeta_profesional?: string | null
          telefono?: string | null
          tipo_contador?: string | null
          tipo_ordeno?: string | null
          turno_ordeno?: string | null
          updated_at?: string
          valor_base: number
          vinculacion: string
        }
        Update: {
          acreditaciones?: string | null
          activo?: boolean
          cargo?: string | null
          correo?: string | null
          created_at?: string
          curso_manipulacion?: boolean | null
          curso_manipulacion_vence?: string | null
          es_veterinario?: boolean
          especialidades?: string[]
          experiencia_anios?: number | null
          fecha_ingreso?: string | null
          fecha_retiro?: string | null
          finca_id?: string
          forma_pago?: string
          formacion?: string | null
          id?: string
          labor_principal?: string | null
          nombre?: string
          observaciones?: string | null
          rol?: Database["public"]["Enums"]["rol_finca"] | null
          tarjeta_profesional?: string | null
          telefono?: string | null
          tipo_contador?: string | null
          tipo_ordeno?: string | null
          turno_ordeno?: string | null
          updated_at?: string
          valor_base?: number
          vinculacion?: string
        }
        Relationships: [
          {
            foreignKeyName: "personal_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
        ]
      }
      pesajes: {
        Row: {
          animal_id: string
          client_request_id: string | null
          condicion_corporal: number | null
          created_at: string
          created_by: string | null
          fecha: string
          finca_id: string
          id: string
          importacion_id: string | null
          observaciones: string | null
          peso_kg: number
          tipo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          animal_id: string
          client_request_id?: string | null
          condicion_corporal?: number | null
          created_at?: string
          created_by?: string | null
          fecha?: string
          finca_id: string
          id?: string
          importacion_id?: string | null
          observaciones?: string | null
          peso_kg: number
          tipo?: string
          updated_at?: string
        }
        Update: {
          animal_id?: string
          client_request_id?: string | null
          condicion_corporal?: number | null
          created_at?: string
          created_by?: string | null
          fecha?: string
          finca_id?: string
          id?: string
          importacion_id?: string | null
          observaciones?: string | null
          peso_kg?: number
          tipo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pesajes_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "animales"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "pesajes_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_pediluvio_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "pesajes_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_podologia_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "pesajes_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_repro_hembras"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "pesajes_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pesajes_importacion_fk"
            columns: ["importacion_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "importaciones"
            referencedColumns: ["id", "finca_id"]
          },
        ]
      }
      plataforma_admins: {
        Row: {
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          user_id?: string
        }
        Relationships: []
      }
      prefijos: {
        Row: {
          asociacion_id: string | null
          created_at: string
          criadero: string | null
          datos_origen: NonNullable<Json>
          departamento_dane: string | null
          direccion: string | null
          entidad: string
          estado: number | null
          fecha_asignacion: string | null
          fecha_solicitud: string | null
          id: string
          id_origen: number
          municipio_dane: string | null
          nid_asociacion: string | null
          nid_propietario: string | null
          observaciones: string | null
          prefijo: string | null
          prefijo_solicitado1: string | null
          prefijo_solicitado2: string | null
          prefijo_solicitado3: string | null
          tercero_asociacion_id: string | null
          tercero_socio_id: string | null
          tid_asociacion: string | null
          tid_socio: string | null
        }
        ComputedFields: never
        Insert: {
          asociacion_id?: string | null
          created_at?: string
          criadero?: string | null
          datos_origen?: NonNullable<Json>
          departamento_dane?: string | null
          direccion?: string | null
          entidad?: string
          estado?: number | null
          fecha_asignacion?: string | null
          fecha_solicitud?: string | null
          id?: string
          id_origen: number
          municipio_dane?: string | null
          nid_asociacion?: string | null
          nid_propietario?: string | null
          observaciones?: string | null
          prefijo?: string | null
          prefijo_solicitado1?: string | null
          prefijo_solicitado2?: string | null
          prefijo_solicitado3?: string | null
          tercero_asociacion_id?: string | null
          tercero_socio_id?: string | null
          tid_asociacion?: string | null
          tid_socio?: string | null
        }
        Update: {
          asociacion_id?: string | null
          created_at?: string
          criadero?: string | null
          datos_origen?: NonNullable<Json>
          departamento_dane?: string | null
          direccion?: string | null
          entidad?: string
          estado?: number | null
          fecha_asignacion?: string | null
          fecha_solicitud?: string | null
          id?: string
          id_origen?: number
          municipio_dane?: string | null
          nid_asociacion?: string | null
          nid_propietario?: string | null
          observaciones?: string | null
          prefijo?: string | null
          prefijo_solicitado1?: string | null
          prefijo_solicitado2?: string | null
          prefijo_solicitado3?: string | null
          tercero_asociacion_id?: string | null
          tercero_socio_id?: string | null
          tid_asociacion?: string | null
          tid_socio?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "prefijos_asociacion_id_fkey"
            columns: ["asociacion_id"]
            isOneToOne: false
            referencedRelation: "asociaciones"
            referencedColumns: ["nid"]
          },
          {
            foreignKeyName: "prefijos_departamento_dane_fkey"
            columns: ["departamento_dane"]
            isOneToOne: false
            referencedRelation: "divipola_departamentos"
            referencedColumns: ["codigo"]
          },
          {
            foreignKeyName: "prefijos_tercero_asociacion_id_fkey"
            columns: ["tercero_asociacion_id"]
            isOneToOne: false
            referencedRelation: "terceros"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prefijos_tercero_socio_id_fkey"
            columns: ["tercero_socio_id"]
            isOneToOne: false
            referencedRelation: "terceros"
            referencedColumns: ["id"]
          },
        ]
      }
      productos_veterinarios: {
        Row: {
          activo: boolean
          contenido_presentacion: number | null
          created_at: string
          finca_id: string
          id: string
          importacion_id: string | null
          nombre: string
          presentacion: string | null
          registro_ica: string | null
          retiro_carne_dias: number
          retiro_leche_dias: number
          stock_minimo: number | null
          tipo: string
          unidad_dosis: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          contenido_presentacion?: number | null
          created_at?: string
          finca_id: string
          id?: string
          importacion_id?: string | null
          nombre: string
          presentacion?: string | null
          registro_ica?: string | null
          retiro_carne_dias?: number
          retiro_leche_dias?: number
          stock_minimo?: number | null
          tipo?: string
          unidad_dosis?: string | null
          updated_at?: string
        }
        Update: {
          activo?: boolean
          contenido_presentacion?: number | null
          created_at?: string
          finca_id?: string
          id?: string
          importacion_id?: string | null
          nombre?: string
          presentacion?: string | null
          registro_ica?: string | null
          retiro_carne_dias?: number
          retiro_leche_dias?: number
          stock_minimo?: number | null
          tipo?: string
          unidad_dosis?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "productos_veterinarios_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "productos_veterinarios_importacion_fk"
            columns: ["importacion_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "importaciones"
            referencedColumns: ["id", "finca_id"]
          },
        ]
      }
      programa_sanitario_animales: {
        Row: {
          animal_id: string
          evento_id: string | null
          finca_id: string
          programa_id: string
        }
        ComputedFields: never
        Insert: {
          animal_id: string
          evento_id?: string | null
          finca_id: string
          programa_id: string
        }
        Update: {
          animal_id?: string
          evento_id?: string | null
          finca_id?: string
          programa_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "programa_sanitario_animales_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "psa_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "animales"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "psa_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_pediluvio_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "psa_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_podologia_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "psa_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_repro_hembras"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "psa_evento_fk"
            columns: ["evento_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "eventos_sanitarios"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "psa_evento_fk"
            columns: ["evento_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_eventos_animal"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "psa_evento_fk"
            columns: ["evento_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_eventos_sanitarios"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "psa_programa_fk"
            columns: ["programa_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "programas_sanitarios"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "psa_programa_fk"
            columns: ["programa_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_programas_sanitarios"
            referencedColumns: ["id", "finca_id"]
          },
        ]
      }
      programas_sanitarios: {
        Row: {
          cancelado_en: string | null
          client_request_id: string | null
          created_at: string
          created_by: string | null
          dosis: number | null
          fecha_programada: string
          finca_id: string
          id: string
          observaciones: string | null
          producto_id: string | null
          producto_nombre: string | null
          retiro_carne_dias: number
          retiro_leche_dias: number
          tipo: string
          unidad_dosis: string | null
          updated_at: string
          via: string | null
        }
        ComputedFields: never
        Insert: {
          cancelado_en?: string | null
          client_request_id?: string | null
          created_at?: string
          created_by?: string | null
          dosis?: number | null
          fecha_programada: string
          finca_id: string
          id?: string
          observaciones?: string | null
          producto_id?: string | null
          producto_nombre?: string | null
          retiro_carne_dias?: number
          retiro_leche_dias?: number
          tipo: string
          unidad_dosis?: string | null
          updated_at?: string
          via?: string | null
        }
        Update: {
          cancelado_en?: string | null
          client_request_id?: string | null
          created_at?: string
          created_by?: string | null
          dosis?: number | null
          fecha_programada?: string
          finca_id?: string
          id?: string
          observaciones?: string | null
          producto_id?: string | null
          producto_nombre?: string | null
          retiro_carne_dias?: number
          retiro_leche_dias?: number
          tipo?: string
          unidad_dosis?: string | null
          updated_at?: string
          via?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "programas_sanitarios_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "programas_sanitarios_producto_fk"
            columns: ["producto_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "productos_veterinarios"
            referencedColumns: ["id", "finca_id"]
          },
        ]
      }
      proyecciones: {
        Row: {
          ajustes: NonNullable<Json>
          created_at: string
          created_by: string | null
          finca_id: string
          horizonte_meses: number
          id: string
          nombre: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ajustes?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          finca_id: string
          horizonte_meses?: number
          id?: string
          nombre: string
          updated_at?: string
        }
        Update: {
          ajustes?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          finca_id?: string
          horizonte_meses?: number
          id?: string
          nombre?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "proyecciones_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
        ]
      }
      pruebas_sanitarias: {
        Row: {
          animal_id: string
          client_request_id: string | null
          created_at: string
          created_by: string | null
          fecha: string
          finca_id: string
          id: string
          laboratorio: string | null
          observaciones: string | null
          prueba: string
          resultado: string
          soporte_path: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          animal_id: string
          client_request_id?: string | null
          created_at?: string
          created_by?: string | null
          fecha?: string
          finca_id: string
          id?: string
          laboratorio?: string | null
          observaciones?: string | null
          prueba: string
          resultado?: string
          soporte_path?: string | null
          updated_at?: string
        }
        Update: {
          animal_id?: string
          client_request_id?: string | null
          created_at?: string
          created_by?: string | null
          fecha?: string
          finca_id?: string
          id?: string
          laboratorio?: string | null
          observaciones?: string | null
          prueba?: string
          resultado?: string
          soporte_path?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pruebas_sanitarias_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "animales"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "pruebas_sanitarias_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_pediluvio_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "pruebas_sanitarias_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_podologia_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "pruebas_sanitarias_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_repro_hembras"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "pruebas_sanitarias_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
        ]
      }
      razas: {
        Row: {
          aptitud: Database["public"]["Enums"]["vocacion_animal"] | null
          cobertura: string | null
          especie: Database["public"]["Enums"]["especie"]
          id: number
          nombre: string
        }
        ComputedFields: never
        Insert: {
          aptitud?: Database["public"]["Enums"]["vocacion_animal"] | null
          cobertura?: string | null
          especie: Database["public"]["Enums"]["especie"]
          id?: never
          nombre: string
        }
        Update: {
          aptitud?: Database["public"]["Enums"]["vocacion_animal"] | null
          cobertura?: string | null
          especie?: Database["public"]["Enums"]["especie"]
          id?: never
          nombre?: string
        }
        Relationships: []
      }
      razas_alias: {
        Row: {
          alias: string
          especie: Database["public"]["Enums"]["especie"]
          raza_id: number
        }
        ComputedFields: never
        Insert: {
          alias: string
          especie: Database["public"]["Enums"]["especie"]
          raza_id: number
        }
        Update: {
          alias?: string
          especie?: Database["public"]["Enums"]["especie"]
          raza_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "razas_alias_raza_id_fkey"
            columns: ["raza_id"]
            isOneToOne: false
            referencedRelation: "razas"
            referencedColumns: ["id"]
          },
        ]
      }
      reglas_ceba: {
        Row: {
          created_at: string
          created_by: string | null
          dias_entre_pesajes: number
          especie: Database["public"]["Enums"]["especie"]
          finca_id: string
          hembra_dias_entre_pesajes: number
          hembra_meses_proxima: number
          hembra_meses_toca: number
          hembra_partos_proxima: number
          hembra_partos_toca: number
          macho_meses_proxima: number
          macho_meses_toca: number
          reproductor_meses_viejo: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          dias_entre_pesajes?: number
          especie: Database["public"]["Enums"]["especie"]
          finca_id: string
          hembra_dias_entre_pesajes?: number
          hembra_meses_proxima?: number
          hembra_meses_toca?: number
          hembra_partos_proxima?: number
          hembra_partos_toca?: number
          macho_meses_proxima?: number
          macho_meses_toca?: number
          reproductor_meses_viejo?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          dias_entre_pesajes?: number
          especie?: Database["public"]["Enums"]["especie"]
          finca_id?: string
          hembra_dias_entre_pesajes?: number
          hembra_meses_proxima?: number
          hembra_meses_toca?: number
          hembra_partos_proxima?: number
          hembra_partos_toca?: number
          macho_meses_proxima?: number
          macho_meses_toca?: number
          reproductor_meses_viejo?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "reglas_ceba_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
        ]
      }
      sementales_externos: {
        Row: {
          chip: string
          condiciones: string | null
          created_at: string
          created_by: string | null
          especie: Database["public"]["Enums"]["especie"]
          fecha_nacimiento: string | null
          finca_id: string
          hato_origen: string
          id: string
          nombre: string
          prestamo_desde: string
          prestamo_hasta: string
          propietario: string | null
          raza: string | null
          raza_id: number
          sanidad: string | null
          telefono: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          chip: string
          condiciones?: string | null
          created_at?: string
          created_by?: string | null
          especie: Database["public"]["Enums"]["especie"]
          fecha_nacimiento?: string | null
          finca_id: string
          hato_origen: string
          id?: string
          nombre: string
          prestamo_desde: string
          prestamo_hasta: string
          propietario?: string | null
          raza?: string | null
          raza_id: number
          sanidad?: string | null
          telefono?: string | null
          updated_at?: string
        }
        Update: {
          chip?: string
          condiciones?: string | null
          created_at?: string
          created_by?: string | null
          especie?: Database["public"]["Enums"]["especie"]
          fecha_nacimiento?: string | null
          finca_id?: string
          hato_origen?: string
          id?: string
          nombre?: string
          prestamo_desde?: string
          prestamo_hasta?: string
          propietario?: string | null
          raza?: string | null
          raza_id?: number
          sanidad?: string | null
          telefono?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sementales_externos_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sementales_externos_raza_fk"
            columns: ["raza_id", "especie"]
            isOneToOne: false
            referencedRelation: "razas"
            referencedColumns: ["id", "especie"]
          },
        ]
      }
      servicios: {
        Row: {
          client_request_id: string | null
          created_at: string
          created_by: string | null
          embrion_codigo: string | null
          fecha: string
          finca_id: string
          hembra_id: string
          id: string
          macho_externo: string | null
          macho_id: string | null
          madre_genetica_externa: string | null
          madre_genetica_id: string | null
          observaciones: string | null
          responsable: string | null
          semen_lote: string | null
          tecnica_inseminacion: string | null
          tipo: string
          tipo_transferencia: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          client_request_id?: string | null
          created_at?: string
          created_by?: string | null
          embrion_codigo?: string | null
          fecha?: string
          finca_id: string
          hembra_id: string
          id?: string
          macho_externo?: string | null
          macho_id?: string | null
          madre_genetica_externa?: string | null
          madre_genetica_id?: string | null
          observaciones?: string | null
          responsable?: string | null
          semen_lote?: string | null
          tecnica_inseminacion?: string | null
          tipo: string
          tipo_transferencia?: string | null
          updated_at?: string
        }
        Update: {
          client_request_id?: string | null
          created_at?: string
          created_by?: string | null
          embrion_codigo?: string | null
          fecha?: string
          finca_id?: string
          hembra_id?: string
          id?: string
          macho_externo?: string | null
          macho_id?: string | null
          madre_genetica_externa?: string | null
          madre_genetica_id?: string | null
          observaciones?: string | null
          responsable?: string | null
          semen_lote?: string | null
          tecnica_inseminacion?: string | null
          tipo?: string
          tipo_transferencia?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "servicios_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "servicios_hembra_fk"
            columns: ["hembra_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "animales"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "servicios_hembra_fk"
            columns: ["hembra_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_pediluvio_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "servicios_hembra_fk"
            columns: ["hembra_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_podologia_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "servicios_hembra_fk"
            columns: ["hembra_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_repro_hembras"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "servicios_macho_fk"
            columns: ["macho_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "animales"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "servicios_macho_fk"
            columns: ["macho_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_pediluvio_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "servicios_macho_fk"
            columns: ["macho_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_podologia_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "servicios_macho_fk"
            columns: ["macho_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_repro_hembras"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "servicios_madre_genetica_fk"
            columns: ["madre_genetica_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "animales"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "servicios_madre_genetica_fk"
            columns: ["madre_genetica_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_pediluvio_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "servicios_madre_genetica_fk"
            columns: ["madre_genetica_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_podologia_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "servicios_madre_genetica_fk"
            columns: ["madre_genetica_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_repro_hembras"
            referencedColumns: ["animal_id", "finca_id"]
          },
        ]
      }
      solicitudes_afiliacion_soporte: {
        Row: {
          created_at: string
          estado: string
          id: string
          motivo_rechazo: string | null
          revisado_en: string | null
          revisado_por: string | null
          ruta: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          estado?: string
          id?: string
          motivo_rechazo?: string | null
          revisado_en?: string | null
          revisado_por?: string | null
          ruta: string
          user_id: string
        }
        Update: {
          created_at?: string
          estado?: string
          id?: string
          motivo_rechazo?: string | null
          revisado_en?: string | null
          revisado_por?: string | null
          ruta?: string
          user_id?: string
        }
        Relationships: []
      }
      solicitudes_plan: {
        Row: {
          atendida_en: string | null
          created_at: string
          estado: string
          finca_id: string
          id: string
          periodo: string
          plan_actual: string
          plan_nuevo: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          atendida_en?: string | null
          created_at?: string
          estado?: string
          finca_id: string
          id?: string
          periodo?: string
          plan_actual: string
          plan_nuevo: string
          user_id: string
        }
        Update: {
          atendida_en?: string | null
          created_at?: string
          estado?: string
          finca_id?: string
          id?: string
          periodo?: string
          plan_actual?: string
          plan_nuevo?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "solicitudes_plan_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
        ]
      }
      solicitudes_reclamo: {
        Row: {
          animales_disponibles: number
          animales_importados: number | null
          created_at: string
          estado: string
          finca_id: string
          id: string
          mensaje: string | null
          motivo_rechazo: string | null
          resuelta_en: string | null
          resuelta_por: string | null
          solicitante_id: string
          titular_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          animales_disponibles?: number
          animales_importados?: number | null
          created_at?: string
          estado?: string
          finca_id: string
          id?: string
          mensaje?: string | null
          motivo_rechazo?: string | null
          resuelta_en?: string | null
          resuelta_por?: string | null
          solicitante_id?: string
          titular_id: string
          updated_at?: string
        }
        Update: {
          animales_disponibles?: number
          animales_importados?: number | null
          created_at?: string
          estado?: string
          finca_id?: string
          id?: string
          mensaje?: string | null
          motivo_rechazo?: string | null
          resuelta_en?: string | null
          resuelta_por?: string | null
          solicitante_id?: string
          titular_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "solicitudes_reclamo_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "solicitudes_reclamo_titular_id_fkey"
            columns: ["titular_id"]
            isOneToOne: false
            referencedRelation: "libro_titulares"
            referencedColumns: ["id"]
          },
        ]
      }
      solicitudes_registro_federacion: {
        Row: {
          consecutivo_crg_id: number | null
          consecutivo_crg_numero: string | null
          consecutivo_nacimiento_id: number | null
          consecutivo_nacimiento_numero: string | null
          consecutivo_servicio_id: number | null
          consecutivo_servicio_numero: string | null
          formulario_servicio: string | null
          parto_id: string | null
          animal_id: string
          aprobado_en: string | null
          chip: string | null
          created_at: string
          estado: string
          federacion: string
          finalidad: string
          finca_id: string
          id: string
          numero_registro: string | null
          solicitado_en: string
          solicitado_por: string
          updated_at: string
          version_politica: string | null
        }
        ComputedFields: never
        Insert: {
          consecutivo_crg_id?: number | null
          consecutivo_crg_numero?: string | null
          consecutivo_nacimiento_id?: number | null
          consecutivo_nacimiento_numero?: string | null
          consecutivo_servicio_id?: number | null
          consecutivo_servicio_numero?: string | null
          formulario_servicio?: string | null
          parto_id?: string | null
          animal_id: string
          aprobado_en?: string | null
          chip?: string | null
          created_at?: string
          estado?: string
          federacion?: string
          finalidad?: string
          finca_id: string
          id?: string
          numero_registro?: string | null
          solicitado_en?: string
          solicitado_por?: string
          updated_at?: string
          version_politica?: string | null
        }
        Update: {
          consecutivo_crg_id?: number | null
          consecutivo_crg_numero?: string | null
          consecutivo_nacimiento_id?: number | null
          consecutivo_nacimiento_numero?: string | null
          consecutivo_servicio_id?: number | null
          consecutivo_servicio_numero?: string | null
          formulario_servicio?: string | null
          parto_id?: string | null
          animal_id?: string
          aprobado_en?: string | null
          chip?: string | null
          created_at?: string
          estado?: string
          federacion?: string
          finalidad?: string
          finca_id?: string
          id?: string
          numero_registro?: string | null
          solicitado_en?: string
          solicitado_por?: string
          updated_at?: string
          version_politica?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "solicitudes_registro_federacion_animal_finca_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "animales"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "solicitudes_registro_federacion_animal_finca_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_pediluvio_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "solicitudes_registro_federacion_animal_finca_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_podologia_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "solicitudes_registro_federacion_animal_finca_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_repro_hembras"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "solicitudes_registro_federacion_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
        ]
      }
      tarifas_afiliacion: {
        Row: {
          afiliacion: number
          categoria: string
          created_at: string
          id: number
          orden: number
          sostenimiento_trimestral: number | null
          tipo: string | null
        }
        ComputedFields: never
        Insert: {
          afiliacion: number
          categoria: string
          created_at?: string
          id?: never
          orden: number
          sostenimiento_trimestral?: number | null
          tipo?: string | null
        }
        Update: {
          afiliacion?: number
          categoria?: string
          created_at?: string
          id?: never
          orden?: number
          sostenimiento_trimestral?: number | null
          tipo?: string | null
        }
        Relationships: []
      }
      telegram_vinculos: {
        Row: {
          chat_id: number | null
          codigo_expira: string | null
          codigo_hash: string | null
          created_at: string
          estado: string
          finca_id: string
          id: string
          updated_at: string
          user_id: string
          vinculado_en: string | null
        }
        ComputedFields: never
        Insert: {
          chat_id?: number | null
          codigo_expira?: string | null
          codigo_hash?: string | null
          created_at?: string
          estado?: string
          finca_id: string
          id?: string
          updated_at?: string
          user_id: string
          vinculado_en?: string | null
        }
        Update: {
          chat_id?: number | null
          codigo_expira?: string | null
          codigo_hash?: string | null
          created_at?: string
          estado?: string
          finca_id?: string
          id?: string
          updated_at?: string
          user_id?: string
          vinculado_en?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "telegram_vinculos_miembro_fk"
            columns: ["finca_id", "user_id"]
            isOneToOne: true
            referencedRelation: "finca_miembros"
            referencedColumns: ["finca_id", "user_id"]
          },
        ]
      }
      terceros: {
        Row: {
          cuenta_user_id: string | null
          fecha_nacimiento: string | null
          lugar_nacimiento: string | null
          consecutivo_origen: number | null
          correo: string | null
          created_at: string
          datos_origen: NonNullable<Json>
          departamento_dane: string | null
          direccion: string | null
          documento_sospechoso: boolean
          documento_tipo: string
          entidad: string
          estado_tercero: number | null
          fecha_ingreso: string | null
          fecha_retiro: string | null
          id: string
          municipio_dane: string | null
          nid_asociacion: string
          nid_hash: string | null
          nid_propietario: string
          nombre: string | null
          observaciones: string | null
          persona_juridica: boolean
          profesion: string | null
          tabla_origen: number | null
          telefonos: string | null
          tid_origen: string
          tipo_socio: string | null
          tipo_tercero: string | null
          titular_id: string | null
          url: string | null
        }
        ComputedFields: never
        Insert: {
          cuenta_user_id?: string | null
          fecha_nacimiento?: string | null
          lugar_nacimiento?: string | null
          consecutivo_origen?: number | null
          correo?: string | null
          created_at?: string
          datos_origen?: NonNullable<Json>
          departamento_dane?: string | null
          direccion?: string | null
          documento_sospechoso?: boolean
          documento_tipo: string
          entidad?: string
          estado_tercero?: number | null
          fecha_ingreso?: string | null
          fecha_retiro?: string | null
          id?: string
          municipio_dane?: string | null
          nid_asociacion?: string
          nid_hash?: string | null
          nid_propietario: string
          nombre?: string | null
          observaciones?: string | null
          persona_juridica?: boolean
          profesion?: string | null
          tabla_origen?: number | null
          telefonos?: string | null
          tid_origen: string
          tipo_socio?: string | null
          tipo_tercero?: string | null
          titular_id?: string | null
          url?: string | null
        }
        Update: {
          cuenta_user_id?: string | null
          fecha_nacimiento?: string | null
          lugar_nacimiento?: string | null
          consecutivo_origen?: number | null
          correo?: string | null
          created_at?: string
          datos_origen?: NonNullable<Json>
          departamento_dane?: string | null
          direccion?: string | null
          documento_sospechoso?: boolean
          documento_tipo?: string
          entidad?: string
          estado_tercero?: number | null
          fecha_ingreso?: string | null
          fecha_retiro?: string | null
          id?: string
          municipio_dane?: string | null
          nid_asociacion?: string
          nid_hash?: string | null
          nid_propietario?: string
          nombre?: string | null
          observaciones?: string | null
          persona_juridica?: boolean
          profesion?: string | null
          tabla_origen?: number | null
          telefonos?: string | null
          tid_origen?: string
          tipo_socio?: string | null
          tipo_tercero?: string | null
          titular_id?: string | null
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "terceros_departamento_dane_fkey"
            columns: ["departamento_dane"]
            isOneToOne: false
            referencedRelation: "divipola_departamentos"
            referencedColumns: ["codigo"]
          },
          {
            foreignKeyName: "terceros_titular_id_fkey"
            columns: ["titular_id"]
            isOneToOne: false
            referencedRelation: "libro_titulares"
            referencedColumns: ["id"]
          },
        ]
      }
      tokens_ia: {
        Row: {
          creado_en: string
          finca_id: string
          huella: string
          id: string
          nombre: string
          prefijo: string
          revocado_en: string | null
          ultimo_uso: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          creado_en?: string
          finca_id: string
          huella: string
          id?: string
          nombre: string
          prefijo: string
          revocado_en?: string | null
          ultimo_uso?: string | null
          user_id: string
        }
        Update: {
          creado_en?: string
          finca_id?: string
          huella?: string
          id?: string
          nombre?: string
          prefijo?: string
          revocado_en?: string | null
          ultimo_uso?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tokens_ia_miembro_fk"
            columns: ["finca_id", "user_id"]
            isOneToOne: false
            referencedRelation: "finca_miembros"
            referencedColumns: ["finca_id", "user_id"]
          },
        ]
      }
      ubicaciones: {
        Row: {
          activa: boolean
          agua: boolean
          area_m2: number | null
          capacidad: number | null
          created_at: string
          created_by: string | null
          dias_descanso_min: number
          dias_ocupacion_max: number
          finca_id: string
          id: string
          importacion_id: string | null
          nombre: string
          observaciones: string | null
          piso: string | null
          tipo: string
          updated_at: string
          uso: string
        }
        ComputedFields: never
        Insert: {
          activa?: boolean
          agua?: boolean
          area_m2?: number | null
          capacidad?: number | null
          created_at?: string
          created_by?: string | null
          dias_descanso_min?: number
          dias_ocupacion_max?: number
          finca_id: string
          id?: string
          importacion_id?: string | null
          nombre: string
          observaciones?: string | null
          piso?: string | null
          tipo: string
          updated_at?: string
          uso?: string
        }
        Update: {
          activa?: boolean
          agua?: boolean
          area_m2?: number | null
          capacidad?: number | null
          created_at?: string
          created_by?: string | null
          dias_descanso_min?: number
          dias_ocupacion_max?: number
          finca_id?: string
          id?: string
          importacion_id?: string | null
          nombre?: string
          observaciones?: string | null
          piso?: string | null
          tipo?: string
          updated_at?: string
          uso?: string
        }
        Relationships: [
          {
            foreignKeyName: "ubicaciones_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ubicaciones_importacion_fk"
            columns: ["importacion_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "importaciones"
            referencedColumns: ["id", "finca_id"]
          },
        ]
      }
      ventas: {
        Row: {
          cantidad: number
          client_request_id: string | null
          cobrado_en: string | null
          cobro_vence: string | null
          created_at: string
          created_by: string | null
          fecha: string
          finca_id: string
          id: string
          iva_tarifa: number | null
          iva_valor: number | null
          observaciones: string | null
          precio_unitario: number
          producto_id: string
          tercero_id: string | null
          unidad: string | null
          updated_at: string
          valor_total: number | null
        }
        ComputedFields: never
        Insert: {
          cantidad: number
          client_request_id?: string | null
          cobrado_en?: string | null
          cobro_vence?: string | null
          created_at?: string
          created_by?: string | null
          fecha: string
          finca_id: string
          id?: string
          iva_tarifa?: number | null
          iva_valor?: never
          observaciones?: string | null
          precio_unitario: number
          producto_id: string
          tercero_id?: string | null
          unidad?: string | null
          updated_at?: string
          valor_total?: never
        }
        Update: {
          cantidad?: number
          client_request_id?: string | null
          cobrado_en?: string | null
          cobro_vence?: string | null
          created_at?: string
          created_by?: string | null
          fecha?: string
          finca_id?: string
          id?: string
          iva_tarifa?: number | null
          iva_valor?: never
          observaciones?: string | null
          precio_unitario?: number
          producto_id?: string
          tercero_id?: string | null
          unidad?: string | null
          updated_at?: string
          valor_total?: never
        }
        Relationships: [
          {
            foreignKeyName: "ventas_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ventas_producto_fk"
            columns: ["producto_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "finca_productos"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "ventas_tercero_fk"
            columns: ["tercero_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "finca_terceros"
            referencedColumns: ["id", "finca_id"]
          },
        ]
      }
      vinculos_federacion: {
        Row: {
          tercero_id: string
          titular_id: string
          user_id: string
          verificado_en: string
        }
        ComputedFields: never
        Insert: {
          tercero_id: string
          titular_id: string
          user_id: string
          verificado_en?: string
        }
        Update: {
          tercero_id?: string
          titular_id?: string
          user_id?: string
          verificado_en?: string
        }
        Relationships: [
          {
            foreignKeyName: "vinculos_federacion_tercero_id_fkey"
            columns: ["tercero_id"]
            isOneToOne: false
            referencedRelation: "terceros"
            referencedColumns: ["id"]
          },
        ]
      }
      visitas_registro_federacion: {
        Row: {
          created_at: string
          finca_id: string
          id: string
          observaciones: string | null
          resultado: string
          solicitud_id: string
          verificador: string | null
          visitado_en: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          finca_id: string
          id?: string
          observaciones?: string | null
          resultado: string
          solicitud_id: string
          verificador?: string | null
          visitado_en?: string
        }
        Update: {
          created_at?: string
          finca_id?: string
          id?: string
          observaciones?: string | null
          resultado?: string
          solicitud_id?: string
          verificador?: string | null
          visitado_en?: string
        }
        Relationships: [
          {
            foreignKeyName: "visitas_registro_federacion_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visitas_registro_federacion_solicitud_id_fkey"
            columns: ["solicitud_id"]
            isOneToOne: false
            referencedRelation: "solicitudes_registro_federacion"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      v_analisis_leche_ultimo: {
        Row: {
          animal_id: string | null
          client_request_id: string | null
          created_at: string | null
          created_by: string | null
          fecha: string | null
          finca_id: string | null
          grasa_pct: number | null
          id: string | null
          laboratorio: string | null
          muestra: string | null
          observaciones: string | null
          proteina_pct: number | null
          rcs_miles_ml: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "analisis_leche_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "animales"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "analisis_leche_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_pediluvio_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "analisis_leche_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_podologia_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "analisis_leche_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_repro_hembras"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "analisis_leche_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
        ]
      }
      v_canales: {
        Row: {
          animal_id: string | null
          client_request_id: string | null
          conformacion: string | null
          created_at: string | null
          created_by: string | null
          engrasamiento: number | null
          fecha: string | null
          finca_id: string | null
          grasa_dorsal_mm: number | null
          grasa_visceral: string | null
          id: string | null
          merma_oreo_pct: number | null
          observaciones: string | null
          peso_canal_caliente_kg: number | null
          peso_canal_fria_kg: number | null
          peso_vivo_kg: number | null
          planta: string | null
          rendimiento_caliente_pct: number | null
          rendimiento_frio_pct: number | null
          tipo_baja: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          animal_id?: string | null
          client_request_id?: string | null
          conformacion?: string | null
          created_at?: string | null
          created_by?: string | null
          engrasamiento?: number | null
          fecha?: string | null
          finca_id?: string | null
          grasa_dorsal_mm?: number | null
          grasa_visceral?: string | null
          id?: string | null
          merma_oreo_pct?: never
          observaciones?: string | null
          peso_canal_caliente_kg?: number | null
          peso_canal_fria_kg?: number | null
          peso_vivo_kg?: number | null
          planta?: string | null
          rendimiento_caliente_pct?: never
          rendimiento_frio_pct?: never
          tipo_baja?: string | null
          updated_at?: string | null
        }
        Update: {
          animal_id?: string | null
          client_request_id?: string | null
          conformacion?: string | null
          created_at?: string | null
          created_by?: string | null
          engrasamiento?: number | null
          fecha?: string | null
          finca_id?: string | null
          grasa_dorsal_mm?: number | null
          grasa_visceral?: string | null
          id?: string | null
          merma_oreo_pct?: never
          observaciones?: string | null
          peso_canal_caliente_kg?: number | null
          peso_canal_fria_kg?: number | null
          peso_vivo_kg?: number | null
          planta?: string | null
          rendimiento_caliente_pct?: never
          rendimiento_frio_pct?: never
          tipo_baja?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "canales_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "animales"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "canales_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_pediluvio_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "canales_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_podologia_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "canales_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_repro_hembras"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "canales_baja_fk"
            columns: ["animal_id", "tipo_baja"]
            isOneToOne: false
            referencedRelation: "bajas"
            referencedColumns: ["animal_id", "tipo"]
          },
          {
            foreignKeyName: "canales_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
        ]
      }
      v_coprologico_animal: {
        Row: {
          animal_id: string | null
          desparasitado_en: string | null
          examen_id: string | null
          finca_id: string | null
          hpg: number | null
          opg: number | null
          ultima_fecha: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "coprologico_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "animales"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "coprologico_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_pediluvio_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "coprologico_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_podologia_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "coprologico_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_repro_hembras"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "examenes_coprologicos_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
        ]
      }
      v_cuarentena_alerta: {
        Row: {
          animal_id: string | null
          desde: string | null
          dias: number | null
          finca_id: string | null
          situacion: string | null
          ubicacion_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_empadronamientos: {
        Row: {
          cc_min: number | null
          cerrado_en: string | null
          client_request_id: string | null
          created_at: string | null
          created_by: string | null
          edad_min_meses: number | null
          especie: Database["public"]["Enums"]["especie"] | null
          excepciones: number | null
          fecha_base: string | null
          fecha_fin_prevista: string | null
          fecha_inicio: string | null
          finca_id: string | null
          hembras: number | null
          hembras_por_macho: number | null
          id: string | null
          machos: number | null
          nombre: string | null
          observaciones: string | null
          peso_min_kg: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          cc_min?: number | null
          cerrado_en?: string | null
          client_request_id?: string | null
          created_at?: string | null
          created_by?: string | null
          edad_min_meses?: number | null
          especie?: Database["public"]["Enums"]["especie"] | null
          excepciones?: never
          fecha_base?: string | null
          fecha_fin_prevista?: string | null
          fecha_inicio?: string | null
          finca_id?: string | null
          hembras?: never
          hembras_por_macho?: number | null
          id?: string | null
          machos?: never
          nombre?: string | null
          observaciones?: string | null
          peso_min_kg?: number | null
          updated_at?: string | null
        }
        Update: {
          cc_min?: number | null
          cerrado_en?: string | null
          client_request_id?: string | null
          created_at?: string | null
          created_by?: string | null
          edad_min_meses?: number | null
          especie?: Database["public"]["Enums"]["especie"] | null
          excepciones?: never
          fecha_base?: string | null
          fecha_fin_prevista?: string | null
          fecha_inicio?: string | null
          finca_id?: string | null
          hembras?: never
          hembras_por_macho?: number | null
          id?: string | null
          machos?: never
          nombre?: string | null
          observaciones?: string | null
          peso_min_kg?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "empadronamientos_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
        ]
      }
      v_esquila_animal: {
        Row: {
          animal_id: string | null
          esquilas: number | null
          finca_id: string | null
          ultima_fecha: string | null
          vellon_total_kg: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "esquila_animales_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "animales"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "esquila_animales_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_pediluvio_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "esquila_animales_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_podologia_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "esquila_animales_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_repro_hembras"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "esquila_animales_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
        ]
      }
      v_eventos_animal: {
        Row: {
          animal_id: string | null
          created_at: string | null
          diagnostico: string | null
          dosis: number | null
          fecha: string | null
          fin_retiro_carne: string | null
          fin_retiro_leche: string | null
          finca_id: string | null
          id: string | null
          lote_producto: string | null
          producto_nombre: string | null
          proxima_fecha: string | null
          retiro_carne_dias: number | null
          retiro_leche_dias: number | null
          tipo: string | null
          unidad_dosis: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "eventos_sanitarios_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
        ]
      }
      v_eventos_sanitarios: {
        Row: {
          animales: number | null
          created_at: string | null
          diagnostico: string | null
          dosis: number | null
          fecha: string | null
          fin_retiro_carne: string | null
          fin_retiro_leche: string | null
          finca_id: string | null
          id: string | null
          lote_producto: string | null
          primer_animal: string | null
          primer_animal_id: string | null
          producto_id: string | null
          producto_nombre: string | null
          proxima_fecha: string | null
          responsable: string | null
          retiro_carne_dias: number | null
          retiro_leche_dias: number | null
          tipo: string | null
          unidad_dosis: string | null
        }
        ComputedFields: never
        Insert: {
          animales?: never
          created_at?: string | null
          diagnostico?: string | null
          dosis?: number | null
          fecha?: string | null
          fin_retiro_carne?: string | null
          fin_retiro_leche?: string | null
          finca_id?: string | null
          id?: string | null
          lote_producto?: string | null
          primer_animal?: never
          primer_animal_id?: never
          producto_id?: string | null
          producto_nombre?: string | null
          proxima_fecha?: string | null
          responsable?: string | null
          retiro_carne_dias?: number | null
          retiro_leche_dias?: number | null
          tipo?: string | null
          unidad_dosis?: string | null
        }
        Update: {
          animales?: never
          created_at?: string | null
          diagnostico?: string | null
          dosis?: number | null
          fecha?: string | null
          fin_retiro_carne?: string | null
          fin_retiro_leche?: string | null
          finca_id?: string | null
          id?: string | null
          lote_producto?: string | null
          primer_animal?: never
          primer_animal_id?: never
          producto_id?: string | null
          producto_nombre?: string | null
          proxima_fecha?: string | null
          responsable?: string | null
          retiro_carne_dias?: number | null
          retiro_leche_dias?: number | null
          tipo?: string | null
          unidad_dosis?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "eventos_sanitarios_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "eventos_sanitarios_producto_fk"
            columns: ["producto_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "productos_veterinarios"
            referencedColumns: ["id", "finca_id"]
          },
        ]
      }
      v_famacha_animal: {
        Row: {
          animal_id: string | null
          desparasitado_en: string | null
          evaluacion_id: string | null
          finca_id: string | null
          puntaje: number | null
          ultima_fecha: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "evaluaciones_famacha_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "famacha_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "animales"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "famacha_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_pediluvio_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "famacha_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_podologia_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "famacha_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_repro_hembras"
            referencedColumns: ["animal_id", "finca_id"]
          },
        ]
      }
      v_lactancias_resumen: {
        Row: {
          animal_id: string | null
          dias_con_registro: number | null
          dias_lactancia: number | null
          fecha_parto: string | null
          fecha_secado: string | null
          finca_id: string | null
          lactancia_id: string | null
          litros_total: number | null
          numero: number | null
          pico_diario: number | null
          promedio_diario: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "lactancias_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "animales"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "lactancias_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_pediluvio_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "lactancias_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_podologia_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "lactancias_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_repro_hembras"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "lactancias_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
        ]
      }
      v_palmares_animal: {
        Row: {
          animal_id: string | null
          campeonatos: number | null
          finca_id: string | null
          mejor_puesto: number | null
          participaciones: number | null
          premios: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "participaciones_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "animales"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "participaciones_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_pediluvio_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "participaciones_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_podologia_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "participaciones_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_repro_hembras"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "participaciones_feria_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
        ]
      }
      v_palmares_finca: {
        Row: {
          animales_premiados: number | null
          campeonatos: number | null
          dinero: number | null
          finca_id: string | null
          participaciones: number | null
          premios: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "participaciones_feria_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
        ]
      }
      v_pediluvio_animal: {
        Row: {
          animal_id: string | null
          finca_id: string | null
          ultima_fecha: string | null
        }
        ComputedFields: never
        Insert: {
          animal_id?: string | null
          finca_id?: string | null
          ultima_fecha?: never
        }
        Update: {
          animal_id?: string | null
          finca_id?: string | null
          ultima_fecha?: never
        }
        Relationships: [
          {
            foreignKeyName: "animales_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
        ]
      }
      v_peso_animal: {
        Row: {
          animal_id: string | null
          anterior_fecha: string | null
          anterior_peso_kg: number | null
          condicion_corporal: number | null
          fecha_condicion: string | null
          finca_id: string | null
          pesajes: number | null
          ultima_fecha: string | null
          ultimo_peso_kg: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "pesajes_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "animales"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "pesajes_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_pediluvio_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "pesajes_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_podologia_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "pesajes_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_repro_hembras"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "pesajes_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
        ]
      }
      v_podologia_animal: {
        Row: {
          animal_id: string | null
          finca_id: string | null
          ultima_fecha: string | null
        }
        ComputedFields: never
        Insert: {
          animal_id?: string | null
          finca_id?: string | null
          ultima_fecha?: never
        }
        Update: {
          animal_id?: string | null
          finca_id?: string | null
          ultima_fecha?: never
        }
        Relationships: [
          {
            foreignKeyName: "animales_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
        ]
      }
      v_produccion_diaria: {
        Row: {
          animal_id: string | null
          dias_en_leche: number | null
          fecha: string | null
          finca_id: string | null
          lactancia_id: string | null
          litros_descartados: number | null
          litros_tanque: number | null
          litros_total: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "ordenos_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "animales"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "ordenos_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_pediluvio_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "ordenos_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_podologia_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "ordenos_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_repro_hembras"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "ordenos_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ordenos_lactancia_fk"
            columns: ["lactancia_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "lactancias"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "ordenos_lactancia_fk"
            columns: ["lactancia_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_lactancias_resumen"
            referencedColumns: ["lactancia_id", "finca_id"]
          },
        ]
      }
      v_programas_sanitarios: {
        Row: {
          animales: number | null
          aplicados: number | null
          cancelado_en: string | null
          client_request_id: string | null
          created_at: string | null
          created_by: string | null
          dosis: number | null
          estado: string | null
          fecha_programada: string | null
          finca_id: string | null
          id: string | null
          observaciones: string | null
          producto_id: string | null
          producto_nombre: string | null
          retiro_carne_dias: number | null
          retiro_leche_dias: number | null
          tipo: string | null
          unidad_dosis: string | null
          updated_at: string | null
          via: string | null
        }
        ComputedFields: never
        Insert: {
          animales?: never
          aplicados?: never
          cancelado_en?: string | null
          client_request_id?: string | null
          created_at?: string | null
          created_by?: string | null
          dosis?: number | null
          estado?: never
          fecha_programada?: string | null
          finca_id?: string | null
          id?: string | null
          observaciones?: string | null
          producto_id?: string | null
          producto_nombre?: string | null
          retiro_carne_dias?: number | null
          retiro_leche_dias?: number | null
          tipo?: string | null
          unidad_dosis?: string | null
          updated_at?: string | null
          via?: string | null
        }
        Update: {
          animales?: never
          aplicados?: never
          cancelado_en?: string | null
          client_request_id?: string | null
          created_at?: string | null
          created_by?: string | null
          dosis?: number | null
          estado?: never
          fecha_programada?: string | null
          finca_id?: string | null
          id?: string | null
          observaciones?: string | null
          producto_id?: string | null
          producto_nombre?: string | null
          retiro_carne_dias?: number | null
          retiro_leche_dias?: number | null
          tipo?: string | null
          unidad_dosis?: string | null
          updated_at?: string | null
          via?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "programas_sanitarios_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "programas_sanitarios_producto_fk"
            columns: ["producto_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "productos_veterinarios"
            referencedColumns: ["id", "finca_id"]
          },
        ]
      }
      v_rcs_leche_ultimo: {
        Row: {
          animal_id: string | null
          client_request_id: string | null
          created_at: string | null
          created_by: string | null
          fecha: string | null
          finca_id: string | null
          grasa_pct: number | null
          id: string | null
          laboratorio: string | null
          muestra: string | null
          observaciones: string | null
          proteina_pct: number | null
          rcs_miles_ml: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "analisis_leche_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "animales"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "analisis_leche_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_pediluvio_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "analisis_leche_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_podologia_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "analisis_leche_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_repro_hembras"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "analisis_leche_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
        ]
      }
      v_repro_hembras: {
        Row: {
          animal_id: string | null
          diagnostico: string | null
          empadronamiento_id: string | null
          empadronamiento_macho_id: string | null
          empadronamiento_nombre: string | null
          en_lactancia: boolean | null
          especie: Database["public"]["Enums"]["especie"] | null
          estado: string | null
          fecha_diagnostico: string | null
          fecha_prevista_parto: string | null
          finca_id: string | null
          partos_previos: number | null
          partos_registrados: number | null
          partos_totales: number | null
          servicio_id: string | null
          ultimo_parto: string | null
          ultimo_servicio: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "animales_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
        ]
      }
      v_sanidad_pendiente: {
        Row: {
          animal_id: string | null
          evento_id: string | null
          finca_id: string | null
          producto_id: string | null
          producto_nombre: string | null
          proxima_fecha: string | null
          tipo: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "esa_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "animales"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "esa_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_pediluvio_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "esa_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_podologia_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "esa_animal_fk"
            columns: ["animal_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_repro_hembras"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "evento_sanitario_animales_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
        ]
      }
      v_servicios: {
        Row: {
          client_request_id: string | null
          created_at: string | null
          created_by: string | null
          fecha: string | null
          fecha_prevista_parto: string | null
          finca_id: string | null
          gestacion_dias: number | null
          hembra_id: string | null
          id: string | null
          macho_externo: string | null
          macho_id: string | null
          observaciones: string | null
          responsable: string | null
          semen_lote: string | null
          tipo: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "servicios_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "servicios_hembra_fk"
            columns: ["hembra_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "animales"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "servicios_hembra_fk"
            columns: ["hembra_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_pediluvio_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "servicios_hembra_fk"
            columns: ["hembra_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_podologia_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "servicios_hembra_fk"
            columns: ["hembra_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_repro_hembras"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "servicios_macho_fk"
            columns: ["macho_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "animales"
            referencedColumns: ["id", "finca_id"]
          },
          {
            foreignKeyName: "servicios_macho_fk"
            columns: ["macho_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_pediluvio_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "servicios_macho_fk"
            columns: ["macho_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_podologia_animal"
            referencedColumns: ["animal_id", "finca_id"]
          },
          {
            foreignKeyName: "servicios_macho_fk"
            columns: ["macho_id", "finca_id"]
            isOneToOne: false
            referencedRelation: "v_repro_hembras"
            referencedColumns: ["animal_id", "finca_id"]
          },
        ]
      }
      v_ubicaciones: {
        Row: {
          activa: boolean | null
          agua: boolean | null
          area_m2: number | null
          capacidad: number | null
          created_at: string | null
          created_by: string | null
          dias_descanso: number | null
          dias_descanso_min: number | null
          dias_ocupacion: number | null
          dias_ocupacion_max: number | null
          estado: string | null
          finca_id: string | null
          hacinada: boolean | null
          id: string | null
          nombre: string | null
          observaciones: string | null
          ocupado_desde: string | null
          ocupantes: number | null
          piso: string | null
          tipo: string | null
          ultimo_retiro: string | null
          updated_at: string | null
          uso: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "ubicaciones_finca_id_fkey"
            columns: ["finca_id"]
            isOneToOne: false
            referencedRelation: "fincas"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      aceptar_invitacion: { Args: { p_token: string }; Returns: string }
      actualizar_esquila: {
        Args: {
          p_costo: number
          p_esquila: string
          p_esquilador: string
          p_fecha: string
          p_notas: string
          p_pesos: Json
        }
        Returns: undefined
      }
      admin_activar_plan_finca: {
        Args: { p_finca: string; p_periodo?: string; p_plan: string }
        Returns: string
      }
      admin_anular_pago: {
        Args: { p_motivo: string; p_pago: string }
        Returns: undefined
      }
      admin_aprobar_afiliacion: {
        Args: { p_id: string; p_monto_cop?: number; p_referencia?: string }
        Returns: string
      }
      admin_asignar_plan_finca: {
        Args: { p_finca: string; p_plan: string }
        Returns: number
      }
      admin_bot_agregar_nota: {
        Args: { p_id: string; p_texto: string }
        Returns: string
      }
      admin_bot_cambiar_estado: {
        Args: { p_estado: string; p_id: string }
        Returns: undefined
      }
      admin_bot_contacto: { Args: { p_id: string }; Returns: Json }
      admin_bot_contactos: {
        Args: {
          p_buscar?: string
          p_cantidad?: number
          p_desde?: number
          p_estado?: string
        }
        Returns: {
          canal_origen: string
          celular: string
          con_plan: boolean
          cuenta_email: string
          estado: string
          id: string
          nombre: string
          preguntas: number
          primera_vez: string
          total: number
          ultima_vez: string
          vinculo: string
        }[]
      }
      admin_bot_mensajes: {
        Args: { p_cantidad?: number; p_contacto: string; p_desde?: number }
        Returns: {
          canal: string
          conversacion: string
          created_at: string
          error: string
          id: string
          inicio_conversacion: boolean
          pregunta: string
          respondida_en: string
          respuesta: string
          resultado: string
          total: number
        }[]
      }
      admin_bot_resumen: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_bot_vincular: {
        Args: { p_correo: string; p_id: string }
        Returns: undefined
      }
      admin_cobranza: {
        Args: Record<PropertyKey, never>
        Returns: {
          cuenta_pruebas: boolean
          dias_restantes: number
          estado: string
          finca_id: string
          nombre: string
          numero_finca: number
          plan: string
          plan_vence_en: string
          propietario_email: string
          propietario_nombre: string
          telefono: string
          ultimo_pago_en: string
        }[]
      }
      admin_confirmar_pago: {
        Args: {
          p_finca: string
          p_monto_cop?: number
          p_monto_usd?: number
          p_periodo?: string
          p_plan: string
          p_referencia?: string
        }
        Returns: string
      }
      admin_ficha_finca: { Args: { p_finca: string }; Returns: Json }
      admin_fijar_vigencia_finca: {
        Args: { p_fecha: string; p_finca: string }
        Returns: undefined
      }
      admin_fincas_por_activar: {
        Args: Record<PropertyKey, never>
        Returns: {
          aviso_pago_en: string
          correo: string
          creada_en: string
          finca_id: string
          nombre: string
          numero_finca: number
          periodo: string
        }[]
      }
      admin_guardar_notificaciones: {
        Args: { p_datos: Json; p_finca: string; p_user: string }
        Returns: undefined
      }
      admin_listar_afiliaciones: {
        Args: Record<PropertyKey, never>
        Returns: {
          aprobada_en: string
          comprobante_path: string
          correo: string
          estado: string
          finca_id: string
          finca_nombre: string
          id: string
          pago_enviado_en: string
          plan: string
          tarifa: string
          tercero_nombre: string
        }[]
      }
      guardar_mis_datos_afiliado: {
        Args: { p_departamento_dane: string; p_direccion: string; p_documento: string; p_documento_tipo: string; p_fecha_nacimiento: string; p_lugar_nacimiento: string; p_municipio_dane: string; p_nombre: string; p_profesion: string; p_telefonos: string; p_url: string }
        Returns: string
      }
      guardar_mi_criadero_afiliado: {
        Args: { p_criadero: string; p_departamento_dane: string; p_direccion: string; p_municipio_dane: string; p_prefijo1: string; p_prefijo2: string; p_prefijo3: string }
        Returns: string
      }
      guardar_inventario_inicial_afiliado: {
        Args: { p_cantidades: Json; p_razas: number[] }
        Returns: undefined
      }
      mis_datos_afiliado_nuevo: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      admin_listar_soportes_afiliacion: {
        Args: Record<PropertyKey, never>
        Returns: {
          correo: string
          created_at: string
          estado: string
          id: string
          motivo_rechazo: string
          nombre: string
          revisado_en: string
          ruta: string
        }[]
      }
      admin_resolver_soporte_afiliacion: {
        Args: { p_aprobar: boolean; p_id: string; p_motivo?: string }
        Returns: undefined
      }
      admin_listar_auditoria: {
        Args: { p_cantidad?: number; p_desde?: number }
        Returns: {
          accion: string
          actor_email: string
          created_at: string
          detalle: Json
          finca_id: string
          finca_nombre: string
          id: number
          total: number
        }[]
      }
      admin_listar_comisiones: {
        Args: Record<PropertyKey, never>
        Returns: {
          desde: string
          meses: number
          plan: string
          porcentaje: number
          referido: string
          referidor: string
        }[]
      }
      admin_listar_fincas: {
        Args: Record<PropertyKey, never>
        Returns: {
          animales_activos: number
          creada_en: string
          departamento: string
          id: string
          miembros: number
          municipio: string
          nombre: string
          propietario_email: string
          propietario_nombre: string
        }[]
      }
      admin_listar_pagos: {
        Args: { p_buscar?: string; p_cantidad?: number; p_desde?: number }
        Returns: {
          anulado_en: string
          anulado_por_email: string
          confirmado_por_email: string
          created_at: string
          finca_id: string
          finca_nombre: string
          id: string
          monto_cop: number
          monto_usd: number
          motivo_anulacion: string
          periodo: string
          plan: string
          plan_antes: string
          propietario_email: string
          referencia: string
          se_puede_anular: boolean
          total: number
          vence_despues: string
        }[]
      }
      admin_listar_reclamos: {
        Args: { p_estado?: string }
        Returns: {
          animales_total: number
          animales_vivos: number
          creada_en: string
          criaderos: string[]
          documento_tipo: string
          documento_ultimos4: string
          estado: string
          finca_id: string
          finca_nombre: string
          id: string
          mensaje: string
          motivo_rechazo: string
          persona_juridica: boolean
          solicitante_email: string
          solicitante_nombre: string
        }[]
      }
      admin_marcar_cuenta_pruebas: {
        Args: { p_correo: string; p_exenta: boolean }
        Returns: number
      }
      admin_notificaciones: {
        Args: { p_finca: string }
        Returns: {
          activo: boolean
          alertas: boolean
          dias: number[]
          email: string
          max_diarios: number
          nivel_minimo: string
          nombre: string
          resumen: boolean
          resumen_hora: string
          rol: string
          semanal: boolean
          silencio_desde: string
          silencio_hasta: string
          user_id: string
          vinculado_en: string
          vinculo: string
        }[]
      }
      admin_previsualizar_activacion: {
        Args: { p_finca: string; p_periodo: string; p_plan: string }
        Returns: {
          correo: string
          estado: string
          finca_nombre: string
          numero_finca: number
          plan_actual: string
          ultimo_pago_en: string
          vence_actual: string
          vence_nueva: string
        }[]
      }
      admin_reabrir_traer_animales: {
        Args: { p_email: string }
        Returns: boolean
      }
      admin_rechazar_afiliacion: {
        Args: { p_id: string; p_motivo: string }
        Returns: undefined
      }
      admin_resumen: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_revertir_importacion: {
        Args: { p_solicitud: string }
        Returns: number
      }
      admin_solicitudes_plan: {
        Args: Record<PropertyKey, never>
        Returns: {
          correo: string
          creada_en: string
          finca: string
          finca_id: string
          id: string
          nombre: string
          numero_finca: number
          periodo: string
          plan_actual: string
          plan_nuevo: string
        }[]
      }
      admin_tarifas_fincas: {
        Args: Record<PropertyKey, never>
        Returns: {
          finca_id: string
          tarifa: string
        }[]
      }
      admin_vigencias: {
        Args: Record<PropertyKey, never>
        Returns: {
          cuenta_pruebas: boolean
          estado: string
          finca_id: string
          nombre: string
          plan: string
          plan_vence_en: string
          propietario_email: string
        }[]
      }
      agregar_semental_externo: {
        Args: {
          p_externo: Json
          p_finca: string
          p_lote: string
          p_num_hembras: number
        }
        Returns: string
      }
      agregar_veterinario: {
        Args: {
          p_finca: string
          p_nombre: string
          p_tarjeta: string
          p_telefono: string
        }
        Returns: {
          id: string
          nombre: string
          tarjeta_profesional: string
        }[]
      }
      ancestros_comunes: {
        Args: { p_hembra: string; p_macho: string; p_max_gen?: number }
        Returns: {
          gen_hembra: number
          gen_macho: number
          nombre: string
        }[]
      }
      animales_en_retiro: {
        Args: { p_finca: string }
        Returns: {
          animal_id: string
          retiro_carne_hasta: string
          retiro_leche_hasta: string
        }[]
      }
      animales_endogamia: {
        Args: { p_finca: string; p_min?: number }
        Returns: {
          animal_id: string
          especie: string
          estado: string
          f: number
          nombre: string
          numero_arete: string
          sexo: string
        }[]
      }
      anular_esquila: { Args: { p_esquila: string }; Returns: undefined }
      asegurar_ajustes_finca: { Args: { p_finca: string }; Returns: undefined }
      bot_guardar_respuesta: {
        Args: { p_error?: string; p_mensaje: string; p_respuesta: string }
        Returns: boolean
      }
      bot_identificar: {
        Args: {
          p_aviso_version?: string
          p_canal: string
          p_celular?: string
          p_nombre?: string
          p_user?: string
        }
        Returns: Json
      }
      bot_pasar_a_persona: {
        Args: { p_contacto: string; p_motivo: string }
        Returns: undefined
      }
      bot_reservar_pregunta: {
        Args: {
          p_canal: string
          p_client_request_id?: string
          p_contacto: string
          p_conversacion: string
          p_pregunta: string
        }
        Returns: Json
      }
      canales_resumen: {
        Args: { p_finca: string }
        Returns: {
          merma_prom: number
          n: number
          peso_caliente_prom: number
          rendimiento_caliente_prom: number
          rendimiento_frio_prom: number
        }[]
      }
      candidatos_ceba: {
        Args: { p_animal?: string; p_finca: string }
        Returns: {
          advertencias: string[]
          animal_id: string
          edad_meses: number
          en_lactancia: boolean
          especie: string
          estado_repro: string
          fecha_ultimo_peso: string
          gdp_reciente_g: number
          motivos: string[]
          nivel: string
          partos_totales: number
          peso_ultimo: number
          retiro_carne_hasta: string
          sexo: string
          uso_macho: string
        }[]
      }
      ceba_animales: {
        Args: { p_finca: string }
        Returns: {
          animal_id: string
          fecha_primero: string
          fecha_ultimo: string
          gdp_reciente_g: number
          gdp_total_g: number
          lote_id: string
          n_pesajes: number
          peso_primero: number
          peso_ultimo: number
        }[]
      }
      ceba_lotes: {
        Args: { p_finca: string }
        Returns: {
          animales: number
          costo_alimento: number
          gdp_g: number
          kg_alimento: number
          kg_ganados: number
          listos: number
          lote_id: string
          pesados: number
          peso_promedio: number
        }[]
      }
      cerrar_empadronamiento: {
        Args: { p_base?: string; p_cierre: string; p_lote: string }
        Returns: Json
      }
      coef_endogamia: { Args: { p_animal: string }; Returns: number }
      coef_endogamia_libro: { Args: { p_libro: string }; Returns: number }
      completitud_pedigri: {
        Args: { p_animal: string; p_generaciones?: number }
        Returns: number
      }
      completitud_pedigri_libro: {
        Args: { p_generaciones?: number; p_libro: string }
        Returns: number
      }
      confirmar_correo_afiliado: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      corregir_crias: {
        Args: { p_crias: Json; p_finca: string; p_parto: string }
        Returns: number
      }
      costos_depreciacion: {
        Args: { p_desde: string; p_finca: string; p_hasta: string }
        Returns: {
          animales: number
          con_valor: number
          perdida: number
          tipo: string
        }[]
      }
      costos_detalle: {
        Args: {
          p_desde: string
          p_finca: string
          p_hasta: string
          p_limite?: number
          p_rubro?: string
          p_salto?: number
        }
        Returns: {
          animal_id: string
          descripcion: string
          destino_tipo: string
          especie: string
          fecha: string
          lote_id: string
          monto: number
          origen: string
          origen_id: string
          pagado: boolean
          proveedor: string
          rubro: string
          ubicacion_id: string
          vence: string
        }[]
      }
      costos_indicadores: {
        Args: { p_desde: string; p_finca: string; p_hasta: string }
        Returns: {
          animales_activos: number
          ingresos_animales: number
          ingresos_leche: number
          litros: number
          por_pagar: number
          total_costos: number
          vencido: number
        }[]
      }
      costos_pagina: {
        Args: {
          p_desde: string
          p_finca: string
          p_hasta: string
          p_limite?: number
          p_rubro?: string
          p_salto?: number
        }
        Returns: {
          animal_id: string
          descripcion: string
          destino_tipo: string
          especie: string
          fecha: string
          lote_id: string
          monto: number
          origen: string
          origen_id: string
          pagado: boolean
          proveedor: string
          rubro: string
          total: number
          ubicacion_id: string
          vence: string
        }[]
      }
      costos_por_animal: {
        Args: { p_desde: string; p_finca: string; p_hasta: string }
        Returns: {
          animal_id: string
          directo: number
          especie: string
          estado: string
          nombre: string
          numero_arete: string
          repartido: number
          sexo: string
          total: number
          valor_compra: number
        }[]
      }
      costos_por_mes: {
        Args: { p_desde: string; p_finca: string; p_hasta: string }
        Returns: {
          costos: number
          ingresos_animales: number
          ingresos_leche: number
          litros: number
          mes: string
        }[]
      }
      costos_por_rubro: {
        Args: { p_desde: string; p_finca: string; p_hasta: string }
        Returns: {
          de_ceba: number
          de_gastos: number
          de_sanidad: number
          movimientos: number
          por_pagar: number
          rubro: string
          total: number
        }[]
      }
      costos_posible_doble_conteo: {
        Args: { p_desde: string; p_finca: string; p_hasta: string }
        Returns: {
          compras: number
          consumo: number
          origen_consumo: string
          rubro: string
        }[]
      }
      consecutivos_para_crg: {
        Args: { p_parto: string }
        Returns: Json
      }
      crear_mi_finca_afiliado: {
        Args: { p_departamento: string; p_municipio: string }
        Returns: string
      }
      mis_consecutivos: { Args: never; Returns: Json }
      solicitar_consecutivos: {
        Args: { p_cantidad: number; p_formulario: string; p_soporte: string }
        Returns: string
      }
      anexar_soporte_consecutivos: {
        Args: { p_id: string; p_soporte: string }
        Returns: undefined
      }
      resumen_eventos: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      eventos_federacion: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      responder_evento: {
        Args: { p_evento: string; p_inscribe: boolean }
        Returns: undefined
      }
      solicitar_crg: {
        Args: { p_animal: string; p_chip: number; p_consecutivos: number[]; p_parto: string; p_version: string }
        Returns: Json
      }
      datos_afiliado_federacion: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      definir_cobertura: {
        Args: { p_animales: string[]; p_cobertura: string; p_finca: string }
        Returns: number
      }
      deshacer_grupo: { Args: { p_grupo: string }; Returns: Json }
      deshacer_importacion: { Args: { p_importacion: string }; Returns: Json }
      divipola_codigos: {
        Args: { p_departamento: string; p_municipio: string }
        Returns: {
          departamento_dane: string
          municipio_dane: string
        }[]
      }
      editar_movimiento: {
        Args: {
          p_desde: string
          p_id: string
          p_motivo: string
          p_observaciones: string
          p_ubicacion: string
        }
        Returns: undefined
      }
      eliminar_empadronamiento: {
        Args: { p_finca: string; p_lote: string }
        Returns: undefined
      }
      eliminar_parto: {
        Args: { p_finca: string; p_parto: string }
        Returns: string
      }
      empadronamiento_candidatas: {
        Args: { p_lote: string }
        Returns: {
          animal_id: string
          cc: number
          cc_ok: string
          edad_meses: number
          edad_ok: string
          estado_repro: string
          fecha_cc: string
          fecha_peso: string
          nombre: string
          numero_arete: string
          otro_lote: string
          peso_kg: number
          peso_ok: string
        }[]
      }
      empadronamiento_candidatas_criterios: {
        Args: {
          p_cc_min: number
          p_edad_min: number
          p_especie: Database["public"]["Enums"]["especie"]
          p_excluir_lote?: string
          p_finca: string
          p_peso_min: number
        }
        Returns: {
          animal_id: string
          cc: number
          cc_ok: string
          edad_meses: number
          edad_ok: string
          estado_repro: string
          fecha_cc: string
          fecha_peso: string
          nombre: string
          numero_arete: string
          otro_lote: string
          peso_kg: number
          peso_ok: string
        }[]
      }
      empadronamiento_endogamia: {
        Args: { p_hembras: string[]; p_lote: string; p_macho: string }
        Returns: {
          f: number
          hembra_id: string
          sobre_umbral: boolean
        }[]
      }
      empadronamiento_endogamia_previa: {
        Args: { p_finca: string; p_hembras: string[]; p_macho: string }
        Returns: {
          f: number
          hembra_id: string
          sobre_umbral: boolean
        }[]
      }
      enviar_comprobante_afiliacion: {
        Args: { p_ruta: string }
        Returns: undefined
      }
      equipo_notificaciones: {
        Args: { p_finca: string }
        Returns: {
          activo: boolean
          alertas: boolean
          dias: number[]
          email: string
          max_diarios: number
          nivel_minimo: string
          nombre: string
          resumen: boolean
          resumen_hora: string
          rol: string
          semanal: boolean
          silencio_desde: string
          silencio_hasta: string
          user_id: string
          vinculado_en: string
          vinculo: string
        }[]
      }
      estado_vigencia_finca: { Args: { p_finca: string }; Returns: string }
      explicar_cruza: {
        Args: { p_hembra: string; p_macho: string }
        Returns: {
          ancestro_chip: string
          ancestro_nombre: string
          ancestro_sexo: string
          aporte: number
          ruta_madre: Json
          ruta_padre: Json
        }[]
      }
      explicar_endogamia: {
        Args: { p_animal: string }
        Returns: {
          ancestro_chip: string
          ancestro_nombre: string
          ancestro_sexo: string
          aporte: number
          ruta_madre: Json
          ruta_padre: Json
        }[]
      }
      geo_codigos: {
        Args: { p_nivel1: string; p_nivel2: string; p_pais: string }
        Returns: {
          nivel1_codigo: string
          nivel2_codigo: string
        }[]
      }
      geo_normalizar: { Args: { p_texto: string }; Returns: string }
      guardar_evento_sanitario: {
        Args: {
          p_animales: string[]
          p_datos: Json
          p_evento: string
          p_finca: string
        }
        Returns: string
      }
      guardar_evento_sanitario_detalle: {
        Args: {
          p_animales: string[]
          p_datos: Json
          p_evento: string
          p_extra: Json
          p_finca: string
        }
        Returns: string
      }
      guardar_notificaciones_equipo: {
        Args: { p_datos: Json; p_finca: string; p_user: string }
        Returns: undefined
      }
      guardar_programa_sanitario: {
        Args: {
          p_animales: string[]
          p_datos: Json
          p_finca: string
          p_programa: string
        }
        Returns: string
      }
      importar_animales: {
        Args: {
          p_archivo?: string
          p_filas: Json
          p_finca: string
          p_grupo?: string
          p_modo?: string
        }
        Returns: Json
      }
      importar_animales_lote: {
        Args: { p_filas: Json; p_finca: string }
        Returns: Json
      }
      importar_catalogo: {
        Args: {
          p_archivo?: string
          p_filas: Json
          p_finca: string
          p_tipo: string
        }
        Returns: Json
      }
      importar_historial: {
        Args: {
          p_archivo?: string
          p_filas: Json
          p_finca: string
          p_tipo: string
        }
        Returns: Json
      }
      importar_libro_lote: {
        Args: { p_entidad?: string; p_lote: Json }
        Returns: Json
      }
      inventario_alimento: {
        Args: { p_finca: string; p_hoy: string }
        Returns: {
          compras_sin_calcular: number
          consumo_kg: number
          desde: string
          dias_con_salida: number
          kg_por_unidad: number
          nombre: string
          producto_id: string
          rubro: string
          stock_kg: number
          unidad: string
        }[]
      }
      inventario_lotes: {
        Args: { p_finca: string; p_producto: string }
        Returns: {
          lote: string
          stock: number
          vencimiento: string
        }[]
      }
      inventario_lotes_finca: {
        Args: { p_finca: string }
        Returns: {
          lote: string
          producto: string
          producto_id: string
          stock: number
          tipo: string
          unidad: string
          vencimiento: string
        }[]
      }
      inventario_movimientos_alimento: {
        Args: { p_desde: string; p_finca: string; p_hasta: string }
        Returns: {
          destino: string
          detalle: string
          fecha: string
          kg: number
          producto: string
          producto_id: string
          quien: string
          tipo: string
        }[]
      }
      inventario_movimientos_med: {
        Args: { p_desde: string; p_finca: string; p_hasta: string }
        Returns: {
          cantidad: number
          detalle: string
          fecha: string
          lote: string
          producto: string
          producto_id: string
          quien: string
          tipo: string
          unidad: string
        }[]
      }
      inventario_productos: {
        Args: { p_finca: string }
        Returns: {
          aplicaciones_sin_dosis: number
          compras_sin_calcular: number
          contenido_presentacion: number
          desde: string
          nombre: string
          presentacion: string
          producto_id: string
          stock: number
          stock_minimo: number
          tipo: string
          unidad: string
          vence_pronto: string
        }[]
      }
      invitacion_publica: {
        Args: { p_token: string }
        Returns: {
          email: string
          finca_nombre: string
          rol: Database["public"]["Enums"]["rol_finca"]
        }[]
      }
      invitacion_resumen: {
        Args: { p_token: string }
        Returns: {
          email: string
          finca_nombre: string
          rol: Database["public"]["Enums"]["rol_finca"]
        }[]
      }
      invitar_persona: {
        Args: {
          p_email: string
          p_finca: string
          p_persona: string
          p_rol: string
        }
        Returns: string
      }
      leche_balance: {
        Args: { p_desde: string; p_finca: string; p_hasta: string }
        Returns: {
          descartada: number
          despachada: number
          producida: number
          valor_despachado: number
        }[]
      }
      lotes_sanidad: {
        Args: { p_finca: string }
        Returns: {
          comprado: string
          gasto_id: string
          lote: string
          producto_id: string
          vencimiento: string
        }[]
      }
      marcar_cobro_venta: {
        Args: {
          p_fecha: string
          p_finca: string
          p_id: string
          p_origen: string
        }
        Returns: undefined
      }
      marcar_tarifa_afiliado: { Args: { p_finca: string }; Returns: boolean }
      mis_referidos: {
        Args: Record<PropertyKey, never>
        Returns: {
          desde: string
          meses: number
          nombre: string
          plan: string
          porcentaje: number
          registrado_en: string
        }[]
      }
      mi_correo_esta_en_terceros: { Args: never; Returns: boolean }
      enviar_soporte_afiliacion: { Args: { p_ruta: string }; Returns: undefined }
      mover_animales: {
        Args: {
          p_animales: string[]
          p_fecha: string
          p_finca: string
          p_motivo: string
          p_observaciones: string
          p_ubicacion: string
        }
        Returns: number
      }
      notificacion_reservar: {
        Args: {
          p_clave: string
          p_finca: string
          p_tipo: string
          p_user: string
        }
        Returns: string
      }
      notificacion_resultado: {
        Args: {
          p_error?: string
          p_estado: string
          p_id: string
          p_message_id?: number
        }
        Returns: undefined
      }
      notificaciones_destinos: {
        Args: { p_ahora?: string }
        Returns: {
          chat_id: number
          clave: string
          finca_id: string
          finca_nombre: string
          rol: string
          tipo: string
          user_id: string
        }[]
      }
      produccion_habitual: {
        Args: { p_finca: string; p_hoy?: string }
        Returns: {
          animal_id: string
          dias: number
          jornada: string
          litros_habitual: number
        }[]
      }
      produccion_historial: {
        Args: {
          p_animal?: string
          p_desde: string
          p_finca: string
          p_hasta: string
        }
        Returns: {
          animales: number
          fecha: string
          jornada: string
          litros_descartados: number
          litros_tanque: number
          ordenos: number
        }[]
      }
      produccion_por_animal: {
        Args: { p_desde: string; p_finca: string; p_hasta: string }
        Returns: {
          animal_id: string
          dias: number
          litros_descartados: number
          litros_tanque: number
          ordenos: number
        }[]
      }
      produccion_tendencia: {
        Args: { p_finca: string; p_hoy?: string }
        Returns: {
          animal_id: string
          dias_base: number
          dias_recientes: number
          litros_base: number
          litros_recientes: number
          nivel: string
          variacion: number
        }[]
      }
      quitar_semental: {
        Args: { p_finca: string; p_lote: string; p_macho: string }
        Returns: undefined
      }
      recordar_precio_producto: {
        Args: { p_finca: string; p_precio: number; p_producto: string }
        Returns: undefined
      }
      registrar_animal: {
        Args: { p_animal: Json; p_fecha_ultimo_parto?: string; p_finca: string }
        Returns: string
      }
      registrar_esquila: {
        Args: {
          p_animales: Json
          p_client_request_id: string
          p_costo: number
          p_esquilador: string
          p_fecha: string
          p_finca: string
          p_notas: string
        }
        Returns: string
      }
      registrar_parto: {
        Args: { p_crias: Json; p_finca: string; p_parto: Json }
        Returns: Json
      }
      registrar_persona: {
        Args: {
          p_email?: string
          p_finca: string
          p_persona: Json
          p_rol?: string
        }
        Returns: Json
      }
      reglas_ceba_efectivas: {
        Args: { p_finca: string }
        Returns: {
          dias_entre_pesajes: number
          especie: Database["public"]["Enums"]["especie"]
          hembra_dias_entre_pesajes: number
          hembra_meses_proxima: number
          hembra_meses_toca: number
          hembra_partos_proxima: number
          hembra_partos_toca: number
          macho_meses_proxima: number
          macho_meses_toca: number
          personalizada: boolean
          reproductor_meses_viejo: number
        }[]
      }
      renovar_invitacion: { Args: { p_id: string }; Returns: string }
      resolver_padres_libro: { Args: { p_entidad?: string }; Returns: Json }
      restablecer_ajustes_finca: {
        Args: { p_finca: string; p_grupo: string }
        Returns: undefined
      }
      simular_endogamia: {
        Args: { p_hembra: string; p_macho: string }
        Returns: number
      }
      simular_endogamia_libro: {
        Args: { p_hembra: string; p_macho: string }
        Returns: number
      }
      solicitar_mejora_plan: {
        Args: { p_finca: string; p_periodo?: string; p_plan: string }
        Returns: undefined
      }
      solicitar_renovacion_plan: {
        Args: { p_finca: string; p_periodo?: string }
        Returns: undefined
      }
      telegram_chat_estado: {
        Args: { p_chat_id: number; p_estado: string }
        Returns: number
      }
      telegram_crear_codigo: { Args: { p_finca: string }; Returns: string }
      telegram_desvincular: { Args: { p_finca: string }; Returns: undefined }
      telegram_vincular: {
        Args: { p_chat_id: number; p_codigo: string }
        Returns: Json
      }
      traer_animales_libro: {
        Args: { p_chip: string; p_documento: string; p_finca: string }
        Returns: Json
      }
      ventas_detalle: {
        Args: {
          p_desde: string
          p_finca: string
          p_hasta: string
          p_linea?: string
        }
        Returns: {
          cantidad: number
          cobrado: boolean
          cobro_vence: string
          fecha: string
          linea: string
          origen: string
          origen_id: string
          producto: string
          tercero: string
          unidad: string
          valor: number
        }[]
      }
      ventas_pagina: {
        Args: {
          p_desde: string
          p_finca: string
          p_hasta: string
          p_limite?: number
          p_linea?: string
          p_salto?: number
        }
        Returns: {
          cantidad: number
          cobrado: boolean
          cobro_vence: string
          fecha: string
          linea: string
          origen: string
          origen_id: string
          producto: string
          tercero: string
          total: number
          unidad: string
          valor: number
        }[]
      }
      ventas_por_linea: {
        Args: { p_desde: string; p_finca: string; p_hasta: string }
        Returns: {
          linea: string
          movimientos: number
          por_cobrar: number
          total: number
          vencido: number
        }[]
      }
      veterinarios_finca: {
        Args: { p_finca: string }
        Returns: {
          id: string
          nombre: string
          tarjeta_profesional: string
        }[]
      }
      vincular_datos_federacion: {
        Args: { p_chip: string; p_documento: string; p_finca: string }
        Returns: Json
      }
    }
    Enums: {
      especie: "caprino" | "ovino"
      modulo_app:
        | "hato"
        | "genealogia"
        | "leche"
        | "carne"
        | "sanidad"
        | "reproduccion"
        | "nutricion"
        | "ambiente"
        | "contabilidad"
        | "ferias"
        | "corrales"
        | "proyecciones"
        | "novedades"
        | "inventario"
      rol_finca:
        | "propietario"
        | "administrador"
        | "ordenador"
        | "veterinario"
        | "contador"
      sexo_animal: "hembra" | "macho"
      vocacion_animal: "leche" | "carne" | "doble"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      especie: ["caprino", "ovino"],
      modulo_app: [
        "hato",
        "genealogia",
        "leche",
        "carne",
        "sanidad",
        "reproduccion",
        "nutricion",
        "ambiente",
        "contabilidad",
        "ferias",
        "corrales",
        "proyecciones",
        "novedades",
        "inventario",
      ],
      rol_finca: [
        "propietario",
        "administrador",
        "ordenador",
        "veterinario",
        "contador",
      ],
      sexo_animal: ["hembra", "macho"],
      vocacion_animal: ["leche", "carne", "doble"],
    },
  },
} as const
