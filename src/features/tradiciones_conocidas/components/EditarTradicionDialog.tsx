import { useRef } from 'react';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import { InputText } from 'primereact/inputtext';

import { MAX_ARCHIVOS_MULTIPLES, esDocumentoMultiple } from '../constants';
import { useCatalogosTradicionConocida } from '../hooks/useCatalogosTradicionConocida';
import type { DocumentoTradicionArchivo, SolicitudTradicionFormValues } from '../models/TradicionesConocidasDTO';

export interface DocumentoTradicionEditarGrupo {
  nombre: string;
  archivos: DocumentoTradicionArchivo[];
}

interface DocumentoTradicionEditarRowProps {
  nombre: string;
  archivos: DocumentoTradicionArchivo[];
  deshabilitado: boolean;
  onSubir: (nombre: string, file: File) => void;
  onEliminar: (idDocumento: number) => void;
}

function DocumentoTradicionEditarRow({
  nombre,
  archivos,
  deshabilitado,
  onSubir,
  onEliminar,
}: DocumentoTradicionEditarRowProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const esMultiple = esDocumentoMultiple(nombre);
  const puedeAgregar = !deshabilitado && (esMultiple ? archivos.length < MAX_ARCHIVOS_MULTIPLES : archivos.length === 0);

  return (
    <div className="px-4 py-3">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2 text-sm text-gray-800">
          <i className="pi pi-file text-blue-500" />
          {nombre}
          {esMultiple && (
            <span className="text-xs text-gray-400">
              ({archivos.length}/{MAX_ARCHIVOS_MULTIPLES})
            </span>
          )}
        </span>

        <input
          ref={inputRef}
          type="file"
          hidden
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (file) onSubir(nombre, file);
          }}
        />

        {puedeAgregar && (
          <Button
            type="button"
            label={archivos.length > 0 ? 'Agregar' : 'Cargar'}
            icon="pi pi-upload"
            text
            onClick={() => inputRef.current?.click()}
          />
        )}
      </div>

      {archivos.length > 0 && (
        <ul className="mt-2 flex flex-col gap-1 pl-6">
          {archivos.map((doc) => (
            <li key={doc.id} className="flex items-center justify-between text-sm text-green-600">
              <span className="flex items-center gap-2 truncate">
                <i className="pi pi-check-circle" />
                <span className="max-w-[16rem] truncate">{doc.nombre_archivo}</span>
              </span>
              <button
                type="button"
                className="text-gray-400 hover:text-red-500"
                disabled={deshabilitado}
                onClick={() => onEliminar(doc.id)}
              >
                <i className="pi pi-times" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

interface EditarTradicionDialogProps {
  visible: boolean;
  values: SolicitudTradicionFormValues;
  documentos: DocumentoTradicionEditarGrupo[];
  subiendoDocumento: boolean;
  onChangeField: <K extends keyof SolicitudTradicionFormValues>(
    field: K,
    value: SolicitudTradicionFormValues[K],
  ) => void;
  onSubirDocumento: (nombre: string, file: File) => void;
  onEliminarDocumento: (idDocumento: number) => void;
  onHide: () => void;
  onGuardar: () => void;
}

export default function EditarTradicionDialog({
  visible,
  values,
  documentos,
  subiendoDocumento,
  onChangeField,
  onSubirDocumento,
  onEliminarDocumento,
  onHide,
  onGuardar,
}: EditarTradicionDialogProps) {
  const { vipOptions, proyectoAvTipoOptions, tipoDesembolsoOptions, ciudadOptions } =
    useCatalogosTradicionConocida();

  const vipDropdownOptions = vipOptions.map((o) => ({ label: o.description, value: o.code }));
  const proyectoAvTipoDropdownOptions = proyectoAvTipoOptions.map((o) => ({
    label: o.description,
    value: o.code,
  }));
  const tipoDesembolsoDropdownOptions = tipoDesembolsoOptions.map((o) => ({
    label: o.description,
    value: o.code,
  }));
  const ciudadDropdownOptions = ciudadOptions.map((o) => ({ label: o.description, value: o.code }));

  return (
    <Dialog
      header={
        <span className="flex items-center gap-2">
          <i className="pi pi-pencil" />
          Editar Tradición Conocida
        </span>
      }
      visible={visible}
      style={{ width: '55vw' }}
      modal
      draggable={false}
      resizable={false}
      onHide={onHide}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="flex flex-col gap-1">
          <label className="font-semibold text-xs uppercase tracking-wide text-gray-600">
            Ciudad del Inmueble
          </label>
          <Dropdown
            value={values.ciudad_inmueble}
            options={ciudadDropdownOptions}
            onChange={(e) => onChangeField('ciudad_inmueble', e.value)}
            className="form-dropdown-presto w-full"
            placeholder="Seleccione"
            filter={ciudadDropdownOptions.length > 22}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="font-semibold text-xs uppercase tracking-wide text-gray-600">
            Código del Proyecto
          </label>
          <InputText
            value={values.codigo_proyecto}
            onChange={(e) => onChangeField('codigo_proyecto', e.target.value)}
            className="form-input-presto w-full"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="font-semibold text-xs uppercase tracking-wide text-gray-600">Constructora</label>
          <InputText
            value={values.constructora}
            onChange={(e) => onChangeField('constructora', e.target.value)}
            className="form-input-presto w-full"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="font-semibold text-xs uppercase tracking-wide text-gray-600">Proyecto</label>
          <InputText
            value={values.proyecto}
            onChange={(e) => onChangeField('proyecto', e.target.value)}
            className="form-input-presto w-full"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="font-semibold text-xs uppercase tracking-wide text-gray-600">
            Número Identificación Firma
          </label>
          <InputText
            value={values.nro_id_firma}
            onChange={(e) => onChangeField('nro_id_firma', e.target.value)}
            className="form-input-presto w-full"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="font-semibold text-xs uppercase tracking-wide text-gray-600">Firma</label>
          <InputText
            value={values.firma}
            onChange={(e) => onChangeField('firma', e.target.value)}
            className="form-input-presto w-full"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="font-semibold text-xs uppercase tracking-wide text-gray-600">NIT Abogado</label>
          <InputText
            value={values.nit_abogado}
            onChange={(e) => onChangeField('nit_abogado', e.target.value)}
            className="form-input-presto w-full"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="font-semibold text-xs uppercase tracking-wide text-gray-600">Nombre Abogado</label>
          <InputText
            value={values.nombre_abogado}
            onChange={(e) => onChangeField('nombre_abogado', e.target.value)}
            className="form-input-presto w-full"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="font-semibold text-xs uppercase tracking-wide text-gray-600">VIP</label>
          <Dropdown
            value={values.vip}
            options={vipDropdownOptions}
            onChange={(e) => onChangeField('vip', e.value)}
            className="form-dropdown-presto w-full"
            filter={vipDropdownOptions.length > 22}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="font-semibold text-xs uppercase tracking-wide text-gray-600">Proyecto AV Tipo</label>
          <Dropdown
            value={values.proyecto_av_tipo}
            options={proyectoAvTipoDropdownOptions}
            onChange={(e) => onChangeField('proyecto_av_tipo', e.value)}
            className="form-dropdown-presto w-full"
            filter={proyectoAvTipoDropdownOptions.length > 22}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="font-semibold text-xs uppercase tracking-wide text-gray-600">Tipo Desembolso</label>
          <Dropdown
            value={values.tipo_desembolso}
            options={tipoDesembolsoDropdownOptions}
            onChange={(e) => onChangeField('tipo_desembolso', e.value)}
            className="form-dropdown-presto w-full"
            filter={tipoDesembolsoDropdownOptions.length > 22}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="font-semibold text-xs uppercase tracking-wide text-gray-600">
            Correo Constructora
          </label>
          <InputText
            value={values.correo_constructora}
            onChange={(e) => onChangeField('correo_constructora', e.target.value)}
            className="form-input-presto w-full"
          />
        </div>
      </div>

      <div className="mt-6 rounded-md border border-gray-200">
        <div className="flex items-center gap-2 border-b border-gray-200 bg-gray-50 px-4 py-3">
          <i className="pi pi-folder text-blue-500" />
          <span className="font-semibold text-gray-800">Documentos Tradición</span>
        </div>

        <div className="flex flex-col divide-y divide-gray-200">
          {documentos.map((doc) => (
            <DocumentoTradicionEditarRow
              key={doc.nombre}
              nombre={doc.nombre}
              archivos={doc.archivos}
              deshabilitado={subiendoDocumento}
              onSubir={onSubirDocumento}
              onEliminar={onEliminarDocumento}
            />
          ))}
        </div>

        <p className="flex items-start gap-2 border-t border-gray-200 px-4 py-2 text-xs text-gray-500">
          <i className="pi pi-info-circle mt-0.5" />
          Los cambios de documentos (cargue o eliminación) se guardan de inmediato, no esperan al
          botón "Guardar Cambios".
        </p>
      </div>

      <div className="flex justify-end gap-3 mt-8">
        <Button label="Cancelar" icon="pi pi-times" severity="secondary" outlined onClick={onHide} />
        <Button label="Guardar Cambios" icon="pi pi-save" severity="info" onClick={onGuardar} />
      </div>
    </Dialog>
  );
}
