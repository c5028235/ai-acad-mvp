
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import { useAuth } from "../context/AuthContext";
import AuthLayout from "../components/layout/AuthLayout";

export default function Register() {
    const { register } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        username: "",
        email: "",
        password: "",
        confirmPassword: "",
    });

    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    function handleChange(e) {
        setForm((previous) => ({
            ...previous,
            [e.target.name]: e.target.value,
        }));
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");

        if (form.password !== form.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setBusy(true);

        try {
            await register(
                form.username,
                form.email,
                form.password
            );

            navigate("/parent/dashboard", { replace: true });
        } catch (error) {
            setError(error.message);
        } finally {
            setBusy(false);
        }
    }

    const fields = [
        {
            name: "username",
            label: "Username",
            type: "text",
            required: true,
            autoComplete: "username",
        },
        {
            name: "email",
            label: "Email address (optional)",
            type: "email",
            required: false,
            autoComplete: "email",
        },
        {
            name: "password",
            label: "Password",
            type: "password",
            required: true,
            minLength: 8,
            autoComplete: "new-password",
        },
        {
            name: "confirmPassword",
            label: "Confirm password",
            type: "password",
            required: true,
            minLength: 8,
            autoComplete: "new-password",
        },
    ];

    return (
        <AuthLayout
            title="Start the adventure!"
            subtitle="Create a parent account for your young explorer."
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                {fields.map((field) => (
                    <div key={field.name}>
                        <label
                            htmlFor={field.name}
                            className="text-sm font-bold text-slate-700"
                        >
                            {field.label}
                        </label>

                        <input
                            id={field.name}
                            name={field.name}
                            type={field.type}
                            required={field.required}
                            minLength={field.minLength}
                            autoComplete={field.autoComplete}
                            value={form[field.name]}
                            onChange={handleChange}
                            className="w-full mt-2 px-4 py-3 rounded-xl border border-slate-200 bg-slate-50"
                        />
                    </div>
                ))}

                <p className="text-xs text-slate-500">
                    This account is intended for a parent or guardian.
                    You can add your child's nickname after registration.
                </p>

                {error && (
                    <div role="alert" className="bg-red-50 text-red-600 p-3 rounded-xl text-sm">
                        {error}
                    </div>
                )}

                <button
                    type="submit"
                    disabled={busy}
                    className="w-full flex items-center justify-center gap-2 bg-[#5145B9] text-white py-3.5 rounded-xl font-bold disabled:opacity-50"
                >
                    {busy ? "Creating account..." : "Create parent account"}
                    {!busy && <ArrowRight size={18} />}
                </button>
            </form>

            <p className="text-center text-sm text-slate-500 mt-6">
                Already registered?{" "}
                <Link
                    to="/login"
                    className="font-bold text-[#5145B9] hover:underline"
                >
                    Sign in
                </Link>
            </p>
        </AuthLayout>
    );
}
