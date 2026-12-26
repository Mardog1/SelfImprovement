"use client";

export default function PasswordInput({ name = "password", placeholder, fresh = false }: { name?: string; placeholder: string; fresh?: boolean }) {
  return (
    <input className="input" name={name} type="password" placeholder={placeholder} aria-label={placeholder}
      autoComplete={fresh ? "new-password" : "current-password"} minLength={fresh ? 8 : undefined} required />
  );
}
