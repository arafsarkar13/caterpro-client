"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const passwordRule = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,64}$/;

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    image: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  function validate() {
    const newErrors = {};
    if (form.name.trim().length < 2) newErrors.name = "Enter your full name.";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) newErrors.email = "Enter a valid email address.";
    if (form.phone && !/^\+?[0-9]{10,15}$/.test(form.phone)) newErrors.phone = "Enter 10 to 15 digits.";
    if (form.image && !/^https?:\/\/\S+$/.test(form.image)) newErrors.image = "Enter a full image link starting with http.";
    if (!passwordRule.test(form.password)) {
      newErrors.password = "Use 8+ characters with an uppercase letter, a lowercase letter and a number.";
    }
    if (form.confirmPassword !== form.password) newErrors.confirmPassword = "Passwords do not match.";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!validate()) return;

    setLoading(true);
    const { error } = await authClient.signUp.email({
      name: form.name.trim(),
      email: form.email,
      password: form.password,
      image: form.image || undefined,
      phone: form.phone || undefined,
    });
    setLoading(false);

    if (error) {
      toast.error(error.message || "Registration failed. Please try again.");
      return;
    }

    toast.success("Account created. Welcome to CaterPro!");
    router.push("/dashboard");
    router.refresh();
  }

  async function handleGoogle() {
    await authClient.signIn.social({ provider: "google", callbackURL: "/dashboard" });
  }

  const fields = [
    { name: "name", label: "Full name", type: "text", placeholder: "Your name" },
    { name: "email", label: "Email", type: "email", placeholder: "you@example.com" },
    { name: "phone", label: "Phone (optional)", type: "tel", placeholder: "01XXXXXXXXX" },
    { name: "image", label: "Profile image link (optional)", type: "url", placeholder: "https://..." },
    { name: "password", label: "Password", type: "password", placeholder: "Create a password" },
    { name: "confirmPassword", label: "Confirm password", type: "password", placeholder: "Repeat the password" },
  ];

  return (
    <main className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden bg-burgundy-deep px-4 py-12">
      <div className="pointer-events-none absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-accent/30 blur-3xl" />
      <Card className="relative w-full max-w-md">
        <CardHeader>
          <CardTitle>Create your CaterPro account</CardTitle>
          <p className="text-sm text-muted-foreground">Book catering for any event in minutes.</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {fields.map((field) => (
              <div key={field.name}>
                <Label htmlFor={field.name}>{field.label}</Label>
                <Input
                  id={field.name}
                  name={field.name}
                  type={field.type}
                  value={form[field.name]}
                  onChange={handleChange}
                  placeholder={field.placeholder}
                />
                {errors[field.name] && <p className="mt-1 text-sm text-destructive">{errors[field.name]}</p>}
              </div>
            ))}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Creating account..." : "Create account"}
            </Button>
          </form>

          <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            or
            <span className="h-px flex-1 bg-border" />
          </div>

          <Button type="button" variant="outline" className="w-full" onClick={handleGoogle}>
            Sign up with Google
          </Button>

          <p className="mt-6 text-center text-sm">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-primary underline">
              Log in
            </Link>
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
