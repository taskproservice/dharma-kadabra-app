import { AiAgentDashboard } from "../../../components/ai-agent-dashboard";

export const dynamic = "force-dynamic";

/**
 * Agente de marketing · estudio de campañas.
 * No existe modelo de campañas ni API de Meta: la vista trabaja con borradores
 * locales y muestra «—» en las métricas que no se pueden medir todavía.
 */
export default function AgenteMarketingPage() {
  return <AiAgentDashboard mode="marketing" />;
}
