import { useEffect, useState, type FormEvent } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { signIn } from "../api"
import { Button } from "../components/ui/Button"
import { Input } from "../components/ui/Input"
import { AuthLayout } from "./AuthLayout"

interface SignInLocationState {
    notice?: string
}

const labelClassName = "mb-1.5 block text-sm font-medium text-slate-700"

export function SignIn() {
    const navigate = useNavigate()
    const location = useLocation()
    const notice = (location.state as SignInLocationState | null)?.notice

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
            const token = await signIn(trimmedUsername, password)
            localStorage.setItem("token", token)
            navigate("/", { replace: true })
        } catch (reason) {
            setError(reason instanceof Error ? reason.message : "Unable to sign in")
        } finally {
            setLoading(false)
        }
    }

    return (
        <AuthLayout title="Welcome back" subtitle="Sign in to open your Second Brain.">
            {notice && !error && (
                <p role="status" className="mb-5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                    {notice}
                </p>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div>
                    <label htmlFor="signin-username" className={labelClassName}>Username</label>
                    <Input
                        id="signin-username"
                        placeholder="yourname"
                        ariaLabel="Username"
                        value={username}
                        onChange={(event) => setUsername(event.target.value)}
                        required
                        autoComplete="username"
                        maxLength={10}
                        autoFocus
                    />
                </div>

                <div>
                    <label htmlFor="signin-password" className={labelClassName}>Password</label>
                    <Input
                        id="signin-password"
                        type="password"
                        placeholder="Enter your password"
                        ariaLabel="Password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        required
                        autoComplete="current-password"
                        maxLength={20}
                    />
                    <p className="mt-1 text-xs text-slate-400">
                        Username is 3–10 characters, password is 3–20 characters.
                    </p>
                </div>

                {error && (
                    <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                        {error}
                    </p>
                )}

                <div className="pt-1">
                    <Button variant="primary" size="lg" text="Sign In" type="submit" loading={loading} fullWidth />
                </div>
            </form>

            <p className="mt-6 text-center text-sm text-slate-500">
                Don&apos;t have an account?{" "}
                <Link to="/signup" className="font-medium text-indigo-600 hover:text-indigo-700 hover:underline">
                    Sign up
                </Link>
            </p>
        </AuthLayout>
    )
}
