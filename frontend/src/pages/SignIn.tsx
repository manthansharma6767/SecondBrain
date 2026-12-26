import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { signIn } from "../api";

export function SignIn() {
    const navigate = useNavigate()
    const [username, setUsername] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setLoading(true)
        setError("")

        try {
            const token = await signIn(username, password)
            localStorage.setItem("token", token)
            navigate("/")
        } catch (reason) {
            setError(reason instanceof Error ? reason.message : "Unable to sign in")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="h-screen w-screen bg-gray-600 flex justify-center items-center">
            <form onSubmit={handleSubmit} className="bg-gray-700 rounded border min-w-38 p-10">
                <div className="space-y-4">
                    <Input
                        placeholder="Username"
                        ariaLabel="Username"
                        value={username}
                        onChange={(event) => setUsername(event.target.value)}
                        required
                        autoComplete="username"
                    />
                    <Input
                        placeholder="Password"
                        ariaLabel="Password"
                        type="password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        required
                        autoComplete="current-password"
                    />
                </div>
                {error && <p className="mt-4 text-sm text-red-300">{error}</p>}
                <div className="flex justify-center p-9 rounded-b-3xl">
                    <Button variant="primary" text="SignIn" size="lg" type="submit" loading={loading} />
                </div>
            </form>
        </div>
    )
}