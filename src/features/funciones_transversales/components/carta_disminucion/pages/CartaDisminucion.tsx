import { useEffect, useRef, useState } from 'react';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import { InputNumber } from 'primereact/inputnumber';
import { Toast } from 'primereact/toast';
import type { ToastMessage } from 'primereact/toast';
import { useEncabezado } from '@/features/encabezado/hooks/useEncabezado';
import { useGenerarCartaDisminucion } from '../hooks/useGenerarCartaDisminucion';
import { useHistoricoCartaDisminucion } from '../hooks/useHistoricoCartaDisminucion';
import type { CartaDisminucionBbva } from '../api/cartaDisminucionService';
import {
  isTipoCreditoElegibleDisminucion,
  MENSAJE_TIPO_CREDITO_NO_ELEGIBLE,
} from '../utils/tipoCreditoElegible';

type Props = {
  id_expediente: number;
  id_actividad: string;
};

const formatCOP = (value: number | null | undefined) => {
  if (value === null || value === undefined) return '—';
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(value);
};

function formatFecha(value: string | null | undefined): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('es-CO', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function formatHora(value: string | null | undefined): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit', hour12: true });
}

export default function CartaDisminucionPage({ id_expediente, id_actividad }: Props) {
  const toast = useRef<Toast>(null);
  const [montoActualizado, setMontoActualizado] = useState<number | null>(null);

  const { data: encabezadoResponse, isLoading: isLoadingEncabezado } = useEncabezado(id_expediente, id_actividad);
  const encabezado = encabezadoResponse?.status ? encabezadoResponse.detail : null;
  const montoOriginal = encabezado?.monto_otorgado ?? null;

  const { data: historicoResponse, isLoading } = useHistoricoCartaDisminucion(id_expediente);
  const registros: CartaDisminucionBbva[] = historicoResponse?.status
    ? (historicoResponse.detail ?? [])
    : [];

  const { mutate: generarCarta, isPending } = useGenerarCartaDisminucion(id_expediente);

  const esElegible = isTipoCreditoElegibleDisminucion(encabezado?.id_tipo_sub_producto);

  const isOverMax =
    montoOriginal !== null &&
    montoActualizado !== null &&
    montoActualizado > montoOriginal;

  const puedeGenerar =
    esElegible &&
    montoActualizado !== null &&
    montoActualizado > 0 &&
    !isOverMax &&
    !isPending;

  useEffect(() => {
    if (isOverMax) {
      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: 'El monto ingresado para la disminución no puede ser superior al monto otorgado en la carta de aprobación inicial.',
        life: 6000,
      });
    }
  }, [isOverMax]);

  const handleGenerar = () => {
    if (!montoActualizado) return;

    generarCarta(
      { monto_actualizado: montoActualizado },
      {
        onSuccess: (res) => {
          const msg: ToastMessage = res.status
            ? { severity: 'success', summary: 'Éxito', detail: res.message ?? 'Carta de disminución generada correctamente.', life: 5000 }
            : { severity: 'warn', summary: 'Aviso', detail: res.message ?? 'No se pudo generar la carta.', life: 5000 };
          toast.current?.show(msg);
        },
        onError: (error: unknown) => {
          const detail = error instanceof Error ? error.message : 'Error al generar la carta de disminución.';
          toast.current?.show({ severity: 'error', summary: 'Error', detail, life: 6000 });
        },
      },
    );
  };

  const archivoBodyTemplate = (rowData: CartaDisminucionBbva) => {
    if (!rowData.nombre_archivo_pdf) return null;
    return (
      <span className="flex items-center gap-2 text-red-600 text-sm font-medium">
        <i className="pi pi-file-pdf text-red-500" />
        {rowData.nombre_archivo_pdf}
      </span>
    );
  };

  if (isLoadingEncabezado) {
    return (
      <div className="mt-2 rounded-md border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-600">
        Cargando información del expediente...
      </div>
    );
  }

  if (!esElegible) {
    return (
      <div className="mt-2 rounded-md border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm text-yellow-800">
        {MENSAJE_TIPO_CREDITO_NO_ELEGIBLE}
      </div>
    );
  }

  return (
    <>
      <Toast ref={toast} />

      <div className="flex flex-col gap-4">
        <Card className="w-full shadow-md">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div className="flex items-center gap-3 flex-wrap">
              <i className="pi pi-dollar text-blue-900 text-2xl" />
              <div className="flex flex-col gap-1">
                <p className="font-semibold text-blue-900 text-base m-0">
                  Generar Carta de Disminución
                </p>
                <p className="text-sm text-gray-500 m-0">
                  Ingrese el nuevo monto y haga clic en el botón para generar la carta de disminución.
                </p>
              </div>
            </div>

            <div className="flex flex-col items-stretch sm:items-end gap-2 w-full md:w-auto">
              <label className="text-xs text-gray-500">
                Monto del Crédito Actualizado * (máx. {formatCOP(montoOriginal)})
              </label>
              <InputNumber
                value={montoActualizado}
                mode="currency"
                currency="COP"
                locale="es-CO"
                maxFractionDigits={0}
                onChange={(e) => setMontoActualizado(e.value ?? null)}
                className={`w-full sm:w-64${isOverMax ? ' p-invalid' : ''}`}
                placeholder="$ 0"
              />

              <Button
                label={isPending ? 'Generando...' : 'Generar Carta de Disminución'}
                icon={isPending ? 'pi pi-spin pi-spinner' : 'pi pi-refresh'}
                disabled={!puedeGenerar || id_expediente <= 0}
                onClick={handleGenerar}
                className="w-full sm:w-auto"
              />
            </div>
          </div>
        </Card>

        <Card className="w-full shadow-md">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-800 text-base m-0">
              Histórico de Cartas de Disminución
            </h3>
            <span className="text-sm bg-gray-100 text-gray-600 px-3 py-1 rounded-full font-medium">
              {registros.length} {registros.length === 1 ? 'Registro' : 'Registros'}
            </span>
          </div>

          <DataTable
            value={registros}
            className="text-sm"
            loading={isLoading}
            emptyMessage="No hay registros generados en el historial."
            size="small"
          >
            <Column
              header="FECHA"
              body={(row: CartaDisminucionBbva) => formatFecha(row.modified_date ?? row.created_date)}
            />
            <Column
              header="HORA"
              body={(row: CartaDisminucionBbva) => formatHora(row.modified_date ?? row.created_date)}
            />
            <Column
              header="CARTA DE DISMINUCIÓN"
              body={archivoBodyTemplate}
            />
          </DataTable>
        </Card>
      </div>
    </>
  );
}
