import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Toast } from 'primereact/toast';

import { getErrorMessage } from '@/core/errors/getErrorMessage';
import FormActions from '@/shared/components/FormActions';
import { useEncabezado } from '@/features/encabezado/hooks/useEncabezado';
import {
  buildInitialReservarCobertura,
  normalizeReservarCobertura,
  validateReservarCobertura,
  ID_ACTIVIDAD_RESERVAR_COBERTURA,
  type ReservarCobertura,
} from '../models/reservarCobertura';
import { EMPTY_CONTROLES_RESERVAR_COBERTURA } from '../models/catalogo';
import { buildEmptyBeneficiario, type ReservarCoberturaBeneficiario } from '../models/beneficiario';
import { useReservarCobertura } from '../hooks/useReservarCobertura';
import { useReservarCoberturaControles } from '../hooks/useReservarCoberturaControles';
import { useGuardarReservarCobertura } from '../hooks/useGuardarReservarCobertura';
import { useAvanzarReservarCobertura } from '../hooks/useAvanzarReservarCobertura';
import { useBeneficiarios } from '../hooks/useBeneficiarios';
import { useGuardarBeneficiario } from '../hooks/useGuardarBeneficiario';
import { useEliminarBeneficiario } from '../hooks/useEliminarBeneficiario';
import type { CatalogoOpcionCobertura } from '@/features/actividades/gestion_cobertura/models/gestionCobertura';
import ReservarCoberturaForm from './ReservarCoberturaForm';
import BeneficiariosTable from './BeneficiariosTable';
import BeneficiarioModal from './BeneficiarioModal';

type Props = {
  idExpediente: number;
  tipoSubsidio: string | null;
  tiposSubsidioOptions: CatalogoOpcionCobertura[];
  onAdvanced?: () => void | Promise<void>;
};

export default function ReservarCoberturaComponent({
  idExpediente,
  tipoSubsidio: tipoSubsidioCode,
  tiposSubsidioOptions,
  onAdvanced,
}: Props) {
  const toast = useRef<Toast>(null);
  const navigate = useNavigate();
  const hasHydratedRef = useRef(false);

  const [form, setForm] = useState<ReservarCobertura>(
    buildInitialReservarCobertura(idExpediente),
  );
  const [invalidFields, setInvalidFields] = useState<Set<string>>(new Set());
  const [isDisabled, setIsDisabled] = useState(true);
  const [isBusy, setIsBusy] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);

  const [beneficiarioModalVisible, setBeneficiarioModalVisible] = useState(false);
  const [beneficiarioDraft, setBeneficiarioDraft] = useState<ReservarCoberturaBeneficiario>(
    buildEmptyBeneficiario(idExpediente),
  );

  const { data } = useReservarCobertura(idExpediente);
  const { data: encabezadoData } = useEncabezado(idExpediente, ID_ACTIVIDAD_RESERVAR_COBERTURA);
  const { data: controlesData } = useReservarCoberturaControles();
  const { data: beneficiariosData } = useBeneficiarios(idExpediente);

  const guardarMutation = useGuardarReservarCobertura();
  const avanzarMutation = useAvanzarReservarCobertura();
  const guardarBeneficiarioMutation = useGuardarBeneficiario();
  const eliminarBeneficiarioMutation = useEliminarBeneficiario();

  const controles = controlesData?.status && controlesData.detail
    ? controlesData.detail
    : EMPTY_CONTROLES_RESERVAR_COBERTURA;
  const beneficiarios = beneficiariosData?.status ? beneficiariosData.detail ?? [] : [];

  const tipoSubsidioLabel =
    tiposSubsidioOptions.find((opcion) => opcion.code === tipoSubsidioCode)?.description
    ?? tipoSubsidioCode
    ?? 'Sin definir';

  useEffect(() => {
    if (hasHydratedRef.current) return;

    if (data?.status && data.detail) {
      setForm(normalizeReservarCobertura(data.detail, idExpediente));
      setIsDisabled(true);
      hasHydratedRef.current = true;
      setIsHydrated(true);
    } else if (data) {
      setForm(buildInitialReservarCobertura(idExpediente));
      setIsDisabled(false);
      hasHydratedRef.current = true;
      setIsHydrated(true);
    }
  }, [data, idExpediente]);

  useEffect(() => {
    if (!isHydrated) return;
    if (!encabezadoData?.status || !encabezadoData.detail) return;

    const detalle = encabezadoData.detail;
    const oficina = detalle.codigo_oficina_bbva
      ? `${detalle.codigo_oficina_bbva} - ${detalle.descripcion_oficina_bbva ?? ''}`.trim()
      : detalle.descripcion_oficina_bbva ?? null;

    setForm((prev) => ({
      ...prev,
      canal: detalle.canal_originacion ?? null,
      oficina,
    }));
  }, [isHydrated, encabezadoData]);

  const updateField = <K extends keyof ReservarCobertura>(
    field: K,
    value: ReservarCobertura[K],
  ) => {
    setInvalidFields((prev) => {
      if (!prev.has(field as string)) return prev;
      const next = new Set(prev);
      next.delete(field as string);
      return next;
    });
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleEditar = () => {
    setInvalidFields(new Set());
    setIsDisabled(false);
  };

  const handleGuardar = async () => {
    if (!idExpediente || idExpediente <= 0) {
      toast.current?.show({
        severity: 'warn',
        summary: 'Atención',
        detail: 'El expediente es obligatorio.',
        life: 4000,
      });
      return;
    }

    const missing = validateReservarCobertura(form, tipoSubsidioCode);
    if (missing.size > 0) {
      setInvalidFields(missing);
      toast.current?.show({
        severity: 'warn',
        summary: 'Validación',
        detail: 'Datos Obligatorios Faltantes',
        life: 4000,
      });
      return;
    }

    setInvalidFields(new Set());

    try {
      setIsBusy(true);
      const response = await guardarMutation.mutateAsync({ ...form, id_expediente: idExpediente });

      if (response.status) {
        // await onAdvanced?.();

        toast.current?.show({
          severity: 'success',
          summary: 'Éxito',
          detail: 'Reservar Cobertura guardado correctamente',
          life: 3000,
        });
        setForm(normalizeReservarCobertura(response.detail ?? form, idExpediente));
        setIsDisabled(true);
      } else {
        toast.current?.show({
          severity: 'warn',
          summary: 'Atención',
          detail: response.message || 'No se pudo guardar Reservar Cobertura.',
          life: 4000,
        });
      }
    } catch (error) {
      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: getErrorMessage(error),
        life: 4000,
      });
    } finally {
      setIsBusy(false);
    }
  };

  const handleAvanzar = async () => {
    const missing = validateReservarCobertura(form, tipoSubsidioCode);
    if (form.id <= 0 || missing.size > 0) {
      setInvalidFields(missing);
      toast.current?.show({
        severity: 'warn',
        summary: 'Validación',
        detail: 'Debe guardar Reservar Cobertura antes de avanzar.',
        life: 4000,
      });
      return;
    }

    try {
      setIsBusy(true);
      const response = await avanzarMutation.mutateAsync(idExpediente);

      if (response.status) {
        toast.current?.show({
          severity: 'success',
          summary: 'Éxito',
          detail: 'Actividad avanzada correctamente',
          life: 3000,
        });
        await onAdvanced?.();
      } else {
        toast.current?.show({
          severity: 'warn',
          summary: 'Atención',
          detail: response.message || 'No se pudo avanzar la actividad.',
          life: 4000,
        });
      }
    } catch (error) {
      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: getErrorMessage(error),
        life: 4000,
      });
    } finally {
      setIsBusy(false);
    }
  };

  const handleSalir = () => {
    navigate('/home/bandeja');
  };

  const handleAddBeneficiario = () => {
    setBeneficiarioDraft(buildEmptyBeneficiario(idExpediente));
    setBeneficiarioModalVisible(true);
  };

  const handleEditBeneficiario = (row: ReservarCoberturaBeneficiario) => {
    setBeneficiarioDraft(row);
    setBeneficiarioModalVisible(true);
  };

  const handleRemoveBeneficiario = async (row: ReservarCoberturaBeneficiario) => {
    if (!row.id) return;

    try {
      const response = await eliminarBeneficiarioMutation.mutateAsync({
        id_expediente: idExpediente,
        id_beneficiario: row.id,
      });

      if (response.status) {
        toast.current?.show({
          severity: 'success',
          summary: 'Éxito',
          detail: 'Beneficiario eliminado correctamente',
          life: 3000,
        });
      } else {
        toast.current?.show({
          severity: 'warn',
          summary: 'Atención',
          detail: response.message || 'No se pudo eliminar el beneficiario.',
          life: 4000,
        });
      }
    } catch (error) {
      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: getErrorMessage(error),
        life: 4000,
      });
    }
  };

  const handleSaveBeneficiario = async (value: ReservarCoberturaBeneficiario) => {
    try {
      const response = await guardarBeneficiarioMutation.mutateAsync({
        id_expediente: idExpediente,
        data: value,
      });

      if (response.status) {
        toast.current?.show({
          severity: 'success',
          summary: 'Éxito',
          detail: 'Beneficiario guardado correctamente',
          life: 3000,
        });
        setBeneficiarioModalVisible(false);
      } else {
        toast.current?.show({
          severity: 'warn',
          summary: 'Atención',
          detail: response.message || 'No se pudo guardar el beneficiario.',
          life: 4000,
        });
      }
    } catch (error) {
      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: getErrorMessage(error),
        life: 4000,
      });
    }
  };

  return (
    <div className="flex flex-col gap-6 py-2">
      <Toast ref={toast} />

      <div className="flex items-center gap-3 rounded-md border border-blue-200 bg-blue-50 px-4 py-3">
        <span className="text-xs font-semibold uppercase tracking-wide text-blue-700">
          Tipo de Subsidio
        </span>
        <span className="text-base font-bold text-blue-900">{tipoSubsidioLabel}</span>
      </div>

      <BeneficiariosTable
        beneficiarios={beneficiarios}
        tipoIdentificacionOptions={controles.tipo_identificacion}
        canEdit={!isDisabled}
        onAdd={handleAddBeneficiario}
        onEdit={handleEditBeneficiario}
        onRemove={handleRemoveBeneficiario}
      />

      <BeneficiarioModal
        visible={beneficiarioModalVisible}
        value={beneficiarioDraft}
        tipoIdentificacionOptions={controles.tipo_identificacion}
        isSaving={guardarBeneficiarioMutation.isPending}
        onHide={() => setBeneficiarioModalVisible(false)}
        onSave={handleSaveBeneficiario}
      />

      <div className="border-t border-gray-200 pt-5 sm:pt-6">
        <h3 className="mb-3 text-base font-semibold sm:mb-4 sm:text-lg">Datos de la Solicitud</h3>
        <ReservarCoberturaForm
          form={form}
          controles={controles}
          isDisabled={isDisabled}
          invalidFields={invalidFields}
          updateField={updateField}
          tipoSubsidio={tipoSubsidioCode}
        />
      </div>

      <FormActions
        isDisabled={isDisabled}
        canAdvance={form.id > 0}
        isBusy={isBusy}
        saveIsPending={guardarMutation.isPending}
        avanzarIsPending={avanzarMutation.isPending}
        onEditar={handleEditar}
        onGuardar={handleGuardar}
        onAvanzar={handleAvanzar}
        onSalir={handleSalir}
      />
    </div>
  );
}
