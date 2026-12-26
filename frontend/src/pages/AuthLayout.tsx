import type { ReactNode } from "react"
import { BrainIcon } from "../icons/BrainIcon"

interface AuthLayoutProps {
    title: string
    subtitle: string
    children: ReactNode
}

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
    return (
        <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
            <div className="w-full max-w-md">
                <div className="mb-8 flex flex-col items-center text-center">
                    <span className="flex size-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                        <BrainIcon />
                    </span>
                    <span className="mt-3 text-lg font-semibold tracking-tight text-slate-900">
                        Second Brain
                    </span>
                    <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
                    <p className="mt-1.5 text-sm text-slate-500">{subtitle}</p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                    {children}
                </div>

                <p className="mt-6 text-center text-xs text-slate-400">
                    Your personal knowledge hub for tweets, videos, docs, and links.
                </p>
            </div>
        </main>
    )
}
