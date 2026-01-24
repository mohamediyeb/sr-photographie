"use client";

import { useState } from "react";
import { generateClient } from "aws-amplify/data";
import type { Schema } from "@/amplify/data/resource";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea"; 
import { Label } from "@/components/ui/label";
import { motion } from "framer-motion";
import { Mail, Phone, MapPin, Loader2, ArrowLeft, CheckCircle2 } from "lucide-react";
import Link from "next/link";

const client = generateClient<Schema>();

export default function ContactBooking() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    date: "",
    type: "Mariage",
    message: ""
  });
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("submitting");

    try {
        await client.models.Booking.create({
            clientName: formData.name,
            email: formData.email,
            phone: formData.phone,
            date: formData.date ? formData.date : null,
            sessionType: formData.type,
            status: "PENDING",
            message: formData.message
        });
        setStatus("success");
    } catch (err) {
        console.error(err);
        setStatus("error");
    }
  }

  if (status === "success") {
    return (
        <div className="min-h-screen bg-white flex flex-col items-center justify-center p-8 space-y-8 animate-in fade-in duration-700">
            <div className="rounded-full bg-green-50 p-6">
                <CheckCircle2 className="w-16 h-16 text-green-600" />
            </div>
            <div className="text-center space-y-2 max-w-md">
                <h2 className="text-3xl font-light tracking-tight">Merci {formData.name}</h2>
                <p className="text-zinc-500">Votre demande a bien été reçue. Je vous répondrai sous 24h pour confirmer les détails.</p>
            </div>
            <Link href="/">
                <Button variant="outline" className="rounded-full px-8">Retour à l&apos;accueil</Button>
            </Link>
        </div>
    )
  }

  return (
    <div className="min-h-screen bg-white flex flex-col lg:flex-row">
      {/* Left Column: Info & Aesthetics */}
      <motion.div 
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8 }}
        className="lg:w-1/2 pt-24 px-8 pb-8 lg:p-24 lg:pt-32 bg-zinc-900 text-white flex flex-col justify-between relative overflow-hidden"
      >
         <div className="absolute inset-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center grayscale" />
         
         <div className="relative z-10 space-y-8">
             <Link href="/" className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition-colors">
                <ArrowLeft className="w-4 h-4"/> Retour
             </Link>
             <div className="space-y-4">
                 <p className="text-xs font-bold tracking-[0.3em] text-zinc-500 uppercase">Contact</p>
                 <h1 className="text-5xl lg:text-7xl font-light tracking-tight">Parlons de <br/>votre projet.</h1>
                 <p className="text-zinc-400 max-w-sm leading-relaxed">
                    Chaque histoire mérite d&apos;être racontée avec authenticité. Remplissez le formulaire pour vérifier mes disponibilités.
                 </p>
             </div>
         </div>

         <div className="relative z-10 grid gap-6 mt-12 text-sm">
             <div className="flex items-center gap-4 text-zinc-300">
                 <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center">
                    <Mail className="w-4 h-4" />
                 </div>
                 <div>
                     <p className="text-xs uppercase tracking-wider text-zinc-500">Email</p>
                     <p>contact@srphotographie.com</p>
                 </div>
             </div>
             <div className="flex items-center gap-4 text-zinc-300">
                 <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center">
                    <Phone className="w-4 h-4" />
                 </div>
                 <div>
                     <p className="text-xs uppercase tracking-wider text-zinc-500">Téléphone</p>
                     <p>Sur demande</p>
                 </div>
             </div>
             <div className="flex items-center gap-4 text-zinc-300">
                 <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center">
                    <MapPin className="w-4 h-4" />
                 </div>
                 <div>
                     <p className="text-xs uppercase tracking-wider text-zinc-500">Localisation</p>
                     <p>Rive-sud de Montréal, QC</p>
                 </div>
             </div>
         </div>
      </motion.div>

      {/* Right Column: Form */}
      <motion.div 
         initial={{ opacity: 0 }}
         animate={{ opacity: 1 }}
         transition={{ delay: 0.3, duration: 0.8 }}
         className="lg:w-1/2 pt-24 px-8 pb-8 lg:p-24 lg:pt-32 flex items-center justify-center"
      >
        <div className="w-full max-w-md space-y-8">
            <div className="lg:hidden">
                <h1 className="text-3xl font-bold">Contact</h1>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <Label htmlFor="name" className="text-xs uppercase tracking-wide text-zinc-500">Nom Complet</Label>
                        <Input required 
                            id="name" 
                            className="bg-zinc-50 border-zinc-200 focus:bg-white transition-colors"
                            placeholder="Votre nom"
                            value={formData.name} 
                            onChange={e => setFormData({...formData, name: e.target.value})}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="phone" className="text-xs uppercase tracking-wide text-zinc-500">Téléphone</Label>
                        <Input required 
                            id="phone" 
                            type="tel"
                            className="bg-zinc-50 border-zinc-200 focus:bg-white transition-colors"
                            placeholder="06..."
                            value={formData.phone} 
                            onChange={e => setFormData({...formData, phone: e.target.value})}
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="email" className="text-xs uppercase tracking-wide text-zinc-500">Email</Label>
                    <Input required type="email"
                        id="email" 
                        className="bg-zinc-50 border-zinc-200 focus:bg-white transition-colors"
                        placeholder="exemple@email.com"
                        value={formData.email} 
                        onChange={e => setFormData({...formData, email: e.target.value})}
                    />
                </div>

                <div className="grid grid-cols-2 gap-6">
                     <div className="space-y-2">
                        <Label htmlFor="date" className="text-xs uppercase tracking-wide text-zinc-500">Date (Estimée)</Label>
                        <Input type="date"
                            id="date" 
                            className="bg-zinc-50 border-zinc-200 focus:bg-white transition-colors"
                            value={formData.date} 
                            onChange={e => setFormData({...formData, date: e.target.value})}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="type" className="text-xs uppercase tracking-wide text-zinc-500">Type de séance</Label>
                        <select
                            id="type"
                            className="flex h-10 w-full rounded-md border border-input bg-zinc-50 px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            value={formData.type}
                            onChange={e => setFormData({...formData, type: e.target.value})}
                        >
                            <option value="Mariage">Mariage</option>
                            <option value="Couple">Couple / Engagement</option>
                            <option value="Famille">Famille</option>
                            <option value="Portrait">Portrait Solo</option>
                            <option value="Autre">Autre projet</option>
                        </select>
                    </div>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="message" className="text-xs uppercase tracking-wide text-zinc-500">Message</Label>
                    <Textarea 
                        id="message" 
                        className="bg-zinc-50 border-zinc-200 focus:bg-white transition-colors min-h-[150px] resize-none"
                        placeholder="Parlez-moi un peu de vos envies, du lieu, de l&apos;ambiance..."
                        value={formData.message}
                        onChange={e => setFormData({...formData, message: e.target.value})}
                    />
                </div>

                <Button 
                    type="submit" 
                    className="w-full rounded-full h-12 text-xs uppercase tracking-widest font-semibold"
                    disabled={status === "submitting"}
                >
                    {status === "submitting" ? <Loader2 className="animate-spin" /> : "Envoyer la demande"}
                </Button>

                {status === "error" && (
                    <p className="text-red-500 text-sm text-center">Une erreur s&apos;est produite. Veuillez réessayer.</p>
                )}
            </form>
        </div>
      </motion.div>
    </div>
  );
}
