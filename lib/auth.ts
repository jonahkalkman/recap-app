import { hasCompletedOnboarding } from "@/lib/onboarding";
import { supabase } from "@/lib/supabase";
import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";

const redirectTo = Linking.createURL("auth/callback");

/**
 * Supabase returns the session tokens in the hash fragment of the redirect URL.
 * Returns whether a session was set.
 */
export async function setSessionFromUrl(url: string): Promise<boolean> {
  const params = new URLSearchParams(new URL(url).hash.slice(1));
  const access_token = params.get("access_token");
  const refresh_token = params.get("refresh_token");
  if (!access_token || !refresh_token) return false;

  const { error } = await supabase.auth.setSession({
    access_token,
    refresh_token,
  });
  if (error) {
    console.error("Error setting session:", error);
    return false;
  }
  return true;
}

/** Sign in through the provider's web page in an in-app browser. */
export async function signInWithOAuth(
  provider: "google" | "apple",
): Promise<void> {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo, skipBrowserRedirect: true },
  });

  if (error) {
    console.error(`${provider} sign in error:`, error);
    return;
  }
  if (!data.url) return;

  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (result.type === "success") await setSessionFromUrl(result.url);
}

/** Where to send a user who just signed in. */
export async function getPostAuthRoute() {
  return (await hasCompletedOnboarding()) ? "/(tabs)" : "/onboarding/welcome";
}
