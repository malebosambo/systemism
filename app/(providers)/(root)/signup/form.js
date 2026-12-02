"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  createUserWithEmailAndPassword,
  setPersistence,
  browserLocalPersistence,
  sendEmailVerification,
  signOut,
  deleteUser,
} from "firebase/auth";
import { auth } from "@/firebase";
import { WriteProfile } from "@/app/lib/firestore";

export default function SignupForm() {
  const [user, setUser] = useState({
    name: "",
    surname: "",
    email: "",
    cellphone: "",
    type: "Personal",
    password: "",
  });

  const email = user.email.trim();
  const password = user.password;

  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  function handleChange(e) {
    const { name, value } = e.target;
    setUser((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    let firebaseUser = null;

    try {
      await setPersistence(auth, browserLocalPersistence);

      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password,
      );
      firebaseUser = userCredential.user;

      // Write the profile first. Firebase Auth and Firestore are separate
      // systems, so this ensures the profile is never skipped because of an
      // email-verification failure.
      await WriteProfile({
        id: firebaseUser.uid,
        name: user.name.trim(),
        surname: user.surname.trim(),
        email: firebaseUser.email,
        cellphone: user.cellphone.trim(),
        type: user.type,
        emailVerified: false,
        walletActivated: false,
        createdDate: new Date(),
        updatedDate: null,
        address: {
          physical: "",
          postal: "",
        },
        billing: {
          accountNr: null,
          holder: "",
        },
      });

      try {
        await sendEmailVerification(firebaseUser, {
          url: `${window.location.origin}/login`,
          handleCodeInApp: false,
        });
      } catch (verificationError) {
        // The account and profile are complete. The user can request another
        // verification email from the verify-email page.
        console.error("Verification email error:", verificationError);
      }

      await signOut(auth);
      router.replace("/verify-email");
    } catch (error) {
      console.error("Signup error:", error);

      // Avoid leaving an Auth-only account when the profile write fails.
      if (firebaseUser && (error.code?.startsWith("permission-") || error.code === "permission-denied")) {
        try {
          await deleteUser(firebaseUser);
        } catch (cleanupError) {
          console.error("Unable to clean up unprovisioned Firebase user:", cleanupError);
        }
      }

      setError(getSignUpErrorMessage(error));
      setIsLoading(false);
    }
  }

  function getSignUpErrorMessage(error) {
    switch (error.code) {
      case "auth/email-already-in-use":
        return "An account with this email already exists.";
      case "auth/invalid-email":
        return "Please enter a valid email address.";
      case "auth/weak-password":
        return "Password must be at least six characters.";
      case "auth/operation-not-allowed":
        return "Email/password authentication is not enabled in Firebase.";
      case "permission-denied":
      case "firestore/permission-denied":
        return "Account creation was blocked by Firestore security rules. Please try again later.";
      default:
        return error.message || "Sign up failed. Please try again.";
    }
  }

  return (
    <main className="SignUp">
      <h1>Sign Up</h1>

      <div className="SignUp_Form">
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "25px" }}>
            <div>
              <input
                type="radio"
                name="type"
                value="Personal"
                onChange={handleChange}
                checked={user.type === "Personal"}
              />
              <label>Personal</label>
            </div>
            <div>
              <input
                type="radio"
                name="type"
                value="Business"
                onChange={handleChange}
                checked={user.type === "Business"}
              />
              <label>Business</label>
            </div>
          </div>

          <div>
            <p>First Name</p>
            <input type="text" name="name" placeholder="First Name" onChange={handleChange} value={user.name} required className="Input" />
          </div>

          <div>
            <p>Surname</p>
            <input type="text" name="surname" placeholder="Surname" onChange={handleChange} value={user.surname} required className="Input" />
          </div>

          <div>
            <p>Email</p>
            <input type="email" name="email" placeholder="Email" onChange={handleChange} value={user.email} required className="Input" />
          </div>

          <div>
            <p>Cellphone</p>
            <input type="tel" name="cellphone" placeholder="Cellphone" onChange={handleChange} value={user.cellphone} required className="Input" />
          </div>

          <div>
            <p>Password</p>
            <input type="password" name="password" placeholder="Password" onChange={handleChange} value={user.password} required className="Input" />
          </div>

          <div className="FormButtonDiv">
            <button type="submit" disabled={isLoading} className="Button">
              {isLoading ? "Creating Account..." : "Create Account"}
            </button>
          </div>

          {error && <p style={{ color: "red" }}>{error}</p>}
        </form>
      </div>

      <div>
        <p>
          Already have an account? Login{" "}
          <span className="Text">
            <Link href="/login">here</Link>
          </span>
        </p>
      </div>
    </main>
  );
}
