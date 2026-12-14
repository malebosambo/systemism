'use client';

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword, setPersistence, browserLocalPersistence, signOut } from "firebase/auth";
import { auth } from "@/firebase";
import { ReadProfile, UpdateProfile } from "@/app/lib/firestore";

export default function LoginForm() {
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      
      await setPersistence(auth, browserLocalPersistence);

      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      console.log("✅ Login successful:", userCredential.user.email);
      
      const firebaseUser = userCredential.user;
      
      await firebaseUser.reload();
      
      if (!firebaseUser.emailVerified) {
        await signOut(auth);
        router.replace("/verify-email");
        return;
      }
      
      const profile = await ReadProfile(firebaseUser.uid);

      if (!profile) {
        await signOut(auth);
        throw new Error(
          "Your account profile could not be found. Please contact support.",
        );
      }

      const emailVerified = { emailVerified: true };
      
      if (!profile.emailVerified) {
        await UpdateProfile(emailVerified, profile.id);
      }
     
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setIsLoading(false);

      router.push("/dashboard");
      
    } catch (error) {
      
      console.error("Login error:", error.message);
      setError(error.message || "Login failed. Please try again.");
      setIsLoading(false);
      
    }
  }

  return (
    <main className="Login">
      
      <h1>Login</h1>
      
      <div className="Login_Form">
        <form onSubmit={handleSubmit}>
          <div>
            <p>Email</p>
            <input type="email" name="email" placeholder="Email" onChange={(e) => setEmail(e.target.value)} value={email} required className="Input" /></div>
          
          <div>
            <p>Password</p>
            <input type="password" name="password" placeholder="Password" onChange={(e) => setPassword(e.target.value)} value={password} required className="Input" />
          </div>
          
          <div style={{ marginBottom: "20px" }}><button type="submit" className="Button">Login</button></div>
        </form>
      </div>
      
      <div><p>Reset password <span style={{ fontColor: "blue" }}><Link href="/reset-password">here</Link></span></p></div>
      
      <div><hr /></div>
      
      <div><p>Do not have an account? Sign up <span><Link href="/signup"><span style={{ fontColor: "blue" }}>here</span></Link></span></p></div>
      
    </main>
  )
}
