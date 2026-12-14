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
    if (!auth) {
      setLoading(false);
      return undefined;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {

      if (firebaseUser) {
        setUser(firebaseUser);

        try {
          
          await reload(firebaseUser);

          if (!firebaseUser.emailVerified) {
            await signOut(auth);

            return;
          }

          const id = firebaseUser.uid;
          const profile = await ReadProfile(id);
          setProfile(profile);
          console.log("User profile loaded:", profile);
          
        } catch (error) {
          
          console.error("Error fetching user data:", error);
          if (isMounted) setProfile(null);
          
        }
        
      } else {
        
        console.log("User logged out.");
        setUser(null);
        setProfile(null);
        
      }

      setLoading(false);
      
    });

    return () => {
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
