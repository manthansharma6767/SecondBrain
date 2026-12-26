import { useEffect, useState, type FormEvent } from "react"
import { Link, useNavigate } from "react-router-dom"
import { signUp } from "../api"
import { Button } from "../components/ui/Button"
import { Input } from "../components/ui/Input"
import { AuthLayout } from "./AuthLayout"

const labelClassName = "mb-1.5 block text-sm font-medium text-slate-700"

export function SignUp() {
    const navigate = useNavigate()
    const [username, setUsername] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        if (localStorage.getItem("token")) {
            navigate("/", { replace: true })
        }
    }, [navigate])

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setError("")

        const trimmedUsername = username.trim()
        if (trimmedUsername.length < 3 || trimmedUsername.length > 10) {
            setError("Username must be between 3 and 10 characters.")
            return
        }
        if (password.length < 3 || password.length > 20) {
            setError("Password must be between 3 and 20 characters.")
            return
        }

        setLoading(true)

        try {
            await signUp(trimmedUsername, password)
            navigate("/signin", {
                replace: true,
                state: { notice: "Account created successfully. Sign in to continue." },
            })
        } catch (reason) {
            setError(reason instanceof Error ? reason.message : "Unable to sign up")
        } finally {
            setLoading(false)
        }
    }

    return (
        <AuthLayout title="Create your account" subtitle="Start saving tweets, videos, documents, and links in one place.">
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div>
                    <label htmlFor="signup-username" className={labelClassName}>Username</label>
                    <Input
                        id="signup-username"
                        placeholder="yourname"
                        ariaLabel="Username"
                        value={username}
                        onChange={(event) => setUsername(event.target.value)}
                        required
                        autoComplete="username"
                        maxLength={10}
                        autoFocus
                    />
                    <p className="mt-1 text-xs text-slate-400">3–10 characters.</p>
                </div>

                <div>
                    <label htmlFor="signup-password" className={labelClassName}>Password</label>
                    <Input
                        id="signup-password"
                        type="password"
                        placeholder="Create a password"
                        ariaLabel="Password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        required
                        autoComplete="new-password"
                        maxLength={20}
                    />
                    <p className="mt-1 text-xs text-slate-400">3–20 characters.</p>
                </div>

                {error && (
                    <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                        {error}
                    </p>
                )}

                <div className="pt-1">
                    <Button variant="primary" size="lg" text="Create Account" type="submit" loading={loading} fullWidth />
                </div>
            </form>

            <p className="mt-6 text-center text-sm text-slate-500">
                Already have an account?{" "}
                <Link to="/signin" className="font-medium text-indigo-600 hover:text-indigo-700 hover:underline">
                    Sign in
                </Link>
            </p>
        </AuthLayout>
    )
}
