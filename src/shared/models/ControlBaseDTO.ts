export interface ControlBaseDTO {
  id?: number;
  idBig?: number;
  code?: string;
  description?: string;
  parent_code?: string | null;
  habilita_fecha_proximo?: boolean | null;
}
