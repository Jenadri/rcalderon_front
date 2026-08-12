export interface CambioCondicionesDTO {
  id_folio_nuevo: number;
  id_folio_activo: number;
  cedula_titular: string;
  nombre_cliente: string;
  estatus: string;
  fecha_ingreso: string;
}

export const MOCK_CAMBIO_CONDICIONES: CambioCondicionesDTO[] = [
  {
    id_folio_nuevo: 60123,
    id_folio_activo: 50167,
    cedula_titular: "1233496",
    nombre_cliente: "NELSON BOLANOS MUNOZ",
    estatus: "Evaluar Condición",
    fecha_ingreso: "2026-07-09",
  },
];

export type VariacionComparativa = "up" | "down" | "none";

export interface CampoComparativaDTO {
  label: string;
  valorAntiguo: string;
  valorNuevo: string;
  variacion: VariacionComparativa;
}

export interface ComparativaExpedientesDTO {
  id_folio_nuevo: number;
  id_folio_activo: number;
  campos: CampoComparativaDTO[];
}

export const MOCK_COMPARATIVA: ComparativaExpedientesDTO = {
  id_folio_nuevo: 60123,
  id_folio_activo: 50167,
  campos: [
    {
      label: "Scoring",
      valorAntiguo: "B-780",
      valorNuevo: "A-850",
      variacion: "up",
    },
    {
      label: "Tipo de Crédito",
      valorAntiguo: "Hipotecario Usado",
      valorNuevo: "Hipotecario Usado",
      variacion: "none",
    },
    {
      label: "Tasa",
      valorAntiguo: "14.2%",
      valorNuevo: "12.5%",
      variacion: "down",
    },
    {
      label: "Monto Aprobado",
      valorAntiguo: "$120.000.000",
      valorNuevo: "$150.000.000",
      variacion: "up",
    },
    {
      label: "Plazo",
      valorAntiguo: "180 meses",
      valorNuevo: "180 meses",
      variacion: "none",
    },
    {
      label: "Condiciones Organismo Decisor",
      valorAntiguo: "Aprobado Comité Central",
      valorNuevo: "Desembolso Online Aprobado BBVAOnline",
      variacion: "up",
    },
  ],
};
