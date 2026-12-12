// Tipos del esquema public (subconjunto que usa la app). Regenerar con el MCP/CLI de Supabase cuando crezca.

export type Especie = "caprino" | "ovino";
export type SexoAnimal = "hembra" | "macho";
export type Vocacion = "leche" | "carne" | "doble";
export type RolFinca = "propietario" | "administrador" | "ordenador" | "veterinario" | "contador";
export type ModuloApp =
  | "hato" | "genealogia" | "leche" | "carne" | "sanidad" | "reproduccion" | "nutricion" | "ambiente" | "contabilidad" | "ferias" | "corrales" | "proyecciones" | "novedades" | "inventario";
export type PlanId = "cria" | "hato" | "profesional" | "hacienda";
/** Tarifa de la finca: la estándar o la de afiliado a FEDEANCO (plan Hacienda por US$ 20). Solo la asigna la base al verificar la afiliación. */
export type Tarifa = "estandar" | "afiliado_fedeanco";
export type UsoMacho = "reproductor" | "carne";
export type Jornada = "manana" | "tarde" | "noche" | "unico";
export type TipoBaja = "venta" | "sacrificio" | "muerte" | "perdida";
export type MotivoBaja = "edad" | "partos" | "baja_produccion" | "sanidad" | "reproductivo" | "accidente" | "otro";

type Tabla<R, Req extends keyof R = never> = {
  Row: R;
  Insert: Pick<R, Req> & Partial<Omit<R, Req>>;
  Update: Partial<R>;
  Relationships: [];
};

export type Animal = {
  id: string;
  finca_id: string;
  /** El cargue de Excel que creó este animal (null si se registró a mano). */
  importacion_id: string | null;
  especie: Especie;
  numero_arete: string;
  nombre: string | null;
  sexo: SexoAnimal;
  raza_id: number | null;
  fecha_nacimiento: string | null;
  fecha_nacimiento_aprox: boolean;
  padre_id: string | null;
  madre_id: string | null;
  padre_externo: string | null;
  madre_externa: string | null;
  origen: string;
  tipo_parto_origen: number | null;
  peso_nacer_kg: number | null;
  /** Lo que costó el animal (compra o reposición), para medir la pérdida por saca y mortalidad. */
  valor_compra: number | null;
  /** Cuándo se compró (solo animales comprados); sin fecha, la compra cuenta el día en que se registró. */
  fecha_compra: string | null;
  lote_id: string | null;
  lote_ceba_id: string | null;
  /** Partos que ya había tenido antes de registrarlos aquí (nulo = no se sabe). */
  partos_previos: number | null;
  /** «Recordármelo después»: hasta esa fecha el animal no aparece como candidato a ceba. */
  ceba_pospuesto_hasta: string | null;
  vocacion: Vocacion;
  /** Solo machos: para qué es. `null` = por definir. */
  uso_macho: UsoMacho | null;
  /** Solo ovejas: «lana» o «pelo». `null` = la de su raza (ver `lib/esquila.ts`). */
  cobertura: Cobertura | null;
  /** Turnos en que se ordeña. `null` = sin programar (todos); lista vacía = no se ordeña por ahora. */
  turnos_ordeno: string[] | null;
  estado: string;
  fecha_baja: string | null;
  foto_path: string | null;
  notas: string | null;
  chip: string | null;
  color: string | null;
  rasgos: string | null;
  marcas: string | null;
  libro_id: string | null;
  client_request_id: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
};

export type Baja = {
  id: string;
  finca_id: string;
  animal_id: string;
  tipo: TipoBaja;
  motivo: MotivoBaja | null;
  fecha: string;
  destino: string | null;
  comprador: string | null;
  /** Quién compró, elegido de la lista de compradores. */
  tercero_id: string | null;
  /** Cuándo se cobró; nulo = por cobrar. */
  cobrado_en: string | null;
  cobro_vence: string | null;
  destino_consumo: boolean;
  peso_kg: number | null;
  valor: number | null;
  /** IVA opcional de la venta (el valor ya lo incluye). */
  iva_tarifa: number | null;
  iva_valor: number | null;
  guia_movilizacion: string | null;
  detalle: string | null;
  /** Identificador del envío (doble toque o registro sin señal): reenviar la misma baja no la duplica. */
  client_request_id: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type Finca = {
  id: string;
  nombre: string;
  departamento: string | null;
  municipio: string | null;
  /** País de la finca (ISO alfa-2, `geo_paises`): de él depende el catálogo de divisiones y cómo se llaman sus niveles. */
  pais: string;
  /** Códigos oficiales del primer y segundo nivel (departamento/municipio en CO, provincia/cantón en EC), de `geo_codigos`. */
  nivel1_codigo: string | null;
  nivel2_codigo: string | null;
  /** Los mismos códigos, solo Colombia; se quitarán cuando todo lea `nivel1_codigo` y `nivel2_codigo`. */
  departamento_dane: string | null;
  municipio_dane: string | null;
  vereda: string | null;
  /** Prefijo de la finca en la federación (el asignado u otro de los que pidió), opcional. */
  prefijo: string | null;
  latitud: number | null;
  longitud: number | null;
  especies: Especie[];
  proposito: Vocacion;
  umbral_endogamia: number;
  zona_horaria: string;
  /** Moneda de la finca (ISO 4217, de fábrica COP): con ella se escribe todo el dinero. Ver `lib/moneda.ts`. */
  moneda: string;
  plan: PlanId;
  tarifa: Tarifa;
  /** Último día pagado del plan (null: sin vencimiento registrado). */
  plan_vence_en: string | null;
  /** Cuándo se activó la finca. null = pendiente: una finca adicional espera la confirmación del pago y no deja registrar nada. */
  activada_en: string | null;
  /** Logo opcional (ruta en el bucket `logos-fincas`); se ve con `urlLogo`. */
  logo_path: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type SolicitudPlan = {
  id: string; finca: string; correo: string; nombre: string; plan_actual: PlanId; plan_nuevo: PlanId; periodo: "mensual" | "anual"; creada_en: string;
};

export type FilaSolicitudPlan = {
  id: string; finca_id: string; user_id: string; plan_actual: PlanId; plan_nuevo: PlanId; periodo: "mensual" | "anual";
  estado: "pendiente" | "activada" | "cancelada"; created_at: string; atendida_en: string | null;
};

/** Un pago confirmado por el superadmin (`admin_listar_pagos`). `se_puede_anular`: es el último pago vigente de su finca. */
export type FilaPagoAdmin = {
  id: string; finca_id: string | null; finca_nombre: string; propietario_email: string; plan: PlanId; plan_antes: PlanId; periodo: "mensual" | "anual";
  monto_usd: number | null; monto_cop: number | null; referencia: string | null; vence_despues: string; confirmado_por_email: string; created_at: string;
  anulado_en: string | null; anulado_por_email: string | null; motivo_anulacion: string | null; se_puede_anular: boolean; total: number;
};

/** Una línea de la bitácora del superadmin (`admin_listar_auditoria`). */
/** Una finca a fondo para el superadmin (`admin_ficha_finca`). */
export type FichaFinca = {
  finca: { id: string; nombre: string; departamento: string | null; municipio: string | null; vereda: string | null; creada_en: string; activada_en: string | null; plan: PlanId; plan_vence_en: string | null; estado: "vigente" | "por_vencer" | "gracia" | "bloqueada" | "pendiente"; numero_finca: number };
  propietario: { email: string; nombre: string; telefono: string; ultimo_ingreso: string | null; registrado_en: string; cuenta_pruebas: boolean } | null;
  uso: { animales_activos: number; miembros: number };
  pagos: Omit<FilaPagoAdmin, "total">[];
  solicitudes: { plan_actual: PlanId; plan_nuevo: PlanId; periodo: "mensual" | "anual"; estado: "pendiente" | "activada" | "cancelada"; created_at: string }[];
  bitacora: { id: number; actor_email: string; accion: string; detalle: Record<string, unknown>; created_at: string }[];
};

export type FilaAuditoriaAdmin = {
  id: number; actor_email: string; accion: string; finca_id: string | null; finca_nombre: string | null; detalle: Record<string, unknown>; created_at: string; total: number;
};

export type Perfil = {
  id: string;
  nombre: string | null;
  telefono: string | null;
  /** Datos personales de «Mis datos» (opcionales). */
  direccion: string | null;
  departamento: string | null;
  municipio: string | null;
  profesion: string | null;
  /** Dirección web, opcional. */
  url: string | null;
  finca_activa_id: string | null;
  libro_resuelto_en: string | null;
  /** Su código de referidos y, si llegó por el enlace de alguien, quién lo refirió. */
  codigo_referido: string | null;
  referido_por: string | null;
  /** Cuenta de pruebas: nunca se bloquea por vigencia (solo la cambia el superadmin). */
  exenta_vigencia: boolean;
  created_at: string;
  updated_at: string;
};

export type Miembro = { finca_id: string; user_id: string; rol: RolFinca; created_at: string };

export type Invitacion = {
  id: string;
  finca_id: string;
  email: string;
  rol: RolFinca;
  token: string;
  invitado_por: string | null;
  expira_en: string;
  aceptada_en: string | null;
  aceptada_por: string | null;
  created_at: string;
};

/** Lo que cubre a una oveja: las de lana se esquilan; las de pelo, no. */
export type Cobertura = "lana" | "pelo";
/** La de una raza ovina; «variable» = puede ser de lana o de pelo (se define en cada oveja). Las razas de cabras no la llevan. */
export type CoberturaRaza = Cobertura | "variable";
export type Raza = { id: number; especie: Especie; nombre: string; aptitud: Vocacion | null; cobertura: CoberturaRaza | null };

/** Una esquila: un evento de la finca con las ovejas esquiladas. Anulada = mal registrada, ya no cuenta. */
export type Esquila = {
  id: string;
  finca_id: string;
  fecha: string;
  esquilador: string | null;
  costo: number | null;
  notas: string | null;
  anulada_en: string | null;
  client_request_id: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};
/** Lo que lleva cada oveja esquilada en total (vista `v_esquila_animal`). */
export type EsquilaDeAnimal = { finca_id: string | null; animal_id: string | null; ultima_fecha: string | null; esquilas: number | null; vellon_total_kg: number | null };
export type EsquilaAnimal = { id: string; finca_id: string; esquila_id: string; animal_id: string; peso_vellon_kg: number | null; created_at: string; updated_at: string };

export type Ordeno = {
  id: string;
  finca_id: string;
  /** El cargue de Excel que trajo este ordeño (null si se registró a mano). */
  importacion_id: string | null;
  animal_id: string;
  lactancia_id: string | null;
  fecha: string;
  jornada: Jornada;
  litros: number;
  descartada: boolean;
  motivo_descarte: string | null;
  rcs_miles_ml: number | null;
  grasa_pct: number | null;
  proteina_pct: number | null;
  cmt: string | null;
  observaciones: string | null;
  client_request_id: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type Lactancia = {
  id: string;
  finca_id: string;
  animal_id: string;
  numero: number;
  fecha_parto: string;
  fecha_secado: string | null;
  parto_id: string | null;
  notas: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type ProduccionDiaria = {
  finca_id: string | null;
  animal_id: string | null;
  fecha: string | null;
  lactancia_id: string | null;
  litros_tanque: number | null;
  litros_descartados: number | null;
  litros_total: number | null;
  dias_en_leche: number | null;
};

export type LactanciaResumen = {
  lactancia_id: string | null;
  finca_id: string | null;
  animal_id: string | null;
  numero: number | null;
  fecha_parto: string | null;
  fecha_secado: string | null;
  dias_lactancia: number | null;
  dias_con_registro: number | null;
  litros_total: number | null;
  promedio_diario: number | null;
  pico_diario: number | null;
};

/** Una fila de `v_peso_animal`: el último pesaje de un animal activo, el anterior (para la ganancia diaria) y su última condición corporal. */
export type PesoAnimal = {
  finca_id: string;
  animal_id: string;
  ultima_fecha: string;
  ultimo_peso_kg: number;
  anterior_fecha: string | null;
  anterior_peso_kg: number | null;
  condicion_corporal: number | null;
  fecha_condicion: string | null;
  pesajes: number;
};

export type ServicioConParto = {
  id: string | null;
  finca_id: string | null;
  hembra_id: string | null;
  fecha: string | null;
  tipo: string | null;
  fecha_prevista_parto: string | null;
  gestacion_dias: number | null;
  macho_id: string | null;
  macho_externo: string | null;
  semen_lote: string | null;
  responsable: string | null;
  observaciones: string | null;
  client_request_id: string | null;
  created_by: string | null;
  created_at: string | null;
  updated_at: string | null;
};

export type Parto = {
  id: string;
  finca_id: string;
  madre_id: string;
  servicio_id: string | null;
  fecha: string;
  tipo: TipoParto;
  numero_crias: number;
  /** En una cesárea, las complicaciones quirúrgicas. */
  complicaciones: string | null;
  observaciones: string | null;
  /** Solo aborto: causa aparente. */
  causa_aborto: CausaAborto | null;
  /** Quién asistió (parto asistido, cesárea o aborto; el normal no lo lleva): el veterinario de la finca u otra persona. */
  asistido_por: string | null;
  /** Solo cesárea: protocolo posoperatorio y fármacos. */
  protocolo_posoperatorio: string | null;
  client_request_id: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type NivelFeria = "local" | "regional" | "nacional" | "internacional";
export type ResultadoFeria =
  | "gran_campeon" | "campeon" | "subcampeon" | "reservado_campeon" | "mejor_ejemplar" | "mencion_honor" | "participacion" | "otro";

/** Solicitud del criador para registrar un animal con una federación (FEDEANCO). Se comparte solo al quedar `aprobado`; la aprobación es definitiva. */
export type EstadoSolicitudFederacion = "solicitado" | "en_visita" | "con_observaciones" | "aprobado";
/** Lo que la propia cuenta puede leer de su afiliación a FEDEANCO (sin el tercero ni la ruta del comprobante). Ver `lib/afiliacion.ts`. */
export type AfiliacionFederacion = {
  id: string;
  user_id: string;
  finca_id: string | null;
  estado: "correo_pendiente" | "correo_verificado" | "pago_enviado" | "aprobada";
  motivo_rechazo: string | null;
  correo_verificado_en: string | null;
  pago_enviado_en: string | null;
  aprobada_en: string | null;
  /** Cuándo probó documento + microchip: desde ahí puede ver los datos que FEDEANCO tiene de ella y de su finca. */
  datos_verificados_en: string | null;
  created_at: string;
};
/** Un formulario de FEDEANCO del que se pueden pedir consecutivos (`mis_consecutivos`). `pendiente` = cantidad ya pedida sin aprobar. */
export type FormularioConsecutivo = { codigo: string; descripcion: string; observaciones: string | null; valor: number | null; disponibles: number; pendiente: number | null };
export type MisConsecutivos = {
  afiliado: boolean;
  formularios: FormularioConsecutivo[];
  solicitudes: { id: string; formulario: string; cantidad: number; valor_unitario: number | null; solicitada_en: string; aprobada_en: string | null; numeros: string[] | null; nota: string | null; con_soporte: boolean }[];
};

/** Consecutivos de FEDEANCO que necesita registrar a una cría y cuántos tiene disponibles (estado 0) el afiliado (`consecutivos_para_crg`). */
export type ConsecutivosCrg = { afiliado: boolean; requeridos: { codigo: string; disponibles: number; numeros: { id: number; numero: string }[] }[]; chips: { id: number; chip: string }[] };
/** Lo que FEDEANCO tiene de la persona y de sus criaderos (`datos_afiliado_federacion`); el criadero del libro genealógico va primero. */
export type ResumenEventos = { afiliado: boolean; nuevos: number };
export type DecisionEvento = "inscrito" | "no_interesa";
/** Un evento de FEDEANCO con la respuesta de la persona (`eventos_federacion`). */
export type EventoFederacion = { id: string; nombre: string; fecha: string | null; descripcion: string; lugar: string; imagen_ruta: string | null; decision: DecisionEvento | null; pasado: boolean };
export type DatosAfiliadoFederacion = {
  persona: {
    nombre?: string | null; telefonos?: string | null; direccion?: string | null; profesion?: string | null; departamento?: string | null; municipio?: string | null;
    /** Solo informativos (no se pueden cambiar): identificación, correo y fecha de ingreso a la federación. */
    documento_tipo?: string | null; documento?: string | null; correo?: string | null; url?: string | null; fecha_ingreso?: string | null;
  };
  prefijos: { prefijo: string | null; criadero: string | null; direccion: string | null; en_libro: boolean; asignado?: boolean; fecha_asignacion?: string | null; departamento: string | null; municipio: string | null }[];
};
export type FilaAfiliacionAdmin = {
  id: string;
  estado: "pago_enviado" | "aprobada";
  finca_id: string | null;
  finca_nombre: string | null;
  correo: string;
  tercero_nombre: string | null;
  comprobante_path: string | null;
  pago_enviado_en: string | null;
  aprobada_en: string | null;
  plan: string | null;
  tarifa: string | null;
};

export type FilaSoporteAfiliacionAdmin = { id: string; correo: string; nombre: string | null; estado: "enviado" | "aprobado" | "rechazado"; ruta: string; motivo_rechazo: string | null; created_at: string; revisado_en: string | null };

export type InventarioInicialAfiliado = {
  user_id: string; razas: number[]; cabras_hembras_cabretonas: number; cabras_adultas: number; cabros_reproductores: number; cabros_adultos: number; cabros_jovenes: number;
  ovejas_hembras_borregas: number; ovejas_adultas: number; carneros: number; borregos: number; created_at: string; updated_at: string;
};

export type SolicitudRegistroFederacion = {
  id: string;
  finca_id: string;
  animal_id: string;
  federacion: string;
  finalidad: string;
  version_politica: string | null;
  estado: EstadoSolicitudFederacion;
  solicitado_por: string;
  solicitado_en: string;
  chip: string | null;
  numero_registro: string | null;
  aprobado_en: string | null;
  created_at: string;
  updated_at: string;
  /** El nacimiento del que sale y los consecutivos usados (servicio, nacimiento A04 y CRG A05); solo los escribe `solicitar_crg`. */
  parto_id: string | null;
  formulario_servicio: "A01" | "A01a" | "A02" | "A03" | null;
  consecutivo_servicio_id: number | null;
  consecutivo_servicio_numero: string | null;
  consecutivo_nacimiento_id: number | null;
  consecutivo_nacimiento_numero: string | null;
  consecutivo_crg_id: number | null;
  consecutivo_crg_numero: string | null;
};

/** Una visita de verificación de la federación a un animal solicitado: qué observó y cuándo. Solo se agrega. */
export type VisitaRegistroFederacion = {
  id: string;
  solicitud_id: string;
  finca_id: string;
  resultado: "observaciones" | "aprobado";
  observaciones: string | null;
  verificador: string | null;
  visitado_en: string;
  created_at: string;
};

export type Feria = {
  id: string;
  finca_id: string;
  nombre: string;
  nivel: NivelFeria;
  departamento: string | null;
  municipio: string | null;
  /** País y códigos oficiales de dónde fue la feria (como en `Finca`). */
  pais: string;
  nivel1_codigo: string | null;
  nivel2_codigo: string | null;
  departamento_dane: string | null;
  municipio_dane: string | null;
  fecha_inicio: string;
  fecha_fin: string | null;
  organizador: string | null;
  notas: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type Participacion = {
  id: string;
  finca_id: string;
  feria_id: string;
  animal_id: string;
  categoria: string;
  resultado: ResultadoFeria;
  puesto: number | null;
  puntaje: number | null;
  premio_descripcion: string | null;
  premio_en_dinero: number | null;
  foto_path: string | null;
  observaciones: string | null;
  client_request_id: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type PalmaresAnimal = {
  finca_id: string | null;
  animal_id: string | null;
  participaciones: number | null;
  premios: number | null;
  campeonatos: number | null;
  mejor_puesto: number | null;
};

// ───────────────────────── Sanidad ─────────────────────────
export type TipoProducto = "vacuna" | "desparasitante" | "antibiotico" | "antiinflamatorio" | "vitamina" | "otro";
export type TipoEvento = "vacunacion" | "desparasitacion" | "tratamiento" | "cirugia" | "podologia" | "pediluvio" | "otro";
export type ViaAplicacion = "oral" | "subcutanea" | "intramuscular" | "intravenosa" | "topica" | "intramamaria" | "otra";
export type TipoPrueba = "cae" | "brucelosis" | "cmt" | "mastitis_cultivo" | "paratuberculosis" | "otra";
export type ResultadoPrueba = "negativo" | "positivo" | "sospechoso" | "pendiente";

export type ProductoVeterinario = {
  id: string;
  finca_id: string;
  /** El cargue de Excel que trajo este registro (null si se creó a mano). */
  importacion_id: string | null;
  nombre: string;
  tipo: TipoProducto;
  registro_ica: string | null;
  retiro_leche_dias: number;
  retiro_carne_dias: number;
  unidad_dosis: string | null;
  /** Inventario: cómo viene (frasco, caja…), cuánto trae en la unidad de la dosis y el stock mínimo que dispara el aviso. */
  presentacion: string | null;
  contenido_presentacion: number | null;
  stock_minimo: number | null;
  activo: boolean;
  created_at: string;
  updated_at: string;
};

/** Un conteo del inventario de medicamentos: la apertura (lo que había al empezar) o un ajuste con signo (conteo físico, vencido, pérdida…). */
export type InventarioMovimiento = {
  id: string;
  finca_id: string;
  /** El cargue de Excel que trajo este registro (null si se creó a mano). */
  importacion_id: string | null;
  producto_vet_id: string;
  tipo: "apertura" | "ajuste";
  fecha: string;
  cantidad: number;
  lote: string | null;
  vencimiento: string | null;
  motivo: "conteo" | "vencido" | "perdida" | "dano" | "otro" | null;
  observaciones: string | null;
  client_request_id: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

/** Un movimiento del inventario de alimento, siempre en kg: la apertura, un ajuste con signo o una salida (lo que se dio de comer). */
export type InventarioAlimentoMovimiento = {
  id: string;
  finca_id: string;
  /** El cargue de Excel que trajo este registro (null si se creó a mano). */
  importacion_id: string | null;
  producto_id: string;
  tipo: "apertura" | "ajuste" | "salida";
  fecha: string;
  cantidad: number;
  motivo: "conteo" | "perdida" | "dano" | "otro" | null;
  ubicacion_id: string | null;
  lote_id: string | null;
  observaciones: string | null;
  client_request_id: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type EventoSanitario = {
  id: string;
  finca_id: string;
  /** El cargue de Excel que trajo este evento (null si se registró a mano). */
  importacion_id: string | null;
  fecha: string;
  tipo: TipoEvento;
  producto_id: string | null;
  producto_nombre: string | null;
  lote_producto: string | null;
  fecha_vencimiento: string | null;
  dosis: number | null;
  unidad_dosis: string | null;
  via: ViaAplicacion | null;
  responsable: string | null;
  costo: number | null;
  retiro_leche_dias: number;
  retiro_carne_dias: number;
  fin_retiro_leche: string;
  fin_retiro_carne: string;
  diagnostico: string | null;
  observaciones: string | null;
  proxima_fecha: string | null;
  /** Lo propio de cada tipo (ver `lib/sanidad-campos.ts`). */
  categoria: string | null;
  motivo: string | null;
  etapa: string | null;
  dias_tratamiento: number | null;
  cojera: number | null;
  concentracion_pct: number | null;
  minutos: number | null;
  anestesia: string | null;
  client_request_id: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type EventoSanitarioAnimal = { evento_id: string; animal_id: string; finca_id: string };

export type PruebaSanitaria = {
  id: string;
  finca_id: string;
  animal_id: string;
  prueba: TipoPrueba;
  fecha: string;
  resultado: ResultadoPrueba;
  laboratorio: string | null;
  soporte_path: string | null;
  observaciones: string | null;
  client_request_id: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

// ───────────────────────── Costos y gastos ─────────────────────────
export type RubroGasto =
  | "concentrado" | "forraje" | "sales_suplementos" | "leche_maternizada"
  | "vacunas_desparasitantes" | "tratamientos" | "pruebas_laboratorio" | "podologia" | "bioseguridad"
  | "material_reproductivo" | "asistencia_veterinaria"
  | "identificacion" | "fletes"
  | "mano_obra" | "arriendo" | "servicios_publicos" | "combustible" | "mantenimiento" | "otros";
/** Un rubro de costo: los de un gasto y la compra de animales, que entra sola desde el valor de compra de cada animal. */
export type RubroCosto = RubroGasto | "compra_animales";
export type DestinoGasto = "finca" | "especie" | "ubicacion" | "lote" | "animal";

/** Un egreso del aprisco: qué se compró, a quién, cuánto, a quién se carga y si ya se pagó. */
export type Gasto = {
  id: string;
  finca_id: string;
  fecha: string;
  rubro: RubroGasto;
  descripcion: string;
  proveedor: string | null;
  /** Proveedor elegido de la lista; `proveedor` guarda su nombre para lo que se escribió antes. */
  tercero_id: string | null;
  /** Producto del catálogo de compras. Nulo en los gastos escritos a mano («otro»). */
  producto_id: string | null;
  /** Si es un medicamento o vacuna: de qué producto veterinario es, su lote y cuándo vence (lo elige el veterinario al aplicarlo). */
  producto_vet_id: string | null;
  lote_producto: string | null;
  lote_vencimiento: string | null;
  cantidad: number | null;
  unidad: string | null;
  monto: number;
  /** IVA opcional: el porcentaje que escribió la persona y, derivado por la base, la parte del monto que es IVA (el monto ya lo incluye). */
  iva_tarifa: number | null;
  iva_valor: number | null;
  destino_tipo: DestinoGasto;
  especie: Especie | null;
  ubicacion_id: string | null;
  lote_id: string | null;
  animal_id: string | null;
  vence: string | null;
  pagado_en: string | null;
  soporte_path: string | null;
  observaciones: string | null;
  client_request_id: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};
/** De dónde viene una línea de costo: un gasto registrado, el costo de un tratamiento (Sanidad), el del alimento de un lote (Ceba) o la compra de un animal. */
export type OrigenCosto = "gasto" | "sanidad" | "ceba" | "compra" | "nomina";
export type CostoLinea = {
  origen: OrigenCosto;
  origen_id: string;
  fecha: string;
  rubro: RubroCosto;
  descripcion: string;
  proveedor: string | null;
  monto: number;
  destino_tipo: DestinoGasto | "evento" | "adquisicion";
  especie: string | null;
  ubicacion_id: string | null;
  lote_id: string | null;
  animal_id: string | null;
  pagado: boolean;
  vence: string | null;
};

// ───────────────────────── Catálogos y ventas ─────────────────────────
export type TipoTercero = "proveedor" | "comprador" | "ambos";
/** A quién se le compra o a quién se le vende. Se crea una vez y se elige siempre. */
export type Tercero = { id: string; finca_id: string; nombre: string; tipo: TipoTercero; activo: boolean; created_at: string; updated_at: string };

export type LineaVenta = "leche" | "animales" | "carne" | "derivados" | "subproductos" | "otros";
export type TipoCatalogo = "compra" | "venta";
/** Algo que se compra (con su rubro) o se vende (con su línea), con su unidad y el último precio. */
export type Producto = {
  id: string;
  finca_id: string;
  /** El cargue de Excel que trajo este registro (null si se creó a mano). */
  importacion_id: string | null;
  clave: string | null;
  tipo: TipoCatalogo;
  nombre: string;
  rubro: Exclude<RubroGasto, "mano_obra"> | null;
  linea: LineaVenta | null;
  unidad: string | null;
  /** Alimento: cuánto pesa cada unidad en que se compra (un bulto, una paca), para pasar lo comprado a kg. */
  kg_por_unidad: number | null;
  precio_habitual: number | null;
  automatico: boolean;
  activo: boolean;
  orden: number;
  created_at: string;
  updated_at: string;
};

/** Una venta registrada a mano (carne, queso, abono…). La leche y los animales vendidos entran solos desde Leche y desde la baja. */
export type Venta = {
  id: string;
  finca_id: string;
  fecha: string;
  producto_id: string;
  cantidad: number;
  unidad: string | null;
  precio_unitario: number;
  /** Generada por la base: cantidad × precio. */
  valor_total: number;
  /** IVA opcional: porcentaje escrito y parte del total que es IVA (el total ya lo incluye). */
  iva_tarifa: number | null;
  iva_valor: number | null;
  tercero_id: string | null;
  cobrado_en: string | null;
  cobro_vence: string | null;
  observaciones: string | null;
  client_request_id: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};
/** Cómo está vinculada una persona: contrato de trabajo (lleva factor prestacional) o prestación de servicios (se exige el PILA). */
export type Vinculacion = "laboral" | "servicios";
export type FormaPago = "mensual" | "jornal" | "por_servicio";
/** Una persona que trabaja en la finca. */
export type Persona = {
  id: string;
  finca_id: string;
  nombre: string;
  cargo: string | null;
  vinculacion: Vinculacion;
  forma_pago: FormaPago;
  /** Salario mensual, valor del jornal u honorario por servicio, según la forma de pago. */
  valor_base: number;
  fecha_ingreso: string | null;
  fecha_retiro: string | null;
  activo: boolean;
  observaciones: string | null;
  /** Con qué correo se invitó a la app y qué rol de acceso tiene; nulos si trabaja en la finca pero no usa la app. */
  correo: string | null;
  rol: Exclude<RolFinca, "propietario"> | null;
  /** Datos propios de su perfil (ver `lib/perfil-personal.ts`): solo se llena lo que corresponde. */
  telefono: string | null;
  experiencia_anios: number | null;
  formacion: string | null;
  tarjeta_profesional: string | null;
  tipo_contador: string | null;
  especialidades: string[];
  acreditaciones: string | null;
  turno_ordeno: string | null;
  tipo_ordeno: string | null;
  curso_manipulacion: boolean | null;
  curso_manipulacion_vence: string | null;
  labor_principal: string | null;
  /** Se ofrece como veterinario de la finca al registrar un procedimiento (tenga o no acceso a la app). */
  es_veterinario: boolean;
  created_at: string;
  updated_at: string;
};
/** Un pago al personal. `valor_pago` y `costo_total` los genera la base; `factor` lo fija un disparador al registrarlo. */
export type PagoPersonal = {
  id: string;
  finca_id: string;
  personal_id: string;
  fecha: string;
  periodo_desde: string | null;
  periodo_hasta: string | null;
  cantidad: number;
  valor_base: number;
  factor: number;
  valor_pago: number;
  costo_total: number;
  pagado_en: string | null;
  soporte_pila: string | null;
  observaciones: string | null;
  client_request_id: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};
/** De dónde viene una línea de venta: una venta registrada, la leche despachada o un animal vendido o sacrificado. */
export type OrigenVenta = "venta" | "leche" | "animal";
export type VentaLinea = {
  origen: OrigenVenta;
  origen_id: string;
  fecha: string;
  linea: LineaVenta;
  producto: string;
  cantidad: number;
  unidad: string | null;
  valor: number;
  tercero: string | null;
  cobrado: boolean;
  cobro_vence: string | null;
};

/** Una evaluación FAMACHA: el color de la mucosa del ojo (1 a 5) de un animal en una fecha. */
export type EvaluacionFamacha = {
  id: string;
  finca_id: string;
  animal_id: string;
  fecha: string;
  puntaje: number;
  observaciones: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};
/** La última evaluación FAMACHA de un animal activo y cuándo se le desparasitó desde entonces (vista `v_famacha_animal`). */
export type FamachaAnimal = { animal_id: string; finca_id: string; evaluacion_id: string; ultima_fecha: string; puntaje: number; desparasitado_en: string | null };

/** Una novedad: un aviso informativo (solo por selección). «Comprar» llega al administrador; «Aplicar dosis» (sobre un animal), al veterinario; el propietario atiende ambas. */
export type Novedad = {
  id: string;
  finca_id: string;
  /** Nulo en una novedad de compra (no es de un animal). */
  animal_id: string | null;
  tipo: "compra" | "aplicacion" | "prueba" | "coprologico" | "famacha";
  fecha: string;
  /** Si es una compra: el grupo del catálogo de Compras y el producto elegido (o solo el grupo, con «Otro producto» en las observaciones). */
  grupo_compra: "alimentacion" | "sanidad" | "reproduccion" | "logistica" | "operacion" | null;
  compra_producto_id: string | null;
  compra_producto_nombre: string | null;
  /** Si es una aplicación: qué se hizo (vacunación, desparasitación…) y sus opciones, como en «Registrar una aplicación». */
  tipo_evento: TipoEvento | null;
  categoria: string | null;
  etapa: string | null;
  motivo: string | null;
  cojera: number | null;
  anestesia: string | null;
  /** La única entrada de texto de una novedad. */
  observaciones: string | null;
  /** Solo en las novedades anteriores (tipo de producto). */
  categoria_producto: TipoProducto | null;
  producto_id: string | null;
  producto_nombre: string | null;
  via: ViaAplicacion | null;
  lote: string | null;
  prueba: TipoPrueba | null;
  resultado_prueba: ResultadoPrueba | null;
  tipo_muestra: "limpia" | "contaminada" | null;
  puntaje: number | null;
  enviada_por_nombre: string;
  estado: "nueva" | "vista" | "atendida";
  revisada_por: string | null;
  revisada_en: string | null;
  client_request_id: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

/** Un examen coprológico: huevos por gramo (HPG) y ooquistes por gramo (OPG) de un animal en una fecha. */
export type ExamenCoprologico = {
  id: string;
  finca_id: string;
  animal_id: string;
  fecha: string;
  momento: "diagnostico" | "antes" | "despues";
  /** La desparasitación a la que pertenece un examen de «antes» o «después». */
  evento_id: string | null;
  tecnica: "mcmaster" | "mini_flotac" | "flotacion" | "otra";
  hpg: number | null;
  opg: number | null;
  otros_parasitos: string[];
  laboratorio: string | null;
  /** Cómo se recogió: directo del animal (limpia) o del piso (contaminada). Nulo en los exámenes anteriores. */
  tipo_muestra: "limpia" | "contaminada" | null;
  /** Quién tomó la muestra: el veterinario de la finca u otra persona. */
  tomada_por: string | null;
  observaciones: string | null;
  client_request_id: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};
/** El último examen coprológico de diagnóstico de un animal activo y cuándo se le desparasitó desde entonces (vista `v_coprologico_animal`). */
export type CoprologicoAnimal = { animal_id: string; finca_id: string; examen_id: string; ultima_fecha: string; hpg: number | null; opg: number | null; desparasitado_en: string | null };

/** Un evento con cuántos animales lo recibieron (vista `v_eventos_sanitarios`). */
export type EventoResumen = {
  id: string | null;
  finca_id: string | null;
  fecha: string | null;
  tipo: TipoEvento | null;
  producto_id: string | null;
  producto_nombre: string | null;
  dosis: number | null;
  unidad_dosis: string | null;
  retiro_leche_dias: number | null;
  retiro_carne_dias: number | null;
  fin_retiro_leche: string | null;
  fin_retiro_carne: string | null;
  proxima_fecha: string | null;
  responsable: string | null;
  diagnostico: string | null;
  created_at: string | null;
  animales: number | null;
  primer_animal_id: string | null;
  primer_animal: string | null;
  lote_producto: string | null;
};

/** Un evento visto desde un animal (vista `v_eventos_animal`). */
export type EventoDeAnimal = {
  animal_id: string | null;
  id: string | null;
  finca_id: string | null;
  fecha: string | null;
  tipo: TipoEvento | null;
  producto_nombre: string | null;
  dosis: number | null;
  unidad_dosis: string | null;
  retiro_leche_dias: number | null;
  retiro_carne_dias: number | null;
  fin_retiro_leche: string | null;
  fin_retiro_carne: string | null;
  proxima_fecha: string | null;
  diagnostico: string | null;
  created_at: string | null;
  lote_producto: string | null;
};

/** Próxima dosis de un animal que aún no se ha aplicado (vista `v_sanidad_pendiente`). */
// ───────────────────────── Corrales, instalaciones y rotación ─────────────────────────
export type TipoUbicacion = "corral" | "potrero";
export type UsoUbicacion = "general" | "ordeno" | "maternidad" | "crias" | "cuarentena" | "alta_produccion" | "secas" | "reproductoras" | "ceba" | "reemplazos";
export type PisoUbicacion = "elevado" | "emparrillado" | "tierra" | "cemento" | "pasto" | "otro";
export type MotivoMovimiento = "ingreso" | "traslado" | "rotacion" | "cuarentena" | "maternidad" | "otro";
export type EstadoUbicacion = "ocupado" | "vacio" | "debe_salir" | "descanso" | "listo";

/** Un corral (bajo techo) o un potrero (pastoreo) de la finca. */
export type Ubicacion = {
  id: string;
  finca_id: string;
  /** El cargue de Excel que trajo este registro (null si se creó a mano). */
  importacion_id: string | null;
  tipo: TipoUbicacion;
  nombre: string;
  uso: UsoUbicacion;
  capacidad: number | null;
  area_m2: number | null;
  piso: PisoUbicacion | null;
  agua: boolean;
  dias_ocupacion_max: number;
  dias_descanso_min: number;
  activa: boolean;
  observaciones: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};
/** Una ubicación con sus ocupantes y su estado de ocupación o de rotación (vista `v_ubicaciones`). */
export type UbicacionVista = Omit<Ubicacion, "importacion_id"> & {
  ocupantes: number;
  ocupado_desde: string | null;
  ultimo_retiro: string | null;
  dias_ocupacion: number | null;
  dias_descanso: number | null;
  hacinada: boolean;
  estado: EstadoUbicacion;
};
export type MovimientoAnimal = {
  id: string;
  finca_id: string;
  animal_id: string;
  ubicacion_id: string;
  desde: string;
  hasta: string | null;
  motivo: MotivoMovimiento;
  observaciones: string | null;
  created_by: string | null;
  created_at: string;
};
export type CuarentenaAlerta = { finca_id: string; animal_id: string; situacion: "en_cuarentena" | "falta_cuarentena"; desde: string; dias: number; ubicacion_id: string | null };

/** Una programación sanitaria: qué se va a aplicar, cuándo y a cuántos animales (el estado se calcula en la vista). */
export type ProgramaSanitario = {
  id: string;
  finca_id: string;
  tipo: TipoEvento;
  fecha_programada: string;
  producto_id: string | null;
  producto_nombre: string | null;
  dosis: number | null;
  unidad_dosis: string | null;
  via: ViaAplicacion | null;
  retiro_leche_dias: number;
  retiro_carne_dias: number;
  observaciones: string | null;
  cancelado_en: string | null;
  client_request_id: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};
export type EstadoPrograma = "abierto" | "completado" | "cancelado";
export type ProgramaSanitarioResumen = ProgramaSanitario & { animales: number; aplicados: number; estado: EstadoPrograma };
export type ProgramaSanitarioAnimal = { programa_id: string; animal_id: string; finca_id: string; evento_id: string | null };

export type SanidadPendiente = {
  finca_id: string | null;
  animal_id: string | null;
  evento_id: string | null;
  tipo: TipoEvento | null;
  producto_id: string | null;
  producto_nombre: string | null;
  proxima_fecha: string | null;
};

export type PalmaresFinca = {
  finca_id: string | null;
  participaciones: number | null;
  premios: number | null;
  campeonatos: number | null;
  dinero: number | null;
  animales_premiados: number | null;
};

export type LibroAnimal = {
  id: string;
  entidad: string;
  numero_registro: string;
  chip: string;
  nombre: string;
  prefijo: string | null;
  especie: Especie;
  sexo: SexoAnimal;
  raza_id: number | null;
  composicion: string | null;
  libro: string | null;
  concepcion: string | null;
  fecha_nacimiento: string | null;
  fecha_solicitud: string | null;
  color: string | null;
  rasgos: string | null;
  marcas: string | null;
  puntaje_fundador: number | null;
  padre_id: string | null;
  madre_id: string | null;
  padre_chip_origen: string | null;
  madre_chip_origen: string | null;
  criadero: string | null;
  departamento_dane: string | null;
  municipio_dane: string | null;
  estado: "vivo" | "baja";
  fecha_baja: string | null;
  observaciones: string | null;
  notas_importacion: string[];
  /** Consecutivo del formulario de servicio (A01 u otro de monta). */
  consecutivo_servicio: string | null;
};

export type EstadoReclamo = "pendiente" | "aprobada" | "rechazada" | "cancelada";

export type SolicitudReclamo = {
  id: string;
  finca_id: string;
  titular_id: string;
  solicitante_id: string;
  estado: EstadoReclamo;
  mensaje: string | null;
  animales_disponibles: number;
  animales_importados: number | null;
  motivo_rechazo: string | null;
  resuelta_por: string | null;
  resuelta_en: string | null;
  created_at: string;
  updated_at: string;
};

/** Un cargue de animales desde Excel (`importar_animales`): qué creó y qué cambió, para poder deshacerlo. */
export type Importacion = {
  id: string;
  finca_id: string;
  tipo: "animales" | "pesajes" | "ordenos" | "sanidad" | "corrales" | "medicamentos" | "alimento";
  archivo: string | null;
  modo: "nuevos" | "completar" | "corregir";
  creados: number;
  actualizados: number;
  omitidos: number;
  cambios: NonNullable<import("@/lib/database.types").Json>;
  estado: "aplicada" | "deshecha";
  created_by: string | null;
  created_at: string;
  deshecha_en: string | null;
  deshecha_por: string | null;
  /** Une los tramos de un mismo archivo grande (se carga de 500 en 500). */
  grupo: string | null;
  orden: number;
};

export type ReclamoAdmin = {
  id: string;
  estado: EstadoReclamo;
  creada_en: string;
  finca_id: string;
  finca_nombre: string;
  solicitante_nombre: string;
  solicitante_email: string;
  documento_tipo: string;
  documento_ultimos4: string;
  persona_juridica: boolean;
  animales_total: number;
  animales_vivos: number;
  criaderos: string[];
  mensaje: string | null;
  motivo_rechazo: string | null;
};

export type RespuestaTraer =
  | { encontrado: false }
  | { encontrado: true; importados: number; padres_enlazados?: number; madres_enlazadas?: number };

// ───────────────────────── Leche: calidad, frío, despachos y equipo ─────────────────────────
export type MomentoFrio = "tras_ordeno" | "almacenada" | "despacho";
export type DestinoLeche = "industria" | "queseria" | "venta_directa" | "otro";
export type ResiduosAntibioticos = "negativo" | "positivo";
export type TipoMantenimiento = "lavado_alcalino" | "lavado_acido" | "presion_vacio" | "pulsadores" | "revision" | "otro";

export type AnalisisLeche = {
  id: string;
  finca_id: string;
  /** Nulo cuando el análisis es de la leche mezclada (tanque o lote). */
  animal_id: string | null;
  muestra: string | null;
  fecha: string;
  grasa_pct: number | null;
  proteina_pct: number | null;
  rcs_miles_ml: number | null;
  solidos_totales_pct: number | null;
  lactosa_pct: number | null;
  /** Punto de congelación en °C (siempre negativo): la leche pura congela hacia -0,530 a -0,550. */
  crioscopia_c: number | null;
  residuos_antibioticos: ResiduosAntibioticos | null;
  /** Ruta del documento con los resultados (bucket «soportes»). */
  soporte_path: string | null;
  laboratorio: string | null;
  observaciones: string | null;
  client_request_id: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

/** Lo que exponen las vistas «último análisis» (sin cristoscopia, residuos, sólidos, lactosa ni soporte). */
export type AnalisisLecheTanque = Omit<AnalisisLeche, "solidos_totales_pct" | "lactosa_pct" | "crioscopia_c" | "residuos_antibioticos" | "soporte_path">;

export type ControlFrio = {
  id: string;
  finca_id: string;
  fecha: string;
  hora: string | null;
  momento: MomentoFrio;
  temperatura_c: number;
  equipo: string | null;
  observaciones: string | null;
  client_request_id: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type DespachoLeche = {
  id: string;
  finca_id: string;
  fecha: string;
  litros: number;
  destino_tipo: DestinoLeche;
  comprador: string | null;
  /** Quién compró, elegido de la lista de compradores. */
  tercero_id: string | null;
  /** Cuándo se cobró; nulo = por cobrar. */
  cobrado_en: string | null;
  cobro_vence: string | null;
  tanque: string | null;
  guia: string | null;
  precio_litro: number | null;
  /** Generada por la base: litros × precio por litro. */
  valor_total: number | null;
  /** IVA opcional: porcentaje escrito y parte del valor que es IVA (el valor ya lo incluye). */
  iva_tarifa: number | null;
  iva_valor: number | null;
  temperatura_c: number | null;
  observaciones: string | null;
  client_request_id: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type MantenimientoOrdeno = {
  id: string;
  finca_id: string;
  fecha: string;
  tipo: TipoMantenimiento;
  equipo: string | null;
  presion_kpa: number | null;
  responsable: string | null;
  proxima_fecha: string | null;
  observaciones: string | null;
  client_request_id: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

// ───────────────────────── Carne: pesajes, lotes de ceba y consumo ─────────────────────────
export type TipoPesaje = "destete" | "control" | "pre_beneficio";

export type LoteCeba = {
  id: string;
  finca_id: string;
  nombre: string;
  fecha_inicio: string;
  peso_meta_kg: number | null;
  cerrado_en: string | null;
  observaciones: string | null;
  client_request_id: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type Pesaje = {
  id: string;
  finca_id: string;
  /** El cargue de Excel que trajo este peso (null si se registró a mano). */
  importacion_id: string | null;
  animal_id: string;
  fecha: string;
  peso_kg: number;
  /** Condición corporal (1 a 5, de medio en medio). Se anota al pesar. */
  condicion_corporal: number | null;
  tipo: TipoPesaje;
  observaciones: string | null;
  client_request_id: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type ConsumoLote = {
  id: string;
  finca_id: string;
  lote_id: string;
  fecha: string;
  kg_alimento: number;
  alimento: string | null;
  producto_id: string | null;
  costo: number | null;
  observaciones: string | null;
  client_request_id: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

/** Una fila de `ceba_animales`: pesos y ganancia diaria (g/día) de un animal. */
export type CebaAnimal = {
  animal_id: string;
  lote_id: string | null;
  n_pesajes: number;
  peso_primero: number | null;
  fecha_primero: string | null;
  peso_ultimo: number | null;
  fecha_ultimo: string | null;
  gdp_total_g: number | null;
  gdp_reciente_g: number | null;
};

/** Una fila de `ceba_lotes`: lo que lleva un lote de ceba. */
export type CebaLote = {
  lote_id: string;
  animales: number;
  pesados: number;
  peso_promedio: number | null;
  gdp_g: number | null;
  kg_ganados: number;
  kg_alimento: number;
  costo_alimento: number;
  listos: number;
};

/** Las reglas de ceba de una especie (`reglas_ceba_efectivas`): las de la finca o, si no guardó nada, las sugeridas. */
export type ReglaCeba = {
  especie: Especie;
  hembra_partos_proxima: number;
  hembra_partos_toca: number;
  hembra_meses_proxima: number;
  hembra_meses_toca: number;
  macho_meses_proxima: number;
  macho_meses_toca: number;
  reproductor_meses_viejo: number;
  dias_entre_pesajes: number;
  hembra_dias_entre_pesajes: number;
  personalizada: boolean;
};

export type NivelCeba = "proxima" | "toca";
export type MotivoCeba = "partos" | "edad" | "definir_uso" | "reproductor_viejo" | "carne_sin_lote";
export type AdvertenciaCeba = "gestante" | "probable_gestante" | "lactancia" | "retiro_carne" | "sin_pesar";

/** Una fila de `candidatos_ceba`: un animal que conviene pasar a ceba (o que está por llegar a ese punto) y por qué. */
export type CandidatoCeba = {
  animal_id: string;
  sexo: SexoAnimal;
  especie: Especie;
  edad_meses: number | null;
  partos_totales: number | null;
  uso_macho: UsoMacho | null;
  nivel: NivelCeba;
  motivos: MotivoCeba[];
  advertencias: AdvertenciaCeba[];
  estado_repro: EstadoRepro | null;
  en_lactancia: boolean;
  retiro_carne_hasta: string | null;
  peso_ultimo: number | null;
  fecha_ultimo_peso: string | null;
  gdp_reciente_g: number | null;
};

// ───────────────────────── Carne: canales (rendimiento) ─────────────────────────
export type Conformacion = "E" | "U" | "R" | "O" | "P";
export type GrasaVisceral = "baja" | "media" | "alta";

export type Canal = {
  id: string;
  finca_id: string;
  animal_id: string;
  /** Siempre «sacrificio»: la canal es de un animal con baja por sacrificio. La pone la base. */
  tipo_baja: string;
  fecha: string;
  peso_vivo_kg: number | null;
  peso_canal_caliente_kg: number;
  peso_canal_fria_kg: number | null;
  conformacion: Conformacion | null;
  engrasamiento: number | null;
  grasa_dorsal_mm: number | null;
  grasa_visceral: GrasaVisceral | null;
  planta: string | null;
  observaciones: string | null;
  client_request_id: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

/** Una fila de `v_canales`: la canal con su rendimiento (canal ÷ peso vivo) y la merma de oreo, calculados por la base. */
export type CanalVista = Canal & {
  rendimiento_caliente_pct: number | null;
  rendimiento_frio_pct: number | null;
  merma_oreo_pct: number | null;
};

export type CanalesResumen = {
  n: number;
  peso_caliente_prom: number | null;
  rendimiento_caliente_prom: number | null;
  rendimiento_frio_prom: number | null;
  merma_prom: number | null;
};

// ───────────────────────── Controles de calidad (con constancia) ─────────────────────────
export type TipoControl = "residuos_antibioticos" | "crioscopia" | "composicion" | "celulas_somaticas" | "condicion_corporal" | "inspeccion_postmortem";
export type EstadoControl = "realizado" | "no_realizado";
export type ResultadoControl = "conforme" | "no_conforme";

export type ControlCalidad = {
  id: string;
  finca_id: string;
  /** Un control es de un despacho de leche o de un animal que sale para consumo (uno de los dos). */
  despacho_id: string | null;
  animal_id: string | null;
  tipo: TipoControl;
  estado: EstadoControl;
  analisis_id: string | null;
  fecha: string | null;
  resultado: ResultadoControl | null;
  /** Condición corporal, de 1 a 5. */
  valor: number | null;
  detalle: string | null;
  motivo: string | null;
  soporte_path: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

// ───────────────────────── Reproducción: servicios, gestación, partos y crías ─────────────────────────
export type TipoServicio = "monta_natural" | "inseminacion" | "transferencia_embrionaria";
export type TecnicaInseminacion = "cervical" | "transcervical" | "laparoscopica";
export type TipoTransferencia = "fresco" | "vitrificado" | "congelado";
export type MetodoDiagnostico = "ecografia" | "palpacion" | "otro";
export type ResultadoDiagnostico = "gestante" | "vacia" | "dudoso";
export type ViabilidadFetal = "latido" | "sin_actividad";
export type IndicadorPalpacion = "ausencia_celo" | "retorno_celo" | "llenado_uterino" | "revision_manual";
export type TipoParto = "normal" | "asistido" | "cesarea" | "aborto";
export type CausaAborto = "infecciosa" | "nutricional" | "traumatica" | "toxica" | "desconocida";
/** Dónde está una hembra en su ciclo: sin datos, vacía, servida (esperando diagnóstico) o gestante. */
export type EstadoRepro = "sin_datos" | "vacia" | "servida" | "gestante";

export type Servicio = {
  id: string;
  finca_id: string;
  hembra_id: string;
  fecha: string;
  tipo: TipoServicio;
  macho_id: string | null;
  macho_externo: string | null;
  semen_lote: string | null;
  tecnica_inseminacion: TecnicaInseminacion | null;
  tipo_transferencia: TipoTransferencia | null;
  embrion_codigo: string | null;
  madre_genetica_id: string | null;
  madre_genetica_externa: string | null;
  responsable: string | null;
  observaciones: string | null;
  client_request_id: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type DiagnosticoGestacion = {
  id: string;
  finca_id: string;
  hembra_id: string;
  servicio_id: string | null;
  fecha: string;
  metodo: MetodoDiagnostico;
  resultado: ResultadoDiagnostico;
  /** Ecografía: días de gestación que estimó el ecografista, fetos vistos y si tienen latido. */
  dias_gestacion: number | null;
  num_fetos: number | null;
  viabilidad_fetal: ViabilidadFetal | null;
  /** Palpación: qué indicó la preñez (o su ausencia) y la condición corporal del momento. */
  indicador_palpacion: IndicadorPalpacion | null;
  condicion_corporal: number | null;
  /** Otro método: prueba o kit usado y su resultado. */
  prueba_nombre: string | null;
  prueba_resultado: string | null;
  /** Quién hizo el diagnóstico (el veterinario de la finca o quien lo hizo). */
  responsable: string | null;
  observaciones: string | null;
  /** Identificador del envío (registro sin señal): reenviar el mismo diagnóstico no lo duplica. */
  client_request_id: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type Cria = {
  id: string;
  finca_id: string;
  parto_id: string;
  animal_id: string | null;
  sexo: SexoAnimal | null;
  peso_nacer_kg: number | null;
  vivo: boolean;
  notas: string | null;
  created_at: string;
  updated_at: string;
  /** Consecutivo del servicio (A01, A01a, A02 o A03) y su formulario; los pone la solicitud del CRG. */
  consecutivo_servicio_numero: string | null;
  formulario_servicio: "A01" | "A01a" | "A02" | "A03" | null;
  formulario_servicio_nombre: string | null;
};

/** Una fila de `v_repro_hembras`: el estado reproductivo de una hembra activa y sus partos (calculados por la base). */
export type ReproHembra = {
  animal_id: string;
  finca_id: string;
  especie: Especie;
  ultimo_parto: string | null;
  partos_registrados: number;
  partos_previos: number | null;
  /** Partos previos + los registrados aquí. Nulo si no se sabe cuántos tuvo antes. */
  partos_totales: number | null;
  servicio_id: string | null;
  ultimo_servicio: string | null;
  fecha_prevista_parto: string | null;
  diagnostico: ResultadoDiagnostico | null;
  fecha_diagnostico: string | null;
  estado: EstadoRepro;
  en_lactancia: boolean;
  /** Empadre abierto en el que está la hembra (nulo si no está en ninguno). */
  empadronamiento_id: string | null;
  empadronamiento_nombre: string | null;
  empadronamiento_macho_id: string | null;
};

/** Un empadre (temporada de monta) con sus conteos: `v_empadronamientos`. */
export type Empadronamiento = {
  id: string;
  finca_id: string;
  especie: Especie;
  nombre: string;
  fecha_inicio: string;
  fecha_fin_prevista: string;
  /** Fecha de cierre real; nulo mientras siga abierto. */
  cerrado_en: string | null;
  /** Fecha desde la que se contó la gestación al cerrar. */
  fecha_base: string | null;
  edad_min_meses: number;
  peso_min_kg: number;
  cc_min: number;
  observaciones: string | null;
  client_request_id: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  machos: number;
  hembras: number;
  excepciones: number;
  /** Hembras por semental que fijó la temporada (nulo = el recomendado según especie y edad). */
  hembras_por_macho: number | null;
};

/** `num_hembras`: cuántas hembras tendrá este semental en la temporada (tope exacto); nulo solo en filas antiguas. */
export type EmpadronamientoMacho = {
  finca_id: string;
  empadronamiento_id: string;
  /** El animal del hato o, si `externo`, el id del semental de otro hato (`sementales_externos`). */
  macho_id: string;
  num_hembras: number | null;
  externo: boolean;
  created_by: string | null;
  created_at: string;
};

/** Un semental prestado por otro hato para una temporada de monta: sus datos y las condiciones del préstamo. */
export type SementalExterno = {
  id: string;
  finca_id: string;
  especie: Especie;
  /** Chip o identificación del animal. */
  chip: string;
  nombre: string;
  hato_origen: string;
  propietario: string | null;
  telefono: string | null;
  /** La raza sale de `razas` y va ligada a la especie del semental. */
  raza_id: number;
  /** Texto libre antiguo; la raza vigente es `raza_id`. */
  raza: string | null;
  fecha_nacimiento: string | null;
  prestamo_desde: string;
  prestamo_hasta: string;
  sanidad: string | null;
  condiciones: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type EmpadronamientoHembra = {
  id: string;
  finca_id: string;
  empadronamiento_id: string;
  hembra_id: string;
  macho_id: string;
  /** Endogamia de la pareja cuando se asignó. */
  endogamia: number;
  /** Se asignó aunque la pareja llegaba al umbral. */
  excepcion: boolean;
  created_by: string | null;
  created_at: string;
};

export type CriterioEmp = "ok" | "no" | "sin_dato";

/** Una hembra que podría entrar al empadre (`empadronamiento_candidatas`): sus datos y si cumple cada criterio. */
export type CandidataEmp = {
  animal_id: string;
  numero_arete: string;
  nombre: string | null;
  edad_meses: number | null;
  peso_kg: number | null;
  fecha_peso: string | null;
  cc: number | null;
  fecha_cc: string | null;
  estado_repro: EstadoRepro | null;
  otro_lote: string | null;
  edad_ok: CriterioEmp;
  peso_ok: CriterioEmp;
  cc_ok: CriterioEmp;
};

export type { AncestroEndogamia } from "@/lib/endogamia";
import type { AncestroEndogamia } from "@/lib/endogamia";
import type { AjustesEspecie, AjustesFinca } from "@/lib/ajustes";
import type { EstadoBot, FichaContactoBot, FilaContactoBot, MensajeBot, ReservaBot, ResumenBot } from "@/lib/asistente/crm";

export type TelegramVinculo = {
  id: string;
  finca_id: string;
  user_id: string;
  chat_id: number | null;
  estado: "pendiente" | "activo" | "pausado" | "bloqueado";
  codigo_hash: string | null;
  codigo_expira: string | null;
  vinculado_en: string | null;
  created_at: string;
  updated_at: string;
};

/** Una conexión con IA (token personal del MCP): solo se guarda la huella, nunca el token. */
export type TokenIa = {
  id: string;
  finca_id: string;
  user_id: string;
  nombre: string;
  prefijo: string;
  huella: string;
  creado_en: string;
  ultimo_uso: string | null;
  revocado_en: string | null;
};

export type NotificacionPreferencias = {
  finca_id: string;
  user_id: string;
  activo: boolean;
  resumen: boolean;
  resumen_hora: string;
  dias: number[];
  nivel_minimo: "rojo" | "ambar";
  alertas: boolean;
  semanal: boolean;
  silencio_desde: string;
  silencio_hasta: string;
  max_diarios: number;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
};

export type NotificacionEnvio = {
  id: string;
  finca_id: string;
  user_id: string;
  tipo: "resumen" | "alerta" | "recordatorio" | "semanal" | "comando";
  clave: string;
  estado: "pendiente" | "enviado" | "fallido" | "omitido";
  intentos: number;
  error: string | null;
  telegram_message_id: number | null;
  enviado_en: string | null;
  created_at: string;
};

export type Formulario = { id: number; codigo: string; descripcion: string; observaciones: string | null; valor: number; anio: number; aplicativo: string; perfil: number };
export type TarifaAfiliacion = { id: number; categoria: string; tipo: string | null; afiliacion: number; sostenimiento_trimestral: number | null; orden: number; created_at: string };
export type CuentaPagoFedeanco = { id: number; concepto: "afiliacion"; banco: string; tipo_cuenta: "Ahorros" | "Corriente"; numero_cuenta: string; titular: string | null; activa: boolean; created_at: string };

export type SolicitudAfiliacionSoporte = { id: string; user_id: string; ruta: string; estado: "enviado" | "aprobado" | "rechazado"; motivo_rechazo: string | null; revisado_en: string | null; revisado_por: string | null; created_at: string };

export type Database = {
  __InternalSupabase: { PostgrestVersion: "14.18" };
  public: {
    Tables: {
      animales: Tabla<Animal, "finca_id" | "especie" | "numero_arete" | "sexo">;
      importaciones: Tabla<Importacion, "finca_id" | "modo">;
      bajas: Tabla<Baja, "finca_id" | "animal_id" | "tipo">;
      fincas: Tabla<Finca, "nombre">;
      solicitudes_plan: Tabla<FilaSolicitudPlan>;
      finca_miembros: Tabla<Miembro, "finca_id" | "user_id" | "rol">;
      perfiles: Tabla<Perfil, "id">;
      invitaciones: Tabla<Invitacion, "finca_id" | "email" | "rol">;
      razas: Tabla<Raza, "especie" | "nombre">;
      ordenos: Tabla<Ordeno, "finca_id" | "animal_id" | "jornada" | "litros">;
      lactancias: Tabla<Lactancia, "finca_id" | "animal_id" | "numero" | "fecha_parto">;
      partos: Tabla<Parto, "finca_id" | "madre_id">;
      parametros_especie: Tabla<
        {
          especie: Especie;
          gestacion_dias: number;
          ciclo_estral_dias: number;
          gestacion_min: number;
          gestacion_max: number;
          grasa_min_pct: number | null;
          grasa_max_pct: number | null;
          proteina_min_pct: number | null;
          proteina_max_pct: number | null;
          peso_faena_min_kg: number | null;
          peso_faena_max_kg: number | null;
        },
        "especie"
      >;
      finca_ajustes: Tabla<AjustesFinca, "finca_id">;
      finca_ajustes_especie: Tabla<AjustesEspecie, "finca_id" | "especie" | "gestacion_dias">;
      servicios: Tabla<Servicio, "finca_id" | "hembra_id" | "tipo">;
      diagnosticos_gestacion: Tabla<DiagnosticoGestacion, "finca_id" | "hembra_id" | "resultado">;
      crias: Tabla<Cria, "finca_id" | "parto_id">;
      ferias: Tabla<Feria, "finca_id" | "nombre" | "fecha_inicio">;
      afiliaciones_federacion: Tabla<AfiliacionFederacion, "user_id">;
      solicitudes_registro_federacion: Tabla<SolicitudRegistroFederacion, "finca_id" | "animal_id">;
      visitas_registro_federacion: Tabla<VisitaRegistroFederacion, "finca_id" | "solicitud_id" | "resultado">;
      esquilas: Tabla<Esquila, "finca_id" | "fecha">;
      esquila_animales: Tabla<EsquilaAnimal, "finca_id" | "esquila_id" | "animal_id">;
      participaciones_feria: Tabla<Participacion, "finca_id" | "feria_id" | "animal_id" | "categoria">;
      libro_genealogico: Tabla<LibroAnimal, "numero_registro" | "chip" | "nombre" | "especie" | "sexo">;
      solicitudes_reclamo: Tabla<SolicitudReclamo, "finca_id" | "titular_id">;
      plataforma_admins: Tabla<{ user_id: string; created_at: string }, "user_id">;
      productos_veterinarios: Tabla<ProductoVeterinario, "finca_id" | "nombre">;
      inventario_alimento_movimientos: Tabla<InventarioAlimentoMovimiento, "finca_id" | "producto_id" | "tipo" | "fecha" | "cantidad">;
      inventario_movimientos: Tabla<InventarioMovimiento, "finca_id" | "producto_vet_id" | "tipo" | "fecha" | "cantidad">;
      telegram_vinculos: Tabla<TelegramVinculo, "finca_id" | "user_id">;
      solicitudes_afiliacion_soporte: Tabla<SolicitudAfiliacionSoporte, "user_id" | "ruta">;
      inventario_inicial_afiliado: Tabla<InventarioInicialAfiliado, "user_id">;
      formularios: Tabla<Formulario, "codigo" | "descripcion" | "valor" | "anio">;
      tarifas_afiliacion: Tabla<TarifaAfiliacion, "categoria" | "afiliacion" | "orden">;
      cuentas_pago_fedeanco: Tabla<CuentaPagoFedeanco, "banco" | "tipo_cuenta" | "numero_cuenta">;
      tokens_ia: Tabla<TokenIa, "finca_id" | "user_id" | "nombre" | "prefijo" | "huella">;
      notificacion_preferencias: Tabla<NotificacionPreferencias, "finca_id" | "user_id">;
      notificacion_envios: Tabla<NotificacionEnvio, "finca_id" | "user_id" | "tipo" | "clave">;
      eventos_sanitarios: Tabla<EventoSanitario, "finca_id" | "tipo">;
      evento_sanitario_animales: Tabla<EventoSanitarioAnimal, "evento_id" | "animal_id" | "finca_id">;
      pruebas_sanitarias: Tabla<PruebaSanitaria, "finca_id" | "animal_id" | "prueba">;
      gastos: Tabla<Gasto, "finca_id" | "fecha" | "rubro" | "descripcion" | "monto">;
      finca_terceros: Tabla<Tercero, "finca_id" | "nombre">;
      finca_productos: Tabla<Producto, "finca_id" | "tipo" | "nombre">;
      ventas: Tabla<Venta, "finca_id" | "fecha" | "producto_id" | "cantidad" | "precio_unitario">;
      personal: Tabla<Persona, "finca_id" | "nombre" | "vinculacion" | "forma_pago" | "valor_base">;
      pagos_personal: Tabla<PagoPersonal, "finca_id" | "personal_id" | "fecha" | "cantidad" | "valor_base">;
      evaluaciones_famacha: Tabla<EvaluacionFamacha, "finca_id" | "animal_id" | "fecha" | "puntaje">;
      examenes_coprologicos: Tabla<ExamenCoprologico, "finca_id" | "animal_id" | "fecha">;
      novedades: Tabla<Novedad, "finca_id" | "animal_id" | "tipo" | "fecha" | "enviada_por_nombre">;
      analisis_leche: Tabla<AnalisisLeche, "finca_id">;
      controles_frio: Tabla<ControlFrio, "finca_id" | "momento" | "temperatura_c">;
      despachos_leche: Tabla<Omit<DespachoLeche, "valor_total">, "finca_id" | "litros" | "destino_tipo">;
      mantenimiento_ordeno: Tabla<MantenimientoOrdeno, "finca_id" | "tipo">;
      lotes_ceba: Tabla<LoteCeba, "finca_id" | "nombre">;
      reglas_ceba: Tabla<Omit<ReglaCeba, "personalizada"> & { finca_id: string; created_by: string | null; created_at: string; updated_at: string }, "finca_id" | "especie">;
      pesajes: Tabla<Pesaje, "finca_id" | "animal_id" | "peso_kg">;
      empadronamientos: Tabla<Omit<Empadronamiento, "machos" | "hembras" | "excepciones">, "finca_id" | "especie" | "nombre" | "fecha_fin_prevista" | "edad_min_meses" | "peso_min_kg">;
      proyecciones: Tabla<Proyeccion, "finca_id" | "nombre">;
      lotes: Tabla<{ id: string; finca_id: string; nombre: string; descripcion: string | null; created_at: string; updated_at: string }, "finca_id" | "nombre">;
      ubicaciones: Tabla<Ubicacion, "finca_id" | "tipo" | "nombre">;
      movimientos_animales: Tabla<MovimientoAnimal, "finca_id" | "animal_id" | "ubicacion_id" | "desde">;
      programas_sanitarios: Tabla<ProgramaSanitario, "finca_id" | "tipo" | "fecha_programada">;
      programa_sanitario_animales: Tabla<ProgramaSanitarioAnimal, "programa_id" | "animal_id" | "finca_id">;
      empadronamiento_machos: Tabla<EmpadronamientoMacho, "finca_id" | "empadronamiento_id" | "macho_id">;
      sementales_externos: Tabla<SementalExterno, "finca_id" | "especie" | "chip" | "nombre" | "hato_origen" | "raza_id" | "prestamo_desde" | "prestamo_hasta">;
      empadronamiento_hembras: Tabla<EmpadronamientoHembra, "finca_id" | "empadronamiento_id" | "hembra_id" | "macho_id" | "endogamia">;
      consumo_lote: Tabla<ConsumoLote, "finca_id" | "lote_id" | "kg_alimento">;
      canales: Tabla<Omit<Canal, "tipo_baja">, "finca_id" | "animal_id" | "peso_canal_caliente_kg">;
      controles_calidad: Tabla<ControlCalidad, "finca_id" | "tipo" | "estado">;
    };
    Views: {
      v_produccion_diaria: { Row: ProduccionDiaria; Relationships: [] };
      v_lactancias_resumen: { Row: LactanciaResumen; Relationships: [] };
      v_peso_animal: { Row: PesoAnimal; Relationships: [] };
      v_servicios: { Row: ServicioConParto; Relationships: [] };
      v_palmares_animal: { Row: PalmaresAnimal; Relationships: [] };
      v_esquila_animal: { Row: EsquilaDeAnimal; Relationships: [] };
      v_palmares_finca: { Row: PalmaresFinca; Relationships: [] };
      v_eventos_sanitarios: { Row: EventoResumen; Relationships: [] };
      v_eventos_animal: { Row: EventoDeAnimal; Relationships: [] };
      v_sanidad_pendiente: { Row: SanidadPendiente; Relationships: [] };
      v_analisis_leche_ultimo: { Row: AnalisisLecheTanque; Relationships: [] };
      v_rcs_leche_ultimo: { Row: AnalisisLecheTanque; Relationships: [] };
      v_canales: { Row: CanalVista; Relationships: [] };
      v_repro_hembras: { Row: ReproHembra; Relationships: [] };
      v_empadronamientos: { Row: Empadronamiento; Relationships: [] };
      v_programas_sanitarios: { Row: ProgramaSanitarioResumen; Relationships: [] };
      v_ubicaciones: { Row: UbicacionVista; Relationships: [] };
      v_cuarentena_alerta: { Row: CuarentenaAlerta; Relationships: [] };
      v_famacha_animal: { Row: FamachaAnimal; Relationships: [] };
      v_coprologico_animal: { Row: CoprologicoAnimal; Relationships: [] };
      v_podologia_animal: { Row: { animal_id: string; finca_id: string; ultima_fecha: string | null }; Relationships: [] };
      v_pediluvio_animal: { Row: { animal_id: string; finca_id: string; ultima_fecha: string | null }; Relationships: [] };
    };
    Functions: {
      geo_codigos: { Args: { p_pais: string; p_nivel1: string; p_nivel2: string }; Returns: { nivel1_codigo: string | null; nivel2_codigo: string | null }[] };
      divipola_codigos: { Args: { p_departamento: string; p_municipio: string }; Returns: { departamento_dane: string | null; municipio_dane: string | null }[] };
      registrar_esquila: {
        Args: { p_finca: string; p_fecha: string; p_animales: unknown; p_esquilador: string | null; p_costo: number | null; p_notas: string | null; p_client_request_id: string | null };
        Returns: string;
      };
      actualizar_esquila: { Args: { p_esquila: string; p_fecha: string; p_esquilador: string | null; p_costo: number | null; p_notas: string | null; p_pesos: unknown }; Returns: undefined };
      anular_esquila: { Args: { p_esquila: string }; Returns: undefined };
      definir_cobertura: { Args: { p_finca: string; p_animales: string[]; p_cobertura: string }; Returns: number };
      registrar_animal: { Args: { p_finca: string; p_animal: unknown; p_fecha_ultimo_parto?: string | null }; Returns: string };
      registrar_parto: { Args: { p_finca: string; p_parto: unknown; p_crias: unknown }; Returns: unknown };
      eliminar_parto: { Args: { p_finca: string; p_parto: string }; Returns: string };
      eliminar_empadronamiento: { Args: { p_finca: string; p_lote: string }; Returns: undefined };
      agregar_semental_externo: { Args: { p_finca: string; p_lote: string; p_externo: unknown; p_num_hembras: number }; Returns: string };
      quitar_semental: { Args: { p_finca: string; p_lote: string; p_macho: string }; Returns: undefined };
      agregar_veterinario: { Args: { p_finca: string; p_nombre: string; p_tarjeta: string; p_telefono: string }; Returns: { id: string; nombre: string; tarjeta_profesional: string | null }[] };
      corregir_crias: { Args: { p_finca: string; p_parto: string; p_crias: unknown }; Returns: number };
      inventario_productos: {
        Args: { p_finca: string };
        Returns: {
          producto_id: string;
          nombre: string;
          tipo: string;
          unidad: string | null;
          presentacion: string | null;
          contenido_presentacion: number | null;
          stock_minimo: number | null;
          desde: string | null;
          stock: number | null;
          vence_pronto: string | null;
          compras_sin_calcular: number;
          aplicaciones_sin_dosis: number;
        }[];
      };
      telegram_crear_codigo: { Args: { p_finca: string }; Returns: string };
      telegram_desvincular: { Args: { p_finca: string }; Returns: undefined };
      telegram_vincular: { Args: { p_codigo: string; p_chat_id: number }; Returns: { ok: boolean; motivo?: string; finca?: string; finca_id?: string; user_id?: string } };
      telegram_chat_estado: { Args: { p_chat_id: number; p_estado: string }; Returns: number };
      notificaciones_destinos: { Args: { p_ahora?: string }; Returns: { finca_id: string; user_id: string; chat_id: number; rol: string; finca_nombre: string; tipo: string; clave: string }[] };
      notificacion_reservar: { Args: { p_finca: string; p_user: string; p_tipo: string; p_clave: string }; Returns: string | null };
      notificacion_resultado: { Args: { p_id: string; p_estado: string; p_error?: string | null; p_message_id?: number | null }; Returns: undefined };
      admin_notificaciones: {
        Args: { p_finca: string };
        Returns: { user_id: string; nombre: string | null; email: string; rol: string; vinculo: string; vinculado_en: string | null; activo: boolean; resumen: boolean; resumen_hora: string; dias: number[]; nivel_minimo: string; alertas: boolean; semanal: boolean; silencio_desde: string; silencio_hasta: string; max_diarios: number }[];
      };
      admin_guardar_notificaciones: { Args: { p_finca: string; p_user: string; p_datos: Record<string, unknown> }; Returns: undefined };
      equipo_notificaciones: {
        Args: { p_finca: string };
        Returns: { user_id: string; nombre: string | null; email: string; rol: string; vinculo: string; vinculado_en: string | null; activo: boolean; resumen: boolean; resumen_hora: string; dias: number[]; nivel_minimo: string; alertas: boolean; semanal: boolean; silencio_desde: string; silencio_hasta: string; max_diarios: number }[];
      };
      guardar_notificaciones_equipo: { Args: { p_finca: string; p_user: string; p_datos: Record<string, unknown> }; Returns: undefined };
      inventario_alimento: {
        Args: { p_finca: string; p_hoy: string };
        Returns: {
          producto_id: string;
          nombre: string;
          rubro: string;
          unidad: string | null;
          kg_por_unidad: number | null;
          desde: string | null;
          stock_kg: number | null;
          consumo_kg: number;
          dias_con_salida: number;
          compras_sin_calcular: number;
        }[];
      };
      inventario_lotes_finca: { Args: { p_finca: string }; Returns: { producto_id: string; producto: string; tipo: string; unidad: string | null; lote: string | null; vencimiento: string | null; stock: number }[] };
      inventario_movimientos_med: {
        Args: { p_finca: string; p_desde: string | null; p_hasta: string | null };
        Returns: { fecha: string; producto_id: string; producto: string; unidad: string | null; tipo: string; cantidad: number | null; lote: string | null; detalle: string; quien: string | null }[];
      };
      inventario_movimientos_alimento: {
        Args: { p_finca: string; p_desde: string | null; p_hasta: string | null };
        Returns: { fecha: string; producto_id: string; producto: string; tipo: string; kg: number | null; destino: string | null; detalle: string; quien: string | null }[];
      };
      inventario_lotes: { Args: { p_finca: string; p_producto: string }; Returns: { lote: string | null; vencimiento: string | null; stock: number }[] };
      lotes_sanidad: { Args: { p_finca: string }; Returns: { gasto_id: string; producto_id: string; lote: string; vencimiento: string | null; comprado: string }[] };
      veterinarios_finca: { Args: { p_finca: string }; Returns: { id: string; nombre: string; tarjeta_profesional: string | null }[] };
      registrar_persona: { Args: { p_finca: string; p_persona: unknown; p_email?: string | null; p_rol?: string | null }; Returns: unknown };
      deshacer_grupo: {
        Args: { p_grupo: string };
        Returns: { eliminados: number; revertidos: number; conservados: number };
      };
      importar_animales: {
        Args: { p_finca: string; p_filas: unknown; p_modo?: string; p_archivo?: string | null; p_grupo?: string | null };
        Returns: { importacion: string; animales: number; actualizados: number; sin_cambios: number; omitidos: number; con_padres: number; con_parto: number; con_servicio: number; con_ubicacion: number };
      };
      importar_catalogo: {
        Args: { p_finca: string; p_tipo: string; p_filas: unknown; p_archivo?: string | null };
        Returns: { importacion: string; productos: number; creados: number; omitidos: number };
      };
      importar_historial: {
        Args: { p_finca: string; p_tipo: string; p_filas: unknown; p_archivo?: string | null };
        Returns: { importacion: string; creados: number; omitidos: number };
      };
      deshacer_importacion: {
        Args: { p_importacion: string };
        Returns: { eliminados: number; revertidos: number; conservados: number };
      };
      importar_animales_lote: {
        Args: { p_finca: string; p_filas: unknown };
        Returns: { animales: number; con_padres: number; con_parto: number; con_servicio: number; con_ubicacion: number };
      };
      mover_animales: {
        Args: { p_finca: string; p_ubicacion: string | null; p_animales: string[]; p_fecha: string; p_motivo: string; p_observaciones: string };
        Returns: number;
      };
      editar_movimiento: {
        Args: { p_id: string; p_ubicacion: string; p_desde: string; p_motivo: string; p_observaciones: string };
        Returns: undefined;
      };
      costos_detalle: {
        Args: { p_finca: string; p_desde: string | null; p_hasta: string | null; p_rubro?: string | null; p_limite?: number; p_salto?: number };
        Returns: CostoLinea[];
      };
      costos_pagina: {
        Args: { p_finca: string; p_desde: string | null; p_hasta: string | null; p_rubro?: string | null; p_limite?: number; p_salto?: number };
        Returns: (CostoLinea & { total: number })[];
      };
      ventas_pagina: {
        Args: { p_finca: string; p_desde: string | null; p_hasta: string | null; p_linea?: string | null; p_limite?: number; p_salto?: number };
        Returns: (VentaLinea & { total: number })[];
      };
      ventas_detalle: {
        Args: { p_finca: string; p_desde: string | null; p_hasta: string | null; p_linea?: string | null };
        Returns: VentaLinea[];
      };
      ventas_por_linea: {
        Args: { p_finca: string; p_desde: string | null; p_hasta: string | null };
        Returns: { linea: LineaVenta; total: number; por_cobrar: number; vencido: number; movimientos: number }[];
      };
      marcar_tarifa_afiliado: { Args: { p_finca: string }; Returns: boolean };
      confirmar_correo_afiliado: { Args: Record<string, never>; Returns: string | null };
      enviar_comprobante_afiliacion: { Args: { p_ruta: string }; Returns: undefined };
      enviar_soporte_afiliacion: { Args: { p_ruta: string }; Returns: undefined };
      datos_afiliado_federacion: { Args: Record<string, never>; Returns: DatosAfiliadoFederacion };
      resumen_eventos: { Args: Record<string, never>; Returns: ResumenEventos };
      eventos_federacion: { Args: Record<string, never>; Returns: { afiliado: boolean; eventos: EventoFederacion[] } };
      responder_evento: { Args: { p_evento: string; p_inscribe: boolean }; Returns: undefined };
      consecutivos_para_crg: { Args: { p_parto: string }; Returns: ConsecutivosCrg };
      crear_mi_finca_afiliado: { Args: { p_departamento: string; p_municipio: string }; Returns: string };
      mis_consecutivos: { Args: Record<string, never>; Returns: MisConsecutivos };
      solicitar_consecutivos: { Args: { p_formulario: string; p_cantidad: number; p_soporte: string }; Returns: string };
      anexar_soporte_consecutivos: { Args: { p_id: string; p_soporte: string }; Returns: undefined };
      solicitar_crg: { Args: { p_parto: string; p_animal: string; p_consecutivos: number[]; p_version: string; p_chip: number }; Returns: { solicitud_id: string; ya_existia: boolean } };
      vincular_datos_federacion: { Args: { p_finca: string; p_documento: string; p_chip: string }; Returns: { encontrado: boolean } };
      admin_listar_afiliaciones: { Args: Record<string, never>; Returns: FilaAfiliacionAdmin[] };
      admin_aprobar_afiliacion: { Args: { p_id: string; p_monto_cop?: number | null; p_referencia?: string | null }; Returns: string };
      admin_listar_soportes_afiliacion: { Args: Record<string, never>; Returns: FilaSoporteAfiliacionAdmin[] };
      admin_resolver_soporte_afiliacion: { Args: { p_id: string; p_aprobar: boolean; p_motivo?: string | null }; Returns: undefined };
      mis_datos_afiliado_nuevo: { Args: Record<string, never>; Returns: unknown };
      guardar_mis_datos_afiliado: { Args: { p_documento_tipo: string; p_documento: string; p_nombre: string; p_telefonos: string; p_direccion: string; p_departamento_dane: string; p_municipio_dane: string; p_profesion: string; p_url: string; p_fecha_nacimiento: string; p_lugar_nacimiento: string }; Returns: string | null };
      guardar_mi_criadero_afiliado: { Args: { p_criadero: string; p_departamento_dane: string; p_municipio_dane: string; p_direccion: string; p_prefijo1: string; p_prefijo2: string; p_prefijo3: string }; Returns: string };
      guardar_inventario_inicial_afiliado: { Args: { p_razas: number[]; p_cantidades: Record<string, number> }; Returns: undefined };
      admin_rechazar_afiliacion: { Args: { p_id: string; p_motivo: string }; Returns: undefined };
      admin_tarifas_fincas: { Args: Record<string, never>; Returns: { finca_id: string; tarifa: string }[] };
      marcar_cobro_venta: { Args: { p_finca: string; p_origen: OrigenVenta; p_id: string; p_fecha: string | null }; Returns: undefined };
      recordar_precio_producto: { Args: { p_finca: string; p_producto: string; p_precio: number }; Returns: undefined };
      costos_posible_doble_conteo: {
        Args: { p_finca: string; p_desde: string | null; p_hasta: string | null };
        Returns: { rubro: RubroCosto; compras: number; consumo: number; origen_consumo: "sanidad" | "ceba" | "nomina" }[];
      };
      costos_por_rubro: {
        Args: { p_finca: string; p_desde: string | null; p_hasta: string | null };
        Returns: { rubro: RubroCosto; total: number; por_pagar: number; de_gastos: number; de_sanidad: number; de_ceba: number; movimientos: number }[];
      };
      costos_por_mes: {
        Args: { p_finca: string; p_desde: string | null; p_hasta: string | null };
        Returns: { mes: string; costos: number; ingresos_leche: number; ingresos_animales: number; litros: number }[];
      };
      costos_indicadores: {
        Args: { p_finca: string; p_desde: string | null; p_hasta: string | null };
        Returns: { total_costos: number; por_pagar: number; vencido: number; ingresos_leche: number; ingresos_animales: number; litros: number; animales_activos: number }[];
      };
      costos_por_animal: {
        Args: { p_finca: string; p_desde: string | null; p_hasta: string | null };
        Returns: { animal_id: string; numero_arete: string; nombre: string | null; especie: string; sexo: string; estado: string; directo: number; repartido: number; total: number; valor_compra: number | null }[];
      };
      costos_depreciacion: {
        Args: { p_finca: string; p_desde: string | null; p_hasta: string | null };
        Returns: { tipo: "saca" | "mortalidad"; animales: number; con_valor: number; perdida: number }[];
      };
      guardar_programa_sanitario: {
        Args: { p_finca: string; p_programa: string | null; p_datos: Record<string, unknown>; p_animales: string[] };
        Returns: string;
      };
      aceptar_invitacion: { Args: { p_token: string }; Returns: string };
      invitar_persona: { Args: { p_finca: string; p_persona: string; p_email: string; p_rol: string }; Returns: string };
      renovar_invitacion: { Args: { p_id: string }; Returns: string };
      invitacion_resumen: { Args: { p_token: string }; Returns: { email: string; rol: RolFinca; finca_nombre: string }[] };
      invitacion_publica: { Args: { p_token: string }; Returns: { email: string; rol: RolFinca; finca_nombre: string }[] };
      produccion_tendencia: {
        Args: { p_finca: string; p_hoy?: string | null };
        Returns: {
          animal_id: string;
          litros_base: number | null;
          litros_recientes: number | null;
          dias_base: number;
          dias_recientes: number;
          variacion: number | null;
          nivel: "normal" | "alerta" | "critico" | "sin_datos";
        }[];
      };
      produccion_habitual: {
        Args: { p_finca: string; p_hoy?: string | null };
        Returns: { animal_id: string; jornada: string; litros_habitual: number; dias: number }[];
      };
      animales_en_retiro: {
        Args: { p_finca: string };
        Returns: { animal_id: string; retiro_leche_hasta: string | null; retiro_carne_hasta: string | null }[];
      };
      produccion_historial: {
        Args: { p_finca: string; p_desde: string; p_hasta: string; p_animal?: string | null };
        Returns: { fecha: string; jornada: string; litros_tanque: number; litros_descartados: number; ordenos: number; animales: number }[];
      };
      produccion_por_animal: {
        Args: { p_finca: string; p_desde: string; p_hasta: string };
        Returns: { animal_id: string; litros_tanque: number; litros_descartados: number; ordenos: number; dias: number }[];
      };
      ceba_animales: { Args: { p_finca: string }; Returns: CebaAnimal[] };
      ceba_lotes: { Args: { p_finca: string }; Returns: CebaLote[] };
      reglas_ceba_efectivas: { Args: { p_finca: string }; Returns: ReglaCeba[] };
      empadronamiento_candidatas: { Args: { p_lote: string }; Returns: CandidataEmp[] };
      empadronamiento_endogamia: {
        Args: { p_lote: string; p_macho: string; p_hembras: string[] };
        Returns: { hembra_id: string; f: number; sobre_umbral: boolean }[];
      };
      empadronamiento_candidatas_criterios: {
        Args: { p_finca: string; p_especie: Especie; p_edad_min: number; p_peso_min: number; p_cc_min: number; p_excluir_lote?: string | null };
        Returns: CandidataEmp[];
      };
      empadronamiento_endogamia_previa: {
        Args: { p_finca: string; p_macho: string; p_hembras: string[] };
        Returns: { hembra_id: string; f: number; sobre_umbral: boolean }[];
      };
      cerrar_empadronamiento: {
        Args: { p_lote: string; p_cierre: string; p_base?: string | null };
        Returns: { hembras: number; servicios_creados: number };
      };
      candidatos_ceba: { Args: { p_finca: string; p_animal?: string }; Returns: CandidatoCeba[] };
      canales_resumen: { Args: { p_finca: string }; Returns: CanalesResumen[] };
      leche_balance: {
        Args: { p_finca: string; p_desde: string; p_hasta: string };
        Returns: { producida: number; descartada: number; despachada: number; valor_despachado: number }[];
      };
      guardar_evento_sanitario: {
        Args: { p_finca: string; p_evento: string | null; p_datos: Record<string, unknown>; p_animales: string[] };
        Returns: string;
      };
      guardar_evento_sanitario_detalle: {
        Args: { p_finca: string; p_evento: string | null; p_datos: Record<string, unknown>; p_extra: Record<string, unknown>; p_animales: string[] };
        Returns: string;
      };
      coef_endogamia: { Args: { p_animal: string }; Returns: number };
      completitud_pedigri: { Args: { p_animal: string; p_generaciones?: number }; Returns: number };
      simular_endogamia: { Args: { p_macho: string; p_hembra: string }; Returns: number };
      coef_endogamia_libro: { Args: { p_libro: string }; Returns: number };
      simular_endogamia_libro: { Args: { p_macho: string; p_hembra: string }; Returns: number };
      completitud_pedigri_libro: { Args: { p_libro: string; p_generaciones?: number }; Returns: number };
      admin_resumen: { Args: Record<string, never>; Returns: Record<string, number> };
      asegurar_ajustes_finca: { Args: { p_finca: string }; Returns: undefined };
      restablecer_ajustes_finca: { Args: { p_finca: string; p_grupo: string }; Returns: undefined };
      solicitar_mejora_plan: { Args: { p_finca: string; p_plan: PlanId; p_periodo?: "mensual" | "anual" }; Returns: undefined };
      solicitar_renovacion_plan: { Args: { p_finca: string; p_periodo?: "mensual" | "anual" }; Returns: undefined };
      admin_activar_plan_finca: { Args: { p_finca: string; p_plan: PlanId; p_periodo?: "mensual" | "anual" }; Returns: string };
      admin_fijar_vigencia_finca: { Args: { p_finca: string; p_fecha: string | null }; Returns: undefined };
      admin_vigencias: { Args: Record<string, never>; Returns: { finca_id: string; nombre: string; propietario_email: string; plan: PlanId; plan_vence_en: string | null; estado: "vigente" | "por_vencer" | "gracia" | "bloqueada" | "pendiente"; cuenta_pruebas: boolean }[] };
      admin_fincas_por_activar: { Args: Record<string, never>; Returns: { finca_id: string; nombre: string; correo: string; numero_finca: number; creada_en: string; periodo: string | null; aviso_pago_en: string | null }[] };
      admin_cobranza: { Args: Record<string, never>; Returns: { finca_id: string; nombre: string; propietario_email: string; propietario_nombre: string; telefono: string; plan: PlanId; plan_vence_en: string | null; estado: "vigente" | "por_vencer" | "gracia" | "bloqueada" | "pendiente"; dias_restantes: number | null; numero_finca: number; cuenta_pruebas: boolean; ultimo_pago_en: string | null }[] };
      admin_ficha_finca: { Args: { p_finca: string }; Returns: FichaFinca | null };
      admin_previsualizar_activacion: { Args: { p_finca: string; p_plan: PlanId; p_periodo: "mensual" | "anual" }; Returns: { finca_nombre: string; correo: string; numero_finca: number; plan_actual: PlanId; estado: string; vence_actual: string | null; vence_nueva: string; ultimo_pago_en: string | null }[] };
      admin_confirmar_pago: { Args: { p_finca: string; p_plan: PlanId; p_periodo?: "mensual" | "anual"; p_monto_usd?: number | null; p_monto_cop?: number | null; p_referencia?: string | null }; Returns: string };
      admin_anular_pago: { Args: { p_pago: string; p_motivo: string }; Returns: undefined };
      admin_listar_pagos: { Args: { p_buscar?: string | null; p_desde?: number; p_cantidad?: number }; Returns: FilaPagoAdmin[] };
      admin_listar_auditoria: { Args: { p_desde?: number; p_cantidad?: number }; Returns: FilaAuditoriaAdmin[] };
      // CRM del asistente (superadmin): ver `lib/asistente/crm.ts`.
      admin_bot_resumen: { Args: Record<string, never>; Returns: ResumenBot };
      admin_bot_contactos: { Args: { p_buscar?: string | null; p_estado?: string | null; p_desde?: number; p_cantidad?: number }; Returns: FilaContactoBot[] };
      admin_bot_contacto: { Args: { p_id: string }; Returns: FichaContactoBot | null };
      admin_bot_mensajes: { Args: { p_contacto: string; p_desde?: number; p_cantidad?: number }; Returns: MensajeBot[] };
      admin_bot_cambiar_estado: { Args: { p_id: string; p_estado: string }; Returns: undefined };
      admin_bot_agregar_nota: { Args: { p_id: string; p_texto: string }; Returns: string };
      admin_bot_vincular: { Args: { p_id: string; p_correo: string | null }; Returns: undefined };
      // CRM del asistente (solo el servidor del bot, con la llave secreta): ver `lib/asistente/servidor.ts`.
      bot_identificar: { Args: { p_canal: string; p_celular?: string | null; p_user?: string | null; p_aviso_version?: string | null; p_nombre?: string | null }; Returns: EstadoBot };
      bot_reservar_pregunta: { Args: { p_contacto: string; p_conversacion: string; p_canal: string; p_pregunta: string; p_client_request_id?: string | null }; Returns: ReservaBot };
      bot_guardar_respuesta: { Args: { p_mensaje: string; p_respuesta: string | null; p_error?: string | null }; Returns: boolean };
      bot_pasar_a_persona: { Args: { p_contacto: string; p_motivo: string }; Returns: undefined };
      admin_marcar_cuenta_pruebas: { Args: { p_correo: string; p_exenta: boolean }; Returns: number };
      estado_vigencia_finca: { Args: { p_finca: string }; Returns: string | null };
      admin_asignar_plan_finca: { Args: { p_finca: string; p_plan: PlanId }; Returns: number };
      admin_solicitudes_plan: { Args: Record<string, never>; Returns: (SolicitudPlan & { finca_id: string; numero_finca: number })[] };
      mis_referidos: { Args: Record<string, never>; Returns: { nombre: string; registrado_en: string; plan: string | null; porcentaje: number | null; meses: number | null; desde: string | null }[] };
      admin_listar_comisiones: { Args: Record<string, never>; Returns: { referidor: string; referido: string; plan: string; porcentaje: number; meses: number; desde: string }[] };
      admin_listar_fincas: {
        Args: Record<string, never>;
        Returns: {
          id: string; nombre: string; departamento: string | null; municipio: string | null; propietario_email: string;
          propietario_nombre: string; animales_activos: number; miembros: number; creada_en: string;
        }[];
      };
      explicar_endogamia: { Args: { p_animal: string }; Returns: AncestroEndogamia[] };
      explicar_cruza: { Args: { p_macho: string; p_hembra: string }; Returns: AncestroEndogamia[] };
      animales_endogamia: {
        Args: { p_finca: string; p_min?: number | null };
        Returns: { animal_id: string; numero_arete: string; nombre: string | null; sexo: SexoAnimal; especie: Especie; estado: string; f: number }[];
      };
      ancestros_comunes: {
        Args: { p_macho: string; p_hembra: string; p_max_gen?: number };
        Returns: { nombre: string; gen_macho: number; gen_hembra: number }[];
      };
      traer_animales_libro: { Args: { p_finca: string; p_documento: string; p_chip: string }; Returns: RespuestaTraer };
      admin_revertir_importacion: { Args: { p_solicitud: string }; Returns: number };
      mi_correo_esta_en_terceros: { Args: Record<string, never>; Returns: boolean };
      admin_listar_reclamos: { Args: { p_estado?: string | null }; Returns: ReclamoAdmin[] };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

/** Un escenario de Proyecciones: solo guarda lo que la persona cambió frente a los valores de su finca (`ajustes`). */
export type Proyeccion = {
  id: string;
  finca_id: string;
  nombre: string;
  horizonte_meses: number;
  ajustes: Record<string, number>;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};
