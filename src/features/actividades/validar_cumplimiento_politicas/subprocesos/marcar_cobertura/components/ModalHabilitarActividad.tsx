
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';

type Props = {
  visible: boolean;
  isSaving?: boolean;
  onConfirm: () => void;
  onHide: () => void;
};

export default function ModalHabilitarActividad({
  visible,
  isSaving = false,
  onConfirm,
  onHide,
}: Props) {
  const footer = (
    <div className="flex justify-end gap-2">
      <Button
        type="button"
        label="No"
        icon="pi pi-times"
        severity="secondary"
        outlined
        disabled={isSaving}
        onClick={onHide}
      />
      <Button
        type="button"
        label={isSaving ? 'Habilitando...' : 'Sí'}
        icon="pi pi-check"
        severity="warning"
        disabled={isSaving}
        onClick={onConfirm}
      />
    </div>
  );

  return (
    <Dialog
      header="Habilitar Actividad"
      visible={visible}
      onHide={onHide}
      footer={footer}
      modal
      closable={!isSaving}
      className="w-full md:w-6/12 lg:w-4/12"
    >
      <p className="text-sm text-gray-700">
        Tu actividad va a habilitarse y no podrá volver al estado inhabilitado, ¿Estás seguro de
        continuar?
      </p>
    </Dialog>
  );
}


