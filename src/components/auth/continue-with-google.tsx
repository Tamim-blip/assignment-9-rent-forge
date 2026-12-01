"use client";

import { toast } from "@/components/ui/toast";
import { signIn } from "@/lib/auth-client";
import { Button } from "@heroui/react";

function GoogleIcon() {

  
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      className="size-5 shrink-0"
    >
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.57 5.57 0 0 1-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09A11.99 11.99 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29A7.2 7.2 0 0 1 4.89 12c0-.8.14-1.57.38-2.29V6.62H1.29A11.99 11.99 0 0 0 0 12c0 1.94.46 3.77 1.29 5.38l3.98-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.69 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75Z"
      />
    </svg>
  );
}

export function ContinueWithGoogle() {
  const handleGoogleSignIn = async () => {
    const toastId = toast.add({
      type: "loading",
      title: "Connecting to Google",
      description: "Opening Google sign-in. Please wait…",
      timeout: 0,
    });

    try {
      const result = await signIn.social({
        provider: "google",
        callbackURL: "/",
      });

      if (result?.error) {
        toast.update(toastId, {
          type: "error",
          title: "Google sign-in failed",
          description:
            result.error.message ||
            "We couldn't connect to Google. Please try again.",
          timeout: 6000,
          priority: "high",
        });
        return;
      }

      toast.update(toastId, {
        type: "success",
        title: "Redirecting to Google",
        description: "Finish signing in from the Google window.",
        timeout: 4000,
      });
    } catch (error) {
      toast.update(toastId, {
        type: "error",
        title: "Google sign-in failed",
        description:
          error instanceof Error
            ? error.message
            : "Something went wrong while connecting to Google. Please try again.",
        timeout: 6000,
        priority: "high",
      });
    }
  };

  return (
    <Button
      onClick={handleGoogleSignIn}
      type="button"
      variant="outline"
      fullWidth
      className="h-11 rounded-xl border-border bg-white text-sm font-semibold text-foreground shadow-sm hover:bg-secondary/60"
    >
      <GoogleIcon />
      Continue with Google
    </Button>
  );
}
