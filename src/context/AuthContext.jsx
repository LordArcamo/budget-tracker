import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { isSupabaseConfigured, supabase } from "../lib/supabase";

const AuthContext = createContext(null);
const DEMO_USER = {
  id: "local-demo-user",
  email: "demo@peso.local",
  user_metadata: { full_name: "Lord Arcamo" },
};

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => {
    if (isSupabaseConfigured) return null;
    try {
      const saved = localStorage.getItem("peso-demo-session");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    if (!supabase) return undefined;

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setLoading(false);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  const value = useMemo(() => ({
    user: session?.user ?? null,
    loading,
    configured: isSupabaseConfigured,
    async signIn(email, password) {
      if (!supabase) {
        const nextSession = { user: { ...DEMO_USER, email: email || DEMO_USER.email } };
        localStorage.setItem("peso-demo-session", JSON.stringify(nextSession));
        setSession(nextSession);
        return { error: null };
      }
      return supabase.auth.signInWithPassword({ email, password });
    },
    async signUp(email, password, fullName) {
      if (!supabase) {
        const nextSession = { user: { ...DEMO_USER, email, user_metadata: { full_name: fullName || "Lord Arcamo" } } };
        localStorage.setItem("peso-demo-session", JSON.stringify(nextSession));
        setSession(nextSession);
        return { error: null, needsConfirmation: false };
      }
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } },
      });
      return { data, error, needsConfirmation: !data.session && !error };
    },
    async signOut() {
      if (!supabase) {
        localStorage.removeItem("peso-demo-session");
        setSession(null);
        return;
      }
      await supabase.auth.signOut();
    },
  }), [session, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
