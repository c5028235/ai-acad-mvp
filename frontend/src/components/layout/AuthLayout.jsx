
import { motion } from "framer-motion";
import { Bot, Sparkles, Rocket } from "lucide-react";

export default function AuthLayout({
    title,
    subtitle,
    children,
}) {
    return (
        <div className="min-h-screen grid lg:grid-cols-2 bg-[#F9FAFF]">
            <section className="relative overflow-hidden bg-[#5145B9] text-white flex flex-col items-center justify-center p-8 lg:p-12">

                <div className="absolute top-8 left-8 flex items-center gap-2 font-bold text-lg">
                    <Sparkles size={24} />
                    AI Explorers Academy
                </div>

                <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-white/10" />
                <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-white/10" />

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="relative text-center mt-16 lg:mt-0"
                >
                    <div className="w-32 h-32 lg:w-48 lg:h-48 mx-auto rounded-[40px] bg-white/15 flex items-center justify-center mb-8">
                        <Bot size={100} color="#71F4D3" />
                    </div>

                    <h1 className="text-3xl lg:text-5xl font-black leading-tight text-white">
                        Big ideas.
                        <span className="block text-[#71F4D3]">
                            Little explorers.
                        </span>
                    </h1>

                    <p className="text-indigo-100 mt-5 max-w-sm mx-auto">
                        Discover artificial intelligence, one adventure
                        at a time.
                    </p>

                    <div className="flex items-center justify-center gap-2 mt-8 text-sm text-indigo-100">
                        <Rocket size={18} />
                        Designed for curious minds aged 8–14
                    </div>
                </motion.div>
            </section>

            <section className="flex items-center justify-center p-6 lg:p-12">
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full max-w-md bg-white rounded-3xl border border-indigo-50 shadow-xl p-8"
                >
                    <span className="text-xs font-bold tracking-widest text-[#5145B9]">
                        PARENT PORTAL
                    </span>

                    <h2 className="text-3xl font-black text-slate-800 mt-3">
                        {title}
                    </h2>

                    <p className="text-slate-500 mt-2 mb-8">
                        {subtitle}
                    </p>

                    {children}
                </motion.div>
            </section>
        </div>
    );
}
