import { getPostAuthRoute, setSessionFromUrl } from "@/lib/auth";
import { supabase } from "@/lib/supabase";
import { Session } from "@supabase/supabase-js";
import * as Linking from "expo-linking";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";

/** Gives the root navigator time to mount before redirecting. */
const REDIRECT_DELAY = 100;

/**
 * Tracks the session for the root layout, signs in from deep links and sends
 * new users to the onboarding. `ready` turns true once the session is known.
 */
export function useAuthGate() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const hasRedirectedRef = useRef(false);

  useEffect(() => {
    const handleSession = async (session: Session | null) => {
      setSession(session);
      if (!session) {
        hasRedirectedRef.current = false;
        return;
      }
      const route = await getPostAuthRoute();
      if (route === "/onboarding/welcome" && !hasRedirectedRef.current) {
        hasRedirectedRef.current = true;
        setTimeout(() => router.replace(route), REDIRECT_DELAY);
      }
    };

    supabase.auth.getSession().then(async ({ data }) => {
      await handleSession(data.session);
      setReady(true);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, session) => handleSession(session),
    );

    const handleDeepLink = (url: string | null) => {
      if (url?.includes("access_token")) setSessionFromUrl(url);
    };
    Linking.getInitialURL().then(handleDeepLink);
    const linkSubscription = Linking.addEventListener("url", ({ url }) =>
      handleDeepLink(url),
    );

    return () => {
      authListener.subscription.unsubscribe();
      linkSubscription.remove();
    };
  }, []);

  return { session, ready };
}
