/**
 * Datos del selector de Limpieza Energética agrupados por área atendida.
 * Las etiquetas y los mensajes se conservan para no alterar el flujo aprobado.
 */
export type LimpiezaArea = "Hogar" | "Empresa" | "Personal";
export type EspacioLimpieza = "Casa" | "Negocio" | "Personal";

export type OpcionLimpieza = {
  area: LimpiezaArea;
  id: EspacioLimpieza;
  texto: string;
};

export const LIMPIEZA_ENERGETICA_POR_AREA: Record<LimpiezaArea, OpcionLimpieza> = {
  Hogar: {
    area: "Hogar",
    id: "Casa",
    texto: "Un hogar guarda lo que se vivió en él. Lo despejamos para que vuelva a sentirse ligero y tuyo.",
  },
  Empresa: {
    area: "Empresa",
    id: "Negocio",
    texto: "Un negocio también tiene energía. La limpiamos para que el lugar reciba con claridad a quien llega.",
  },
  Personal: {
    area: "Personal",
    id: "Personal",
    texto: "Cuando cargas más de lo tuyo, el cuerpo lo nota. Una limpieza personal es volver a empezar contigo.",
  },
};

export const OPCIONES_LIMPIEZA_ENERGETICA = Object.values(LIMPIEZA_ENERGETICA_POR_AREA);
