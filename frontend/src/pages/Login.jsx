
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, ArrowRight } from "lucide-react";

import { useAuth } from "../context/AuthContext";
import AuthLayout from "../components/layout/AuthLayout";

export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setBusy(true);

        try {
            await login(username, password);
            navigate("/parent/dashboard", { replace: true });
        } catch (error) {
            setError(error.message);
        } finally {
            setBusy(false);
        }
    }

    return (
        <AuthLayout
            title="Welcome back!"
            subtitle="Your explorer's next adventure awaits."
        >
            <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                    <label htmlFor="username" className="text-sm font-bold text-slate-700">
                        Username
                    </label>

                    <input
                        id="username"
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="Enter your username"
                        autoComplete="username"
                        required
                        className="w-full mt-2 px-4 py-3 rounded-xl border border-slate-200 bg-slate-50"
                    />
                </div>

                <div>
                    <label htmlFor="password" className="text-sm font-bold text-slate-700">
                        Password
                    </label>

                    <div className="relative mt-2">
                        <input
                            id="password"
                            type={showPassword ? "text" : "password"}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter your password"
                            autoComplete="current-password"
                            required
                            className="w-full px-4 py-3 pr-12 rounded-xl border border-slate-200 bg-slate-50"
                        />

                        <button
                            type="button"
                            aria-label={showPassword ? "Hide password" : "Show password"}
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 bg-transparent shadow-none p-1"
                        >
                            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                        </button>
                    </div>
                </div>

                {error && (
                    <div role="alert" className="bg-red-50 text-red-600 p-3 rounded-xl text-sm">
                        {error}
                    </div>
                )}

                <button
                    type="submit"
                    disabled={busy}
                    className="w-full flex items-center justify-center gap-2 bg-[#5145B9] text-white py-3.5 rounded-xl font-bold hover:bg-[#4437A5] disabled:opacity-50"
                >
                    {busy ? "Signing in..." : "Sign in"}
                    {!busy && <ArrowRight size={18} />}
                </button>
            </form>

            <p className="text-center text-sm text-slate-500 mt-6">
                New here?{" "}
                <Link
                    to="/register"
                    className="font-bold text-[#5145B9] hover:underline"
                >
                    Create an account
                </Link>
            </p>
        </AuthLayout>
    );
}
