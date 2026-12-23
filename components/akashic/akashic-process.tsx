import { akashicContent } from "@/data/akashic-content";
import { Escena } from "./akashic-motion";
import { Polvo } from "./akashic-shared";
import { AkashicSteps } from "./akashic-steps";

/** De la pregunta a la cita: cómo se llega a la sesión. */
export function AkashicProcess() {
  return (
    <Escena id="proceso" className="ak-sec ak-tinta">
      <Polvo n={14} />
      <AkashicSteps {...akashicContent.process} />
    </Escena>
  );
}
