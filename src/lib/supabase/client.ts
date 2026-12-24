import { createBrowserClient } from "@supabase/ssr";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { Capacitor } from "@capacitor/core";

let nativeClient: ReturnType<typeof createSupabaseClient> | null = null;

export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error(
      "Supabase is not configured for this published app. Add the Supabase publishable key in GitHub repository Actions variables."
    );
  }

  // Native Capacitor WebViews should persist Auth sessions in localStorage.
  // The web PWA continues using @supabase/ssr cookie storage.
  if (typeof window !== "undefined" && Capacitor.isNativePlatform()) {
    if (!nativeClient) {
      nativeClient = createSupabaseClient(url, key, {
        auth: {
          storage: window.localStorage,
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: false,
          flowType: "pkce",
        },
      });
    }
    return nativeClient;
  }

  return createBrowserClient(url, key);
}
