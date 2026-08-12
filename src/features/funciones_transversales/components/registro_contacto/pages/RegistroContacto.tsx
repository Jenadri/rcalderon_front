import { useEffect, useRef, useState } from 'react';
import { Button } from 'primereact/button';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { Calendar } from 'primereact/calendar';
import { Toast } from 'primereact/toast';
import type { ControlBaseDTO } from '@/shared/models/ControlBaseDTO';
import {
  EMPTY_REGISTRO_CONTACTO,
  type RegistroContactoBBVA,
} from '../models/registroContacto';
import {
  EMPTY_CONTROLES_REGISTRO_CONTACTO,
} from '../models/catalogo';
import {
  useControlesRegistroContacto,
  useCrearRegistroContacto,
  useRegistrosContacto,
} from '../hooks/useRegistroContacto';

type Props = {
  id_expediente: number;
  id_actividad: string;
};

const OBSERVACIONES_MAX_LENGTH = 500;
const inputClassName = 'form-input-presto w-full h-[30px] min-h-[30px]';
const dropdownClassName = 'form-dropdown-presto w-full';
const calendarClassName = 'w-full [&_.p-inputtext]:!h-[30px] [&_.p-inputtext]:!min-h-[30px] [&_.p-inputtext]:!py-1 [&_.p-datepicker-trigger]:!h-[30px] [&_.p-datepicker-trigger]:!min-h-[30px] [&_.p-datepicker-trigger]:!py-1';
const textareaClassName = 'form-textarea-presto w-full';

const formatFecha = (value?: string | null) =>
  value ? new Date(value).toLocaleDateString('es-CO') : '-';

const parseDate = (value?: string | null): Date | null => {
  if (!value) return null;
  const parsedDate = new Date(value);
  return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
};

const toIso = (value: Date | null | undefined): string | null =>
  value ? value.toISOString() : null;

const hoySinHora = () => {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  return hoy;
};

const formatCatalogo = (
  options: ControlBaseDTO[],
  code?: string | null,
) => {
  if (!code) return '-';
  return options.find((option) => option.code === code)?.description ?? code;
};

/**
 * Funcion transversal para registrar y consultar contactos del expediente.
 * Matriz de configuracion (Resultado -> Detalle -> Causal -> Fecha proximo contacto)
 * aportada por negocio para la HU000 - Registro de Contacto transversal.
 *
 * @param props Expediente y actividad actual para trazabilidad del contacto creado.
 * @returns Pestaña transversal Registro Contacto.
 */
export default function RegistroContactoPage({
  id_expediente,
  id_actividad,
}: Props) {
  const toast = useRef<Toast>(null);
  const [visible, setVisible] = useState(false);
  const [form, setForm] = useState<RegistroContactoBBVA>(
    EMPTY_REGISTRO_CONTACTO(id_expediente, id_actividad),
  );

  const { data: controlesData } = useControlesRegistroContacto();
  const { data: registros } = useRegistrosContacto(id_expediente);
  const { mutate: crearRegistro, isPending } = useCrearRegistroContacto();
  const controles = controlesData?.status
    ? (controlesData.detail ?? EMPTY_CONTROLES_REGISTRO_CONTACTO)
    : EMPTY_CONTROLES_REGISTRO_CONTACTO;
  const registrosContacto = registros?.detail ?? [];
  const siguienteContacto = registrosContacto.length > 0
    ? Math.max(...registrosContacto.map((registro) => registro.nro_contacto ?? 0)) + 1
    : 1;

  // Nivel 1: Resultado (Contactado / No contacto)
  const resultadosContacto = controles.resultado_contacto ?? [];

  // Nivel 2: Detalle, depende del Resultado seleccionado (parent_code)
  const detallesContacto = (controles.detalle_contacto ?? []).filter(
    (detalle) => detalle.parent_code === form.resultado_contacto,
  );

  // Nivel 3: Causal, depende del Detalle seleccionado (parent_code). Solo existe
  // para Aplazado / Cliente desiste / Indeciso segun la matriz de configuracion.
  const causalesContacto = (controles.causal_contacto ?? []).filter(
    (causal) => causal.parent_code === form.detalle_contacto,
  );
  const requiereCausal = causalesContacto.length > 0;

  // "Fecha proximo contacto": habilitada/obligatoria segun el nodo hoja de la
  // matriz (Causal si el Detalle tiene causales, si no el propio Detalle).
  const detalleSeleccionado = detallesContacto.find(
    (detalle) => detalle.code === form.detalle_contacto,
  );
  const causalSeleccionada = causalesContacto.find(
    (causal) => causal.code === form.causal_contacto,
  );
  const habilitaFechaProximo = requiereCausal
    ? (causalSeleccionada?.habilita_fecha_proximo ?? true)
    : (detalleSeleccionado?.habilita_fecha_proximo ?? true);

  const totalObservaciones = (form.observaciones ?? '').length;

  const puedeGuardar =
    !!form.resultado_contacto &&
    !!form.detalle_contacto &&
    !!form.contacto_realizado_a &&
    (!requiereCausal || !!form.causal_contacto) &&
    (!habilitaFechaProximo || !!form.fecha_proximo_contacto);

  // Si el nodo seleccionado inhabilita "Fecha proximo contacto" (ej. Cliente
  // desiste -> Tasa/Aumento de cupo/No interesado), se limpia de inmediato.
  useEffect(() => {
    if (!habilitaFechaProximo && form.fecha_proximo_contacto) {
      setForm((f) => ({ ...f, fecha_proximo_contacto: null }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [habilitaFechaProximo]);

  /**
   * Abre el modal con el numero de contacto sugerido para el expediente.
   *
   * @returns No retorna valor.
   */
  const handleAbrirModal = () => {
    setForm({
      ...EMPTY_REGISTRO_CONTACTO(id_expediente, id_actividad),
      nro_contacto: siguienteContacto,
      fecha_contacto: new Date().toISOString(),
    });
    setVisible(true);
  };

  /**
   * Persiste el contacto actual y refresca la tabla historica global.
   *
   * @returns No retorna valor.
   */
  const handleGuardar = () => {
    if (!puedeGuardar) {
      toast.current?.show({
        severity: 'error',
        summary: 'Verifique campos obligatorios, e intente de nuevo',
        life: 4000,
      });
      return;
    }

    crearRegistro(form, {
      onSuccess: (response) => {
        const nroRegistrado =
          response?.detail?.nro_contacto ?? form.nro_contacto ?? siguienteContacto;
        toast.current?.show({
          severity: 'success',
          summary: `Contacto registrado exitosamente bajo el consecutivo Nro ${nroRegistrado}`,
          life: 4000,
        });
        setVisible(false);
        setForm(EMPTY_REGISTRO_CONTACTO(id_expediente, id_actividad));
      },
      onError: () => {
        toast.current?.show({
          severity: 'error',
          summary: 'No se pudo registrar el contacto. Intente nuevamente.',
          life: 4000,
        });
      },
    });
  };

  /**
   * Cambia el resultado y limpia los niveles dependientes (Detalle, Causal,
   * Fecha proximo contacto) cuando el nivel 1 de la matriz cambia.
   *
   * @param resultado Codigo de Resultado seleccionado.
   * @returns No retorna valor.
   */
  const handleResultadoChange = (resultado: string) => {
    setForm((f) => ({
      ...f,
      resultado_contacto: resultado,
      detalle_contacto: null,
      causal_contacto: null,
      fecha_proximo_contacto: null,
    }));
  };

  /**
   * Cambia el detalle y limpia los niveles dependientes (Causal,
   * Fecha proximo contacto) cuando el nivel 2 de la matriz cambia.
   *
   * @param detalle Codigo de Detalle seleccionado.
   * @returns No retorna valor.
   */
  const handleDetalleChange = (detalle: string) => {
    setForm((f) => ({
      ...f,
      detalle_contacto: detalle,
      causal_contacto: null,
      fecha_proximo_contacto: null,
    }));
  };

  return (
    <div>
      <Toast ref={toast} />
      <div className="flex justify-end mb-3">
        <Button
          label="Agregar"
          icon="pi pi-plus"
          size="small"
          onClick={handleAbrirModal}
          disabled={!id_expediente}
        />
      </div>

      <DataTable
        value={registrosContacto}
        paginator
        rows={5}
        rowsPerPageOptions={[5, 10, 20]}
        className="text-sm"
        size="small"
        tableStyle={{ width: '100%' }}
        emptyMessage="Sin registros de contacto"
      >
        <Column field="nro_contacto" header="Nro." style={{ width: '6%' }} />
        <Column
          field="fecha_contacto"
          header="Fecha"
          body={(r: RegistroContactoBBVA) => formatFecha(r.fecha_contacto)}
          style={{ width: '9%' }}
        />
        {/*
          HU000 - Canal de Contacto: comentado por ahora, no forma parte de
          la matriz de configuracion vigente de esta HU.
        <Column
          field="canal_contacto"
          header="Canal"
          body={(r: RegistroContactoBBVA) =>
            formatCatalogo(controles.canal_contacto ?? [], r.canal_contacto)
          }
          style={{ width: '140px' }}
        />
        */}
        <Column
          field="resultado_contacto"
          header="Resultado"
          body={(r: RegistroContactoBBVA) =>
            formatCatalogo(controles.resultado_contacto ?? [], r.resultado_contacto)
          }
          style={{ width: '12%' }}
        />
        <Column
          field="detalle_contacto"
          header="Detalle"
          body={(r: RegistroContactoBBVA) =>
            formatCatalogo(controles.detalle_contacto ?? [], r.detalle_contacto)
          }
          style={{ width: '15%' }}
        />
        <Column
          field="causal_contacto"
          header="Causal"
          body={(r: RegistroContactoBBVA) =>
            formatCatalogo(controles.causal_contacto ?? [], r.causal_contacto)
          }
          style={{ width: '13%' }}
        />
        <Column
          field="fecha_proximo_contacto"
          header="Fecha próximo contacto"
          body={(r: RegistroContactoBBVA) => formatFecha(r.fecha_proximo_contacto)}
          style={{ width: '13%' }}
        />
        <Column
          field="contacto_realizado_a"
          header="Contacto realizado a"
          body={(r: RegistroContactoBBVA) =>
            formatCatalogo(controles.contacto_realizado_a ?? [], r.contacto_realizado_a)
          }
          style={{ width: '12%' }}
        />
        {/*
          HU000 - Inmueble Definido: comentado por ahora, no forma parte de
          la matriz de configuracion vigente de esta HU.
        <Column
          field="inmueble_definido"
          header="Inmueble Definido"
          body={(r: RegistroContactoBBVA) => formatSiNo(r.inmueble_definido)}
          style={{ width: '150px' }}
        />
        */}
        <Column field="observaciones" header="Observaciones" style={{ width: '20%' }} />
      </DataTable>

      <Dialog
        header="Datos Contacto"
        visible={visible}
        onHide={() => setVisible(false)}
        style={{ width: '560px' }}
      >
        <div className="flex flex-col gap-4 p-2">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-500">Nro. Contacto</label>
              <InputText
                value={String(form.nro_contacto ?? siguienteContacto)}
                disabled
                className={inputClassName}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-500">Fecha Contacto</label>
              <Calendar
                value={parseDate(form.fecha_contacto)}
                dateFormat="dd/mm/yy"
                showIcon
                disabled
                className={calendarClassName}
                inputClassName={inputClassName}
              />
            </div>
          </div>

          {/*
            HU000 - Canal de Contacto: comentado por ahora, no forma parte de
            la matriz de configuracion vigente de esta HU.
          <div className="flex flex-col gap-1">
            <label className="text-xs text-gray-500">Canal de Contacto *</label>
            <Dropdown
              value={form.canal_contacto}
              options={controles.canal_contacto}
              optionLabel="description"
              optionValue="code"
              onChange={(e) => setForm((f) => ({ ...f, canal_contacto: e.value }))}
              placeholder="Seleccionar..."
              className="w-full"
            />
          </div>
          */}

          <div className="flex flex-col gap-1">
            <label className="text-xs text-gray-500">
              Resultado de Contacto <span className="text-red-500">*</span>
            </label>
            <Dropdown
              value={form.resultado_contacto}
              options={resultadosContacto}
              optionLabel="description"
              optionValue="code"
              onChange={(e) => handleResultadoChange(e.value)}
              placeholder="Seleccionar..."
              className={dropdownClassName}
              filter={resultadosContacto.length > 22}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs text-gray-500">
              Detalle <span className="text-red-500">*</span>
            </label>
            <Dropdown
              value={form.detalle_contacto}
              options={detallesContacto}
              optionLabel="description"
              optionValue="code"
              disabled={!form.resultado_contacto}
              onChange={(e) => handleDetalleChange(e.value)}
              placeholder={
                form.resultado_contacto && detallesContacto.length === 0
                  ? 'Sin detalles configurados'
                  : 'Seleccionar...'
              }
              className={dropdownClassName}
              filter={detallesContacto.length > 22}
            />
          </div>

          {requiereCausal && (
            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-500">
                Causal <span className="text-red-500">*</span>
              </label>
              <Dropdown
                value={form.causal_contacto}
                options={causalesContacto}
                optionLabel="description"
                optionValue="code"
                onChange={(e) => setForm((f) => ({ ...f, causal_contacto: e.value }))}
                placeholder="Seleccionar..."
                className={dropdownClassName}
                filter={causalesContacto.length > 22}
              />
            </div>
          )}

          <div className="flex flex-col gap-1">
            <label className="text-xs text-gray-500">
              Contacto realizado a <span className="text-red-500">*</span>
            </label>
            <Dropdown
              value={form.contacto_realizado_a}
              options={controles.contacto_realizado_a}
              optionLabel="description"
              optionValue="code"
              onChange={(e) => setForm((f) => ({ ...f, contacto_realizado_a: e.value }))}
              placeholder="Seleccionar..."
              className={dropdownClassName}
              filter={(controles.contacto_realizado_a ?? []).length > 22}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs text-gray-500">
              Fecha próximo contacto
              {habilitaFechaProximo && <span className="text-red-500"> *</span>}
            </label>
            <Calendar
              value={parseDate(form.fecha_proximo_contacto)}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  fecha_proximo_contacto: toIso(e.value as Date | null),
                }))
              }
              dateFormat="dd/mm/yy"
              showIcon
              minDate={hoySinHora()}
              disabled={!habilitaFechaProximo}
              className={calendarClassName}
              inputClassName={inputClassName}
            />
          </div>

          {/*
            HU000 - Inmueble Definido: comentado por ahora, no forma parte de
            la matriz de configuracion vigente de esta HU.
          <div className="flex flex-col gap-2">
            <label className="text-xs text-gray-500">Inmueble Definido *</label>
            <SelectButton
              value={form.inmueble_definido}
              options={SI_NO_OPTIONS}
              onChange={(e) =>
                setForm((f) => ({ ...f, inmueble_definido: e.value }))
              }
              className="w-full"
            />
          </div>
          */}

          <div className="flex flex-col gap-1">
            <label className="text-xs text-gray-500">Observaciones</label>
            <InputTextarea
              value={form.observaciones ?? ''}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  observaciones: e.target.value.slice(0, OBSERVACIONES_MAX_LENGTH),
                }))
              }
              maxLength={OBSERVACIONES_MAX_LENGTH}
              rows={3}
              className={textareaClassName}
            />
            <span className="text-xs text-gray-400 self-end">
              Máximo: {totalObservaciones}/{OBSERVACIONES_MAX_LENGTH} caracteres
            </span>
          </div>

          <div className="flex justify-end gap-2">
            <Button
              label="Volver"
              severity="secondary"
              outlined
              onClick={() => setVisible(false)}
            />
            <Button
              label="Guardar"
              loading={isPending}
              onClick={handleGuardar}
              disabled={!puedeGuardar}
            />
          </div>
        </div>
      </Dialog>
    </div>
  );
}
