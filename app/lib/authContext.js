"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, reload, signOut } from "firebase/auth";
import { auth } from "../../firebase";
import { ReadProfile } from "./firestore";

const AuthContext = createContext({
  user: null,
  profile: null,
  loading: true,
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!isMounted) return;

      if (!firebaseUser) {
        setUser(null);
        setProfile(null);
        setLoading(false);
        return;
      }

      try {
        await reload(firebaseUser);

        if (!firebaseUser.emailVerified) {
          await signOut(auth);
          if (!isMounted) return;
          setUser(null);
          setProfile(null);
          setLoading(false);
          return;
        }

        const dbProfile = await ReadProfile(firebaseUser);
        if (!isMounted) return;

        setUser(firebaseUser);
        setProfile(dbProfile);
      } catch (error) {
        console.error("Error fetching user data:", error);
        if (!isMounted) return;
        setUser(null);
        setProfile(null);
      } finally {
        if (isMounted) setLoading(false);
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, profile, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
