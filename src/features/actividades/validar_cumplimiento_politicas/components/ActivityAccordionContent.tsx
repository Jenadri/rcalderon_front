import type { PropsWithChildren } from "react";

type Props = PropsWithChildren<{
  readOnly: boolean;
}>;

/**
 * Envuelve el contenido de una actividad embebida en un panel de area de
 * Cumplimiento y lo deshabilita completo cuando corresponde renderizarlo en
 * modo historico de solo lectura.
 */
export default function ActivityAccordionContent({ readOnly, children }: Props) {
  return (
    <fieldset disabled={readOnly} className="m-0 min-w-0 border-0 p-0">
      {children}
    </fieldset>
  );
}
