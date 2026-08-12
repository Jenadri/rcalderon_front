import { Button } from "primereact/button";
import { useEmbeddedActivity } from "@/shared/contexts/EmbeddedActivityContext";

interface FormActionsProps {
  isDisabled: boolean;
  canAdvance: boolean;
  isBusy: boolean;
  saveIsPending?: boolean;
  avanzarIsPending?: boolean;
  disableActions?: boolean;
  onEditar?: () => void;
  onGuardar?: () => void;
  onAvanzar?: () => void;
  onSalir?: () => void;
  showEditar?: boolean;
  showGuardar?: boolean;
  showAvanzar?: boolean;
  showSalir?: boolean;
}

export default function FormActions({
  isDisabled,
  canAdvance,
  isBusy,
  saveIsPending,
  avanzarIsPending,
  disableActions = false,
  onEditar,
  onGuardar,
  onAvanzar,
  onSalir,
  showEditar = true,
  showGuardar = true,
  showAvanzar = true,
  showSalir = true,
}: FormActionsProps) {
  const isEmbeddedActivity = useEmbeddedActivity();
  const shouldShowSalir = showSalir && !isEmbeddedActivity;

  return (
    /* Agregamos la clase 'form-actions' aquí. Esto garantiza que los estilos de PrimeReact
      (como el color de la letra o los bordes de los botones con severity) se hereden
      exactamente igual que antes.
    */
    <div className="form-actions-container form-actions flex gap-2 flex-wrap">
      {showEditar && (
        <Button
          type="button"
          label="Editar"
          icon="pi pi-pencil"
          severity="info"
          outlined
          onClick={onEditar}
          disabled={isBusy || disableActions || !isDisabled}
          className="btn-responsive"
        />
      )}
      {showGuardar && (
        <Button
          type="button"
          label={saveIsPending ? "Guardando..." : "Guardar"}
          icon="pi pi-save"
          severity="success"
          onClick={onGuardar}
          disabled={isBusy || disableActions || isDisabled}
          className="btn-responsive"
        />
      )}
      {showAvanzar && (
        <Button
          type="button"
          label={avanzarIsPending ? "Avanzando..." : "Avanzar"}
          icon="pi pi-arrow-right"
          severity="warning"
          onClick={onAvanzar}
          disabled={isBusy || disableActions || !canAdvance}
          className="btn-responsive"
        />
      )}
      {shouldShowSalir && (
        <Button
          type="button"
          label="Salir"
          icon="pi pi-sign-out"
          severity="secondary"
          outlined
          onClick={onSalir}
          disabled={isBusy}
          className="btn-responsive"
        />
      )}
    </div>
  );
}