import { useState } from 'react';
import { Button } from 'primereact/button';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import { InputText } from 'primereact/inputtext';
import type { TitularBBVA, ValidarInformacionBBVA } from '../models/validar_informacion';
import type { ControlesValidarInformacion } from '../models/catalogo';
import { useAgregarTitular, useTitulares } from '../hooks/useTitulares';
import {
  filterNumeroIdentificacion,
  isPasaporte,
  isValidEmail,
  onlyDigits,
} from '@/features/actividades/radicacion/utils/inputFilters';

type Props = {
  id_expediente?: number;
  data: ValidarInformacionBBVA;
  controles: ControlesValidarInformacion;
  isEditing: boolean;
  onChange: (field: keyof ValidarInformacionBBVA, value: unknown) => void;
  invalidFields?: Set<string>;
  readOnly?: boolean;
  visibleTableOnly?: boolean;
};

export default function DatosTitularSection({
  id_expediente, data, controles, isEditing, onChange, invalidFields, readOnly = false, visibleTableOnly = false,
}: Props) {
  const inv = (field: string) => invalidFields?.has(field) ?? false;
  const expedienteTitulares = id_expediente ?? data.id_expediente;

  const titularVacio = (): TitularBBVA => ({
    id_expediente: expedienteTitulares,
    id_actividad: 'BBVA_CONTACTO_VALIDAR_INFORMACION_8DAA7A61',
  });

  const [visible, setVisible] = useState(false);
  const [nuevoTitular, setNuevoTitular] = useState<TitularBBVA>(titularVacio());
  const [dialogReadOnly, setDialogReadOnly] = useState(false);

  const editandoTitular = Boolean(nuevoTitular.id);
  const { data: titularesData } = useTitulares(expedienteTitulares);
  const agregarTitular = useAgregarTitular();
  const titularesRegistrados = titularesData?.detail ?? [];

  const tieneDatosTitular = (prefix: 't1' | 't2' | 't3'): boolean => {
    const numeroId = data[`numero_id_${prefix}` as keyof ValidarInformacionBBVA];
    const nombre = data[`nombre_completo_${prefix}` as keyof ValidarInformacionBBVA];
    return Boolean(numeroId) || Boolean(nombre);
  };

  const titulares = [
    { label: 'Titular 1', prefix: 't1' as const },
    { label: 'Titular 2', prefix: 't2' as const },
    { label: 'Titular 3', prefix: 't3' as const },
  ].filter(({ prefix }) => prefix === 't1' || tieneDatosTitular(prefix));

  const totalTitulares = titulares.length + titularesRegistrados.length;
  const puedeAgregarTitular = totalTitulares < 10;

  const updateNuevo = (field: keyof TitularBBVA, value: unknown) => {
    setNuevoTitular((current) => ({ ...current, [field]: value }));
  };

  const guardarNuevoTitular = () => {

    if (dialogReadOnly) return;
    
    agregarTitular.mutate(
      {
        ...nuevoTitular,
        id_expediente: expedienteTitulares,
        id_actividad: 'BBVA_CONTACTO_VALIDAR_INFORMACION_8DAA7A61',
      },
      {
        onSuccess: () => {
          setVisible(false);
          setNuevoTitular(titularVacio());
          setDialogReadOnly(false);
        },
      },
    );
  };

  const abrirCreacion = () => {
    if (readOnly || !puedeAgregarTitular) return;
    setNuevoTitular(titularVacio());
    setDialogReadOnly(false);
    setVisible(true);
  };

  const abrirEdicion = (titular: TitularBBVA) => {
    setNuevoTitular(titular);
    setDialogReadOnly(readOnly);
    setVisible(true);
  };

  const cerrarDialog = () => {
    setVisible(false);
  };

  const titularIncompleto =
    !nuevoTitular.tipo_identificacion ||
    !nuevoTitular.numero_identificacion ||
    !nuevoTitular.nombre_completo ||
    !nuevoTitular.celular_cliente ||
    !nuevoTitular.email ||
    !isValidEmail(nuevoTitular.email) ||
    !nuevoTitular.direccion_residencia;

  return (
    <div className="flex flex-col gap-5">
      {!readOnly && !visibleTableOnly && puedeAgregarTitular && (
        <div className="flex justify-end mb-3">
          <Button
            label="Agregar titular"
            icon="pi pi-plus"
            size="small"
            disabled={!puedeAgregarTitular}
            onClick={abrirCreacion}
          />
        </div>
      )}

      <DataTable
        value={titularesRegistrados}
        size="small"
        emptyMessage="Sin titulares adicionales registrados"
      >
        <Column field="numero_titular" header="#" style={{ width: '70px' }} />
        <Column field="tipo_identificacion" header="Tipo ID" />
        <Column field="numero_identificacion" header="Numero ID" />
        <Column field="nombre_completo" header="Nombre" />
        <Column field="celular_cliente" header="Celular" />
        <Column field="telefono_residente" header="Telefono" />
        <Column field="email" header="Email" />
        <Column
            header="Acciones"
            style={{ width: '90px' }}
            body={(rowData: TitularBBVA) => (
              <Button
                icon={
                  readOnly
                    ? 'pi pi-eye'
                    : 'pi pi-pencil'
                }
                size="small"
                text
                tooltip={
                  readOnly
                    ? 'Ver titular'
                    : 'Editar titular'
                }
                onClick={() => abrirEdicion(rowData)}
              />
            )}
          />
      </DataTable>

      {!visibleTableOnly && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {titulares.map(({ label, prefix }) => {
              const soloLecturaExceptoNombreYDireccion = prefix === 't1' || prefix === 't2';

              return (
              <div key={prefix} className="col-span-full border rounded-lg p-4">
                <h4 className="font-semibold text-blue-800 mb-3">{label}</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-xs text-gray-500">Tipo Documento</label>
                  <Dropdown
                    value={data[`tipo_id_${prefix}` as keyof ValidarInformacionBBVA]}
                    options={controles.tipo_documento_id}
                    optionLabel="description"
                    optionValue="code"
                    filter={(controles.tipo_documento_id ?? []).length > 22}
                    disabled={soloLecturaExceptoNombreYDireccion || !isEditing}
                    onChange={(e) => onChange(`tipo_id_${prefix}` as keyof ValidarInformacionBBVA, e.value)}
                    placeholder="Seleccionar..."
                    className={`w-full${inv(`tipo_id_${prefix}`) ? ' p-invalid' : ''}`}
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs text-gray-500">Número Documento</label>
                  <InputText
                    value={(data[`numero_id_${prefix}` as keyof ValidarInformacionBBVA] as string) ?? ''}
                    disabled={soloLecturaExceptoNombreYDireccion || !isEditing}
                    onChange={(e) => onChange(
                      `numero_id_${prefix}` as keyof ValidarInformacionBBVA,
                      filterNumeroIdentificacion(
                        e.target.value,
                        isPasaporte(
                          data[`tipo_id_${prefix}` as keyof ValidarInformacionBBVA] as string | null,
                          controles.tipo_documento_id,
                        ),
                      ),
                    )}
                    className={`w-full${inv(`numero_id_${prefix}`) ? ' p-invalid' : ''}`}
                  />
                </div>
                <div className="flex flex-col gap-1 col-span-full">
                  <label className="text-xs text-gray-500">Nombre Completo</label>
                  <InputText
                    value={(data[`nombre_completo_${prefix}` as keyof ValidarInformacionBBVA] as string) ?? ''}
                    disabled={!isEditing}
                    onChange={(e) => onChange(`nombre_completo_${prefix}` as keyof ValidarInformacionBBVA, e.target.value)}
                    className={`w-full${inv(`nombre_completo_${prefix}`) ? ' p-invalid' : ''}`}
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs text-gray-500">Celular</label>
                  <InputText
                    value={(data[`celular_${prefix}` as keyof ValidarInformacionBBVA] as string) ?? ''}
                    disabled={soloLecturaExceptoNombreYDireccion || !isEditing}
                    inputMode="numeric"
                    onChange={(e) => onChange(
                      `celular_${prefix}` as keyof ValidarInformacionBBVA,
                      onlyDigits(e.target.value, 10),
                    )}
                    className={`w-full${inv(`celular_${prefix}`) ? ' p-invalid' : ''}`}
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs text-gray-500">Telefono Residente</label>
                  <InputText
                    value={(data[`telefono_${prefix}` as keyof ValidarInformacionBBVA] as string) ?? ''}
                    disabled={soloLecturaExceptoNombreYDireccion || !isEditing}
                    onChange={(e) => onChange(`telefono_${prefix}` as keyof ValidarInformacionBBVA, e.target.value)}
                    className="w-full"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs text-gray-500">Email</label>
                  <InputText
                    value={(data[`email_${prefix}` as keyof ValidarInformacionBBVA] as string) ?? ''}
                    disabled={soloLecturaExceptoNombreYDireccion || !isEditing}
                    onChange={(e) => onChange(`email_${prefix}` as keyof ValidarInformacionBBVA, e.target.value)}
                    className={`w-full${
                      inv(`email_${prefix}`) ||
                      !isValidEmail(data[`email_${prefix}` as keyof ValidarInformacionBBVA] as string | null)
                        ? ' p-invalid'
                        : ''
                    }`}
                  />
                  {!isValidEmail(data[`email_${prefix}` as keyof ValidarInformacionBBVA] as string | null) && (
                    <small className="p-error">Formato de correo inválido</small>
                  )}
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs text-gray-500">Direccion Residencia</label>
                  <InputText
                    value={(data[`direccion_${prefix}` as keyof ValidarInformacionBBVA] as string) ?? ''}
                    disabled={!isEditing}
                    onChange={(e) => onChange(`direccion_${prefix}` as keyof ValidarInformacionBBVA, e.target.value)}
                    className={`w-full${inv(`direccion_${prefix}`) ? ' p-invalid' : ''}`}
                  />
                  {inv(`direccion_${prefix}`) && (
                    <small className="p-error">La direccion de residencia es requerida</small>
                  )}
                </div>
                </div>
              </div>
              );
            })}
          </div>
        </>
      )};

      <Dialog
        header={`${dialogReadOnly ? 'Ver' : editandoTitular ? 'Editar' : 'Agregar'} Titular (${totalTitulares}/10)`}
        visible={visible}
        onHide={cerrarDialog}
        style={{ width: '560px' }}
        className="card-presto-form"
        draggable={false}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-xs text-gray-500">Tipo Identificacion *</label>
            <Dropdown
              value={nuevoTitular.tipo_identificacion}
              options={controles.tipo_documento_id}
              optionLabel="description"
              optionValue="code"
              filter={(controles.tipo_documento_id ?? []).length > 22}
              onChange={(e) => updateNuevo('tipo_identificacion', e.value)}
              placeholder="Seleccionar..."
              className="w-full"
              disabled={dialogReadOnly}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs text-gray-500">Numero Identificacion *</label>
            <InputText
              value={nuevoTitular.numero_identificacion ?? ''}
              disabled={dialogReadOnly}
              onChange={(e) => updateNuevo(
                'numero_identificacion',
                filterNumeroIdentificacion(
                  e.target.value,
                  isPasaporte(nuevoTitular.tipo_identificacion, controles.tipo_documento_id),
                ),
              )}
            />
          </div>
          <div className="flex flex-col gap-1 md:col-span-2">
            <label className="text-xs text-gray-500">Nombre Completo *</label>
            <InputText
              value={nuevoTitular.nombre_completo ?? ''}
              disabled={dialogReadOnly}
              onChange={(e) => updateNuevo('nombre_completo', e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs text-gray-500">Celular *</label>
            <InputText
              value={nuevoTitular.celular_cliente ?? ''}
              disabled={dialogReadOnly}
              inputMode="numeric"
              onChange={(e) => updateNuevo('celular_cliente', onlyDigits(e.target.value, 10))}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs text-gray-500">Telefono Residente</label>
            <InputText
              value={nuevoTitular.telefono_residente ?? ''}
              disabled={dialogReadOnly}
              onChange={(e) => updateNuevo('telefono_residente', e.target.value)}
              className="w-full"
            />
          </div>
          <div className="flex flex-col gap-1 md:col-span-2">
            <label className="text-xs text-gray-500">Email *</label>
            <InputText
              value={nuevoTitular.email ?? ''}
              disabled={dialogReadOnly}
              onChange={(e) => updateNuevo('email', e.target.value)}
              className={!isValidEmail(nuevoTitular.email) ? 'p-invalid' : ''}
            />
            {!isValidEmail(nuevoTitular.email) && (
              <small className="p-error">Formato de correo inválido</small>
            )}
          </div>
          <div className="flex flex-col gap-1 md:col-span-2">
            <label className="text-xs text-gray-500">Direccion Residencia *</label>
            <InputText
              value={nuevoTitular.direccion_residencia ?? ''}
              disabled={dialogReadOnly}
              onChange={(e) => updateNuevo('direccion_residencia', e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2 md:col-span-2 pt-2">
            <Button
              label="Cancelar"
              severity="secondary"
              outlined
              onClick={cerrarDialog}
            />
            {!dialogReadOnly && (
              <Button
                label="Guardar"
                loading={agregarTitular.isPending}
                disabled={titularIncompleto}
                onClick={guardarNuevoTitular}
              />
            )}
          </div>
        </div>
      </Dialog>
    </div>
  );
}
