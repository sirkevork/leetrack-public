import { createClient } from "@/utils/supabase/server";
import NewSessionWizard from "@/components/session/NewSessionWizard";

export default async function NewSessionPage() {
  // Pull the user's default DAW and genre preferences from their profile
  // so the wizard can pre-select them
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let defaultDaw = "";
  let defaultGenres: string[] = [];

  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("primary_daw, genre_preferences")
      .eq("id", user.id)
      .single();

    defaultDaw = profile?.primary_daw || "";
    defaultGenres = profile?.genre_preferences || [];
  }

  return (
    <div className="min-h-screen bg-background relative overflow-hidden py-12 px-6">
      {/* Background glows */}
      <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-primary/6 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-3xl mx-auto">
        <div className="mb-10 text-center">
          <h1 className="text-3xl font-bold font-sans text-foreground mb-3">
            New Coaching Session
          </h1>
          <p className="text-muted font-sans">
            Upload your track, tell us where you are stuck, and get coaching
            that actually listens.
          </p>
        </div>

        <NewSessionWizard defaultDaw={defaultDaw} defaultGenres={defaultGenres} />
      </div>
    </div>
  );
}
