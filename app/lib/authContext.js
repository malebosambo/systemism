"use client";

import { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, reload, signOut } from 'firebase/auth';
import { auth } from '../../firebase';
import { ReadProfile } from './firestore';

const AuthContext = createContext({
  user: null,
  profile: null,
  loading: true
});

export function AuthProvider({ children }) {
  
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {

    let isMounted = true;
    
    // Subscribe to auth state changes
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {

      if (!isMounted) return;
      
      if (firebaseUser) {

        setUser(firebaseUser);
      
        try {
        
          if (!firebaseUser.emailVerified) {
          
            await signOut(auth);
          
            return;
          }
          
          const firestoreProfile = await ReadProfile(firebaseUser.uid);
          
          if (isMounted) setProfile(firestoreProfile);
        
          console.log("User profile loaded:", firestoreProfile);
        
        } catch (error) {
        
          console.error('Error fetching user data:', error);
      
        }

      } else {

        setUser(null);
        setProfile(null);

      }

      if (isMounted) setLoading(false);
    
    });

    return () => {
      isMounted = false;
      unsubscribe();
    }
    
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
