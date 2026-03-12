import { createClient } from "@/utils/supabase/server";
import PublicNavbar from "@/components/marketing/PublicNavbar";
import PublicFooter from "@/components/marketing/PublicFooter";
import SmoothScrollProvider from "@/components/providers/SmoothScrollProvider";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <SmoothScrollProvider>
      <div className="flex flex-col min-h-screen">
        <PublicNavbar user={user} />
        <main className="flex-1 flex flex-col relative z-10 w-full">
          {children}
        </main>
        <PublicFooter />
      </div>
    </SmoothScrollProvider>
  );
}
