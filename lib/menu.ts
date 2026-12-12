import { CalendarDays, CirclePlay, Inbox, Plug, Smartphone, WifiOff, Activity, Baby, Beef, Boxes, Download, Droplets, Fence, FileBarChart2, Gift, GitFork, Hash, Home, MapPin, Package, PawPrint, Plus, Rocket, Send, SlidersHorizontal, Syringe, TrendingUp, Trophy, Users, Wallet, Scissors, Share2, UserRound, type LucideIcon } from "lucide-react";
import { puedeEscribir, puedeGestionar, puedeVer, revisaNovedades } from "@/lib/permisos";
import { reportesVisibles } from "@/lib/reportes/catalogo";
import { areasSemaforo } from "@/lib/semaforos";
import type { Especie, PlanId, ResumenEventos, RolFinca, Tarifa } from "@/lib/tipos";

/**
 * El menú de la app, definido una sola vez: lo dibujan el menú lateral del computador (`NavLateral`) y la lista de «Más» del celular
 * (`app/(app)/mas/page.tsx`), así que nunca pueden quedar distintos. Una entrada nueva se agrega aquí, en el grupo que le toca.
 */

export type EntradaMenu = { href: string; etiqueta: string; Icono: LucideIcon; /** Se pinta en ocre (lo que es del plan o de crecer, no del trabajo diario). */ acento?: boolean; /** Lleva la etiqueta «Nuevo» junto al nombre. */ nuevo?: boolean };
export type GrupoMenu = { id: string; titulo?: string; entradas: EntradaMenu[] };

/** Qué ve la persona: sale de su rol y del plan de la finca. */
export type VisibilidadMenu = {
  /** Puede enviar o revisar novedades (lo primero del menú). */
  novedades: boolean;
  /** Revisa todas las novedades (propietario, administrador, veterinario): para los demás es «Mis novedades». */
  revisaNovedades: boolean;
  /** Eventos de FEDEANCO: solo quien es afiliado. */
  eventos: boolean;
  /** Hay eventos que todavía no ha respondido: la entrada dice «Nuevo». */
  eventosNuevos: boolean;
  /** Tiene al menos un área de semáforos (según su rol y plan). */
  semaforos: boolean;
  /** Registra algo que se puede anotar sin señal (ordeño, pesos, reproducción, hato, sanidad, corrales o cuentas): ve «Registrar sin señal». */
  sinSenal: boolean;
  leche: boolean;
  repro: boolean;
  carne: boolean;
  sanidad: boolean;
  corrales: boolean;
  /** Esquila de ovejas: solo si la finca tiene ovejas (una finca solo de cabras no la ve). */
  esquila: boolean;
  /** Inventario de la bodega: medicamentos y vacunas (propietario, administrador y veterinario) y alimento (propietario, administrador y ordeñador). */
  inventario: boolean;
  costos: boolean;
  reportes: boolean;
  proyecciones: boolean;
  premios: boolean;
  /** Equipo (el contador lo ve por la nómina). */
  equipo: boolean;
  /** Datos de la finca: solo quien la gestiona. */
  datosFinca: boolean;
  propietario: boolean;
  /** Puede agregar otra finca: solo propietario o administrador. */
  agregarFinca: boolean;
  /** Hay un plan superior al actual: la entrada dice «Cambiar el plan»; si no, «Plan de esta finca». */
  planMejorable: boolean;
};

export function visibilidadMenu(rol: RolFinca, plan: PlanId, especies: Especie[] = [], tarifa: Tarifa = "estandar", eventos: ResumenEventos = { afiliado: false, nuevos: 0 }): VisibilidadMenu {
  const ve = (m: Parameters<typeof puedeVer>[1]) => puedeVer(rol, m, plan);
  return {
    novedades: ve("novedades"),
    revisaNovedades: revisaNovedades(rol),
    eventos: eventos.afiliado,
    eventosNuevos: eventos.afiliado && eventos.nuevos > 0,
    semaforos: areasSemaforo(rol, plan).length > 0,
    sinSenal: (["leche", "carne", "reproduccion", "hato", "sanidad", "corrales", "contabilidad", "nutricion"] as const).some((m) => puedeEscribir(rol, m, plan)),
    leche: ve("leche"),
    repro: ve("reproduccion"),
    carne: ve("carne"),
    sanidad: ve("sanidad"),
    corrales: ve("corrales"),
    esquila: especies.includes("ovino") && ve("hato"),
    inventario: ve("inventario") || ve("nutricion"),
    costos: ve("contabilidad"),
    reportes: reportesVisibles(ve, puedeGestionar(rol)).length > 0 || ve("contabilidad"),
    proyecciones: puedeGestionar(rol) && ve("proyecciones"),
    premios: ve("ferias"),
    equipo: puedeGestionar(rol) || ve("contabilidad"),
    datosFinca: puedeGestionar(rol),
    propietario: rol === "propietario",
    agregarFinca: puedeGestionar(rol),
    // El afiliado a FEDEANCO tiene su plan de afiliado: no se le ofrece cambiarlo.
    planMejorable: plan !== "hacienda" && tarifa !== "afiliado_fedeanco",
  };
}

/** Hoy y Hato (sin título) y los grupos de trabajo. Un grupo sin entradas para esa persona no aparece. */
export function menuPrincipal(v: VisibilidadMenu): GrupoMenu[] {
  const grupos: GrupoMenu[] = [
    {
      id: "inicio",
      entradas: [
        // Lo primero del menú: lo que el equipo cuenta de los animales (quien lo revisa, todo; el ordeñador, lo suyo).
        ...(v.novedades ? [{ href: "/novedades", etiqueta: v.revisaNovedades ? "Novedades" : "Mis novedades", Icono: Inbox }] : []),
        { href: "/", etiqueta: "Hoy", Icono: Home },
        // Hoy y Semáforos son lo mismo visto de dos maneras (qué atender); Hato es donde vive cada animal.
        ...(v.semaforos ? [{ href: "/semaforos", etiqueta: "Semáforos", Icono: Activity }] : []),
        { href: "/hato", etiqueta: "Hato", Icono: PawPrint },
        ...(v.eventos ? [{ href: "/eventos", etiqueta: "Eventos", Icono: CalendarDays, nuevo: v.eventosNuevos }] : []),
        // Anotar donde no entra la señal: se deja listo abriendo la app con señal (fuera del panel, para que abra sin conexión).
        ...(v.sinSenal ? [{ href: "/campo", etiqueta: "Registrar sin señal", Icono: WifiOff }] : []),
      ],
    },
    {
      id: "produccion",
      titulo: "Producción y manejo",
      entradas: [
        ...(v.leche ? [{ href: "/leche", etiqueta: "Leche", Icono: Droplets }] : []),
        ...(v.repro ? [{ href: "/reproduccion", etiqueta: "Reproducción", Icono: Baby }] : []),
        ...(v.carne ? [{ href: "/carne", etiqueta: "Carne", Icono: Beef }] : []),
        ...(v.sanidad ? [{ href: "/sanidad", etiqueta: "Sanidad", Icono: Syringe }] : []),
        ...(v.esquila ? [{ href: "/esquila", etiqueta: "Esquila", Icono: Scissors }] : []),
        ...(v.corrales ? [{ href: "/corrales", etiqueta: "Corrales", Icono: Fence }] : []),
        ...(v.inventario ? [{ href: "/inventario", etiqueta: "Inventario", Icono: Boxes }] : []),
      ],
    },
    {
      id: "dinero",
      titulo: "Dinero y análisis",
      entradas: [
        ...(v.costos ? [{ href: "/costos", etiqueta: "Costos", Icono: Wallet }] : []),
        ...(v.reportes ? [{ href: "/reportes", etiqueta: "Reportes", Icono: FileBarChart2 }] : []),
        ...(v.proyecciones ? [{ href: "/proyecciones", etiqueta: "Proyecciones", Icono: TrendingUp }] : []),
        ...(v.costos ? [{ href: "/mas/productos", etiqueta: "Productos y terceros", Icono: Package }] : []),
      ],
    },
    {
      // Lo que mira o hace sobre todo el hato va aquí; lo que es de un solo animal vive en su ficha.
      id: "genealogia",
      titulo: "Genealogía",
      entradas: [
        { href: "/hato/endogamia", etiqueta: "Endogamia", Icono: GitFork },
        ...(v.premios ? [{ href: "/ferias", etiqueta: "Premios", Icono: Trophy }] : []),
      ],
    },
  ];
  return grupos.filter((g) => g.entradas.length > 0);
}

/** Lo de la finca: sus datos, ajustes, equipo, plan y lo que se hace con ella. */
export function menuFinca(v: VisibilidadMenu): EntradaMenu[] {
  return [
    ...(v.datosFinca ? [{ href: "/mas/finca", etiqueta: "Datos de la finca", Icono: MapPin }] : []),
    ...(v.datosFinca ? [{ href: "/mas/consecutivos", etiqueta: "Consecutivos", Icono: Hash }] : []),
    { href: "/mas/datos", etiqueta: "Mis datos", Icono: UserRound },
    { href: "/mas/ajustes", etiqueta: "Ajustes de la finca", Icono: SlidersHorizontal },
    ...(v.equipo ? [{ href: "/mas/miembros", etiqueta: "Equipo", Icono: Users }] : []),
    ...(v.datosFinca ? [{ href: "/mas/federacion", etiqueta: "Registro con FEDEANCO", Icono: Share2 }] : []),
    { href: "/mas/telegram", etiqueta: "Telegram", Icono: Send },
    { href: "/mas/ia", etiqueta: "Conexión con IA", Icono: Plug },
    { href: "/mas/tutoriales", etiqueta: "Tutoriales", Icono: CirclePlay },
    { href: "/mas/referidos", etiqueta: "Referidos", Icono: Gift, acento: true },
    ...(v.propietario ? [{ href: "/mas/plan", etiqueta: v.planMejorable ? "Cambiar el plan" : "Plan de esta finca", Icono: Rocket, acento: true }] : []),
    ...(v.propietario ? [{ href: "/mas/exportar", etiqueta: "Exportar datos", Icono: Download }] : []),
    // Para todos: instalada se abre de un toque (también sin señal) y el celular no borra lo guardado sin señal.
    { href: "/mas/instalar", etiqueta: "Instalar la app", Icono: Smartphone },
    ...(v.agregarFinca ? [{ href: "/onboarding", etiqueta: "Agregar otra finca", Icono: Plus }] : []),
  ];
}

/** Todos los destinos del menú, para marcar la entrada más específica de la ruta actual. */
export const destinosMenu = (v: VisibilidadMenu): string[] => [...menuPrincipal(v).flatMap((g) => g.entradas), ...menuFinca(v)].map((e) => e.href).concat("/mas");
