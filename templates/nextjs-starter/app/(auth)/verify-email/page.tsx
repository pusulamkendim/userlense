"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useAuth, getErrorMessage } from "@userlense/react";
import { AuthError } from "@userlense/client";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const router = useRouter();
  const { verifyEmail } = useAuth();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!token) {
      setErrorMsg("No verification token found in the URL.");
      setStatus("error");
      return;
    }
    verifyEmail(token)
      .then(() => setStatus("success"))
      .catch((err) => {
        const code = err instanceof AuthError ? err.code : "UNKNOWN";
        setErrorMsg(getErrorMessage(code));
        setStatus("error");
      });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ textAlign: "center" }}>
        {status === "loading" && (
          <>
            <span className="spinner" style={{ display: "inline-block", marginBottom: 16 }} />
            <p className="auth-subheading">Verifying your email…</p>
          </>
        )}

        {status === "success" && (
          <>
            <h1 className="auth-heading">Email verified!</h1>
            <p className="auth-subheading">Your account is now active. You can sign in.</p>
            <button
              className="btn btn-primary btn-full"
              style={{ marginTop: 24 }}
              onClick={() => router.push("/login")}
            >
              Sign in
            </button>
          </>
        )}

        {status === "error" && (
          <>
            <h1 className="auth-heading">Verification failed</h1>
            <p className="auth-subheading">{errorMsg}</p>
            <button
              className="btn btn-secondary btn-full"
              style={{ marginTop: 24 }}
              onClick={() => router.push("/login")}
            >
              Back to sign in
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="auth-page"><div className="auth-card" /></div>}>
      <VerifyEmailContent />
    </Suspense>
  );
}
