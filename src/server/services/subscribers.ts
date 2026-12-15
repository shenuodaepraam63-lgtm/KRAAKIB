import { createBackendClient } from "@/server/integrations/backend-client";
import { canUseLiveData } from "@/server/services/fallback";

export type Subscriber = {
  id: string;
  email: string;
  locale: string | null;
  source: string | null;
  is_active: boolean;
  created_at: string;
};

export async function getSubscribers(): Promise<{
  items: Subscriber[];
  unavailable: boolean;
}> {
  if (!canUseLiveData()) return { items: [], unavailable: true };
  try {
    const supabase = createBackendClient();
    const { data, error } = await supabase
      .from("subscribers")
      .select("id, email, locale, source, is_active, created_at")
      .order("created_at", { ascending: false })
      .limit(500);
    if (error) throw new Error(error.message);
    return { items: (data ?? []) as Subscriber[], unavailable: false };
  } catch {
    return { items: [], unavailable: true };
  }
}
