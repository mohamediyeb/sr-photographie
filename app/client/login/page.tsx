"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { generateClient } from "aws-amplify/data";
import type { Schema } from "@/amplify/data/resource";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";
import { ArrowLeft, KeyRound, Loader2 } from "lucide-react";
import Link from "next/link";

const client = generateClient<Schema>();

export default function ClientLogin() {
  const [accessCode, setAccessCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!accessCode.trim()) return;
    
    setError("");
    setLoading(true);

    try {
        const { data: albums } = await client.models.Album.list({
            filter: {
                password: { eq: accessCode }
            }
        });

        if (albums.length > 0) {
             router.push(`/client/view/${albums[0].id}`);
        } else {
            setError("Code d'accès introuvable.");
            setLoading(false);
        }
    } catch (err) {
        console.error(err);
        setError("Une erreur technique est survenue.");
        setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-black text-white relative overflow-hidden pt-20">
        {/* Background Ambient */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(50,50,50,0.4),rgba(0,0,0,1))]" />
        
        <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="w-full max-w-sm z-10 px-6"
        >
            <div className="mb-12 text-center space-y-2">
                <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">Espace Privé</p>
                <h1 className="text-3xl font-light tracking-tight text-white">SR PHOTOGRAPHIE</h1>
            </div>

            <form onSubmit={handleLogin} className="space-y-6">
                <div className="space-y-2">
                    <div className="relative group">
                        <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 group-focus-within:text-white transition-colors" />
                        <Input 
                            type="password" 
                            placeholder="Code d'accès"
                            className="bg-zinc-900/50 border-zinc-800 text-center tracking-[0.5em] text-lg h-12 rounded-full focus:ring-1 focus:ring-zinc-700 pl-10 transition-all focus:bg-zinc-900"
                            value={accessCode}
                            onChange={(e) => setAccessCode(e.target.value)}
                        />
                    </div>
                </div>

                {error && (
                    <motion.p 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-red-400 text-xs text-center"
                    >
                        {error}
                    </motion.p>
                )}

                <Button 
                    type="submit" 
                    className="w-full h-12 rounded-full bg-white text-black hover:bg-zinc-200 transition-colors uppercase text-xs tracking-widest font-semibold"
                    disabled={loading}
                >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Accéder à l&apos;album"}
                </Button>
            </form>

            <div className="mt-12 text-center">
                <Link href="/" className="text-zinc-600 hover:text-white transition-colors text-xs flex items-center justify-center gap-2">
                    <ArrowLeft className="w-3 h-3" />
                    Retour à l&apos;accueil
                </Link>
            </div>
        </motion.div>
    </div>
  );
}
