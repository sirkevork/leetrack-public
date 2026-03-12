// Legacy route — upload flow moved to /app/new in V2
import { redirect } from "next/navigation";

export default function UploadPage() {
  redirect("/app/new");
}
