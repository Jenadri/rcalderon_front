
import type {
  GenerarInformeAvaluo,
  GenerarInformeControles,
  NhiaFieldDefinition,
  NhiaValue,
} from './generarInformeAvaluo';

export interface BaseFormSectionProps {
  form: GenerarInformeAvaluo;
  editable: boolean;
  invalidFields: Set<string>;
  onChange: (field: keyof GenerarInformeAvaluo, value: unknown) => void;
}
export interface DictamenSectionProps extends BaseFormSectionProps {
  controls?: GenerarInformeControles;
}

export interface FormularioNhiaSectionProps extends BaseFormSectionProps {
  controls?: GenerarInformeControles;
  fields: readonly NhiaFieldDefinition[];
  sections: string[];
  nhiaData: Record<string, NhiaValue>;
  onNhiaFieldChange: (key: string, value: NhiaValue) => void;
  onPropertyTypeChange: (value: number | null) => void;
  onDisableNhia: () => void;
  downloadPending: boolean;
  onDownload: () => void;
}



