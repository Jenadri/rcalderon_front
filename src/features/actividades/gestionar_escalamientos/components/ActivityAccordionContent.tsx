import type { PropsWithChildren } from "react";

type Props = PropsWithChildren<{
  readOnly: boolean;
}>;

export default function ActivityAccordionContent({ readOnly, children }: Props) {
  return (
    <fieldset disabled={readOnly} className="m-0 min-w-0 border-0 p-0">
      {children}
    </fieldset>
  );
}
