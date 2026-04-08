import Link from "next/link";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <div className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-4 py-12">
        <Link
          href="/"
          className="mb-8 text-center text-sm font-medium text-teal-800 hover:underline"
        >
          ← Back to home
        </Link>
        <h1 className="text-center text-2xl font-semibold text-slate-900">
          Tech n Rescue
        </h1>
        <p className="mt-2 text-center text-sm text-slate-600">
          Sign in with your staff account
        </p>
        <div className="mt-8">
          <Suspense
            fallback={
              <div className="mx-auto h-48 max-w-md animate-pulse rounded-xl bg-slate-200" />
            }
          >
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
