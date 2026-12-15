"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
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
    let authChangeId = 0;

    const unsubscribe = onAuthStateChanged(
      auth,
      async (firebaseUser) => {
        const currentChangeId = ++authChangeId;

        if (!firebaseUser) {
          setUser(null);
          setProfile(null);
          setLoading(false);
          return;
        }

        setUser(firebaseUser);
        setProfile(null);
        setLoading(true);

        try {
          const dbProfile = await ReadProfile(firebaseUser);

          if (isMounted && currentChangeId === authChangeId) {
            setProfile(dbProfile);
          }
        } catch (error) {
          console.error("Error fetching user profile:", error);

          if (isMounted && currentChangeId === authChangeId) {
            setProfile(null);
          }
        } finally {
          if (isMounted && currentChangeId === authChangeId) {
            setLoading(false);
          }
        }
      },
      (error) => {
        console.error("Error observing authentication state:", error);

        if (isMounted) {
          setUser(null);
          setProfile(null);
          setLoading(false);
        }
      }
    );

    return () => {
      isMounted = false;
      authChangeId++;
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
