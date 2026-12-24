import { akashicContent } from "@/data/akashic-content";
import { AkashicSteps } from "./akashic-steps";

/** Los cuatro pasos aprobados: qué ocurre dentro de la lectura. */
export function AkashicMethod() {
  return (
    <section id="metodo" className="ak-sec ak-crema ak-metodo">
      <AkashicSteps {...akashicContent.method} />
    </section>
  );
}
