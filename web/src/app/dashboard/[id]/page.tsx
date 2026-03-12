// Legacy route — coaching sessions moved to /app/session/[id] in V2
import { redirect } from "next/navigation";

export default function LegacyDashboard({
  params,
}: {
  params: { id: string };
}) {
  redirect(`/app/session/${params.id}`);
}
