
"use client";

import { useState } from "react";

import {
  Button,
  FieldError,
  Form,
  Input,
  Label,
  TextField,
} from "@heroui/react";

import { UserPlus } from "lucide-react";

import { AuthFormCard } from "@/components/auth/auth-form-card";
import { AuthSwitchLink } from "@/components/auth/auth-switch-link";
import { AuthDivider } from "@/components/auth/auth-divider";
import { ContinueWithGoogle } from "@/components/auth/continue-with-google";
import { ImageUploadField } from "@/components/auth/image-upload-field";
import { toast } from "@/components/ui/toast";
import { signUp } from "@/lib/auth-client";
import { useRouter } from "next/navigation";



export default function RegisterPage() {


    const router = useRouter()
  const [imgLink, setImgLink] = useState<string | null>(null);
  const [imageError, setImageError] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  // Handle image upload
  const handleImageChange = async (file: File | null) => {
    setImgLink(null);
    setImageError("");

    if (!file) return;

    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append("image", file);

      const imgBB = `https://api.imgbb.com/1/upload?key=${process.env.NEXT_PUBLIC_IMAGE_BB_API}`;

      const res = await fetch(imgBB, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        throw new Error("Image upload failed.");
      }

      const result = await res.json();

      if (!result.success || !result.data?.url) {
        throw new Error("Could not get uploaded image URL.");
      }

      const uploadedImageUrl = result.data.url;

      setImgLink(uploadedImageUrl);

      
    } catch (error) {
      console.error("Image upload error:", error);

      setImageError("Image upload failed. Please try again.");
      setImgLink(null);
    } finally {
      setIsUploading(false);
    }
  };

  // Handle registration
  const onSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isUploading) {
      setImageError("Please wait until the image upload is complete.");
      return;
    }

    const formData = new FormData(e.currentTarget);

    const userData = {
      name: String(formData.get("name") ?? ""),
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? ""),
      image: imgLink,
    };
 
    const {data, error} =  await signUp.email({
        email: userData.email,
        password: userData.password,
        name: userData.name,
        image: userData.image ?? undefined,
    })

    if(error){
        toast.add({
            type: "error",
            title: "Could not create account",
            description:
                error.message ||
                "Something went wrong while creating your account. Please try again.",
            priority: "high",
        })
        return
    }

    if(data){
        toast.add({
            type: "success",
            title: "Account created",
            description: data.user?.name
                ? `Welcome to RentForge, ${data.user.name}! Setting up your account…`
                : "Welcome to RentForge! Setting up your account…",
            timeout: 4000,
        })

        router.refresh()
        router.push('/')
    }
    
  };


  

  return (
    <AuthFormCard
      eyebrow="Create your account"
      title="Start renting in minutes"
      description="Join RentForge to book professional equipment from trusted local suppliers."
    >
      <Form
        className="flex w-full flex-col gap-5"
        onSubmit={onSubmit}
      >
        {/* Google Sign In */}
        <ContinueWithGoogle />

        <AuthDivider />

        {/* Full Name */}
        <TextField
          isRequired
          fullWidth
          name="name"
          validate={(value) => {
            if (value.length < 3) {
              return "Name must be at least 3 characters";
            }

            return null;
          }}
        >
          <Label className="text-sm font-semibold text-brand-navy">
            Full name
          </Label>

          <Input
            className="min-h-11"
            placeholder="Enter your name"
          />

          <FieldError />
        </TextField>

        {/* Profile Image */}
        <ImageUploadField
          onImageChange={handleImageChange}
        />

        {imageError && (
          <p className="text-sm text-red-500">
            {imageError}
          </p>
        )}

        {isUploading && (
          <p className="text-sm text-brand-navy">
            Uploading your profile image...
          </p>
        )}

        {imgLink && !isUploading && (
          <p className="text-sm text-green-600">
            Profile image uploaded successfully.
          </p>
        )}

        {/* Email */}
        <TextField
          isRequired
          fullWidth
          name="email"
          type="email"
          validate={(value) => {
            if (
              !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(value)
            ) {
              return "Please enter a valid email address";
            }

            return null;
          }}
        >
          <Label className="text-sm font-semibold text-brand-navy">
            Email address
          </Label>

          <Input
            className="min-h-11"
            placeholder="you@example.com"
          />

          <FieldError />
        </TextField>

        {/* Password */}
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

          <Input
            className="min-h-11"
            placeholder="Create a password"
          />

          <FieldError />
        </TextField>

        {/* Submit */}
        <Button
          type="submit"
          fullWidth
          size="lg"
          isDisabled={isUploading}
          className="mt-1 h-11 rounded-xl bg-brand-orange text-sm font-semibold text-white shadow-lg shadow-brand-orange/25 hover:bg-brand-orange/90 hover:shadow-xl hover:shadow-brand-orange/35"
        >
          <UserPlus className="size-4" aria-hidden="true" />

          {isUploading ? "Uploading image..." : "Create account"}
        </Button>
      </Form>

      <AuthSwitchLink
        prompt="Already have an account?"
        linkText="Sign in"
        href="/login"
      />
    </AuthFormCard>
  );
}
