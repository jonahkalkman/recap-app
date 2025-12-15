import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";

// Check if we're in a server-side environment (static rendering)
const isServer = typeof window === "undefined";

// Only use AsyncStorage in client-side environments
const storageAdapter = isServer
  ? {
      getItem: async () => null,
      setItem: async () => {},
      removeItem: async () => {},
    }
  : AsyncStorage;

export const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL!,
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!,
  {
    auth: {
      storage: storageAdapter,
      autoRefreshToken: true,
      persistSession: !isServer,
      detectSessionInUrl: false,
    },
  }
);
