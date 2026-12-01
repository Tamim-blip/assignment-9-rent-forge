"use client";

import {
  Button,

  FieldError,
  Form,
  Input,
  Label,
  TextField,
} from "@heroui/react";
import { LogIn } from "lucide-react";

import { AuthDivider } from "@/components/auth/auth-divider";
import { AuthFormCard } from "@/components/auth/auth-form-card";
import { AuthSwitchLink } from "@/components/auth/auth-switch-link";
import { ContinueWithGoogle } from "@/components/auth/continue-with-google";
import { toast } from "@/components/ui/toast";
import { signIn } from "@/lib/auth-client";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();

  const onSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const userData = Object.fromEntries(formData.entries());

    const { data, error } = await signIn.email({
      email: userData.email as string,
      password: userData.password as string,
    });

    if (error) {
      toast.add({
        type: "error",
        title: "Sign in failed",
        description:
          error.message ||
          "We couldn't sign you in. Check your email and password and try again.",
        priority: "high",
      });
      return;
    }

    if (data) {
      toast.add({
        type: "success",
        title: "Welcome back!",
        description: data.user?.name
          ? `Signed in as ${data.user.name}. Taking you home…`
          : "You're signed in. Taking you home…",
        timeout: 4000,
      });

      router.refresh();
      router.push("/");
    }
  };

  return (
    <AuthFormCard
      eyebrow="Welcome back"
      title="Sign in to RentForge"
      description="Access your bookings, saved equipment, and rental history in one place."
    >
      <Form className="flex w-full flex-col gap-5" onSubmit={onSubmit}>
        <ContinueWithGoogle />
        <AuthDivider />

        <TextField
          isRequired
          fullWidth
          name="email"
          type="email"
          validate={(value) => {
            if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(value)) {
              return "Please enter a valid email address";
            }

            return null;
          }}
        >
          <Label className="text-sm font-semibold text-brand-navy">
            Email address
          </Label>
          <Input className="min-h-11" placeholder="you@example.com" />
          <FieldError />
        </TextField>

        <TextField
          isRequired
          fullWidth
          minLength={8}
          name="password"
          type="password"
          validate={(value) => {
            if (value.length < 8) {
              return "Password must be at least 8 characters";
            }
            if (!/[A-Z]/.test(value)) {
              return "Password must contain at least one uppercase letter";
            }
            if (!/[0-9]/.test(value)) {
              return "Password must contain at least one number";
            }

            return null;
          }}
        >
          <Label className="text-sm font-semibold text-brand-navy">
            Password
          </Label>
          <Input className="min-h-11" placeholder="Enter your password" />
          
          <FieldError />
        </TextField>

        <Button
          type="submit"
          fullWidth
          size="lg"
          className="mt-1 h-11 rounded-xl bg-brand-orange text-sm font-semibold text-white shadow-lg shadow-brand-orange/25 hover:bg-brand-orange/90 hover:shadow-xl hover:shadow-brand-orange/35"
        >
          <LogIn className="size-4" aria-hidden="true" />
          Sign in
        </Button>

      </Form>

      <AuthSwitchLink
        prompt="Don't have an account?"
        linkText="Create one"
        href="/register"
      />
    </AuthFormCard>
  );
}
