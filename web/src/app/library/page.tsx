// Legacy route — track library moved to /app/tracks in V2
import { redirect } from "next/navigation";

export default function LibraryRedirect() {
  redirect("/app/tracks");
}
