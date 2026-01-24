"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Check, Info } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-white text-zinc-900 pt-24">
      {/* Header */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 mb-16 text-center space-y-4">
        <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-xs font-bold tracking-[0.3em] text-zinc-400 uppercase"
        >
            Investissement
        </motion.p>
        <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-6xl font-light tracking-tight"
        >
            Des souvenirs pour la vie
        </motion.h1>
         <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-zinc-500 max-w-2xl mx-auto font-light"
        >
            Chaque forfait est conçu pour capturer l&apos;essence de votre histoire avec authenticité.
            Retrouvez ici mes offres principales. Pour des projets sur mesure, n&apos;hésitez pas à me contacter.
        </motion.p>
      </div>

      {/* Pricing Cards */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 mb-24">
        <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* LIFESTYLE */}
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3 }}
                className="border border-zinc-200 p-8 md:p-12 rounded-sm space-y-8 hover:shadow-lg transition-shadow duration-500"
            >
                <div className="space-y-4 text-center border-b border-zinc-100 pb-8">
                    <h2 className="text-xl font-light uppercase tracking-widest">Lifestyle</h2>
                    <div className="text-5xl font-light">300$ <span className="text-sm text-zinc-400 font-normal block mt-2">À partir de</span></div>
                    <p className="text-sm text-zinc-500 font-light">Famille, Couple, Maternité, Portrait</p>
                </div>
                <ul className="space-y-4 text-sm text-zinc-600 font-light">
                    {[
                        "Séance d'environ 1h",
                        "Choix de 12 photos numériques",
                        "En studio, à domicile ou à l'extérieur",
                        "Maximum 4 personnes (25$/pers. extra)",
                        "Remise sur galerie Web privée",
                        "Photos retouchées en haute définition"
                    ].map((item, i) => (
                        <li key={i} className="flex items-start gap-3">
                            <Check className="w-4 h-4 text-zinc-900 mt-0.5" />
                            <span>{item}</span>
                        </li>
                    ))}
                </ul>
                <div className="pt-4">
                    <Link href="/contact?type=Lifestyle" className="w-full">
                        <Button className="w-full bg-zinc-900 text-white hover:bg-zinc-800 rounded-full uppercase tracking-widest text-xs py-6">
                            Réserver une séance
                        </Button>
                    </Link>
                </div>
            </motion.div>

            {/* MARIAGE */}
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.4 }}
                className="bg-zinc-900 text-white p-8 md:p-12 rounded-sm space-y-8 relative overflow-hidden"
            >
                <div className="absolute top-0 right-0 p-4 opacity-10">
                    <Info className="w-32 h-32" />
                </div>
                <div className="space-y-4 text-center border-b border-zinc-800 pb-8 relative z-10">
                    <h2 className="text-xl font-light uppercase tracking-widest">Mariage</h2>
                    <div className="text-5xl font-light">800$ <span className="text-sm text-zinc-500 font-normal block mt-2">À partir de</span></div>
                    <p className="text-sm text-zinc-400 font-light">Le grand jour & Célébrations</p>
                </div>
                <ul className="space-y-4 text-sm text-zinc-300 font-light relative z-10">
                    {[
                        "Couverture à partir de 4h minimum",
                        "Rencontre préparatoire & suivis illimités",
                        "Photos de cérémonie, couple et groupe",
                        "À partir de 200 photos numériques",
                        "Galerie Web privée + Clé USB",
                        "Guide complet des mariés offert"
                    ].map((item, i) => (
                        <li key={i} className="flex items-start gap-3">
                            <Check className="w-4 h-4 text-white mt-0.5" />
                            <span>{item}</span>
                        </li>
                    ))}
                </ul>
                <div className="pt-4 relative z-10">
                    <Link href="/contact?type=Mariage" className="w-full">
                        <Button variant="outline" className="w-full border-white text-black hover:bg-zinc-200 rounded-full uppercase tracking-widest text-xs py-6">
                            Demander un devis
                        </Button>
                    </Link>
                </div>
            </motion.div>
        </div>
      </div>

      {/* Additional Info */}
      <section className="bg-zinc-50 py-24 mb-24">
         <div className="max-w-4xl mx-auto px-6 md:px-12 text-center space-y-12">
             <h2 className="text-lg font-light uppercase tracking-widest">Informations Importantes</h2>
             <div className="grid md:grid-cols-2 gap-8 text-left text-sm font-light text-zinc-600">
                 <div className="space-y-2">
                     <h3 className="text-black font-medium uppercase text-xs tracking-wider">Réservation & Paiement</h3>
                     <p>Un acompte de 30% est requis pour bloquer la date. Le solde est dû le jour de la prestation.</p>
                 </div>
                 <div className="space-y-2">
                     <h3 className="text-black font-medium uppercase text-xs tracking-wider">Fichiers Numériques</h3>
                     <p>Les prix incluent la retouche et la livraison numérique HD. Les fichiers bruts (RAW) ne sont jamais fournis.</p>
                 </div>
                 <div className="space-y-2">
                     <h3 className="text-black font-medium uppercase text-xs tracking-wider">Déplacement</h3>
                     <p>Inclus sur l&apos;île de Montréal et Rive-Sud (50km). Au-delà : 0.75$/km.</p>
                 </div>
                 <div className="space-y-2">
                     <h3 className="text-black font-medium uppercase text-xs tracking-wider">Extras</h3>
                     <p>Photos supplémentaires hors forfait : 20$ / image. Albums et tirages disponibles sur demande.</p>
                 </div>
             </div>
         </div>
      </section>

      {/* FAQ */}
      <div className="max-w-3xl mx-auto px-6 md:px-12 mb-24">
        <h2 className="text-center text-2xl font-light mb-12">Questions Fréquentes</h2>
        <Accordion type="single" collapsible className="w-full">
            {[
                { 
                    q: "Est-ce qu'il est possible de faire une rencontre au préalable ?", 
                    a: "Bien sûr ! Une rencontre est incluse dans tous les forfaits (visio ou café) pour discuter de vos attentes et personnaliser l'expérience." 
                },
                { 
                    q: "Aidez-vous pour le choix du lieu ?", 
                    a: "Oui, suite à notre discussion sur l'ambiance souhaitée, je pourrai vous proposer plusieurs lieux adaptés (nature, urbain, studio, etc.)." 
                },
                { 
                    q: "Peut-on prolonger la séance le jour même ?", 
                    a: "Oui, il est possible d'ajouter du temps supplémentaire au tarif de 100$/heure." 
                },
                { 
                    q: "Quelle est la politique d'annulation ?", 
                    a: "L'acompte de 30% est non-remboursable (garantie de réservation). En cas de force majeure, nous chercherons une solution ensemble." 
                },
                { 
                    q: "Que se passe-t-il en cas de pluie ?", 
                    a: "Pour les séances extérieur, nous pouvons reporter sans frais. Cependant, un ciel gris offre souvent une lumière magnifique !" 
                },
                { 
                    q: "Les photos sont-elles libres de droits ?", 
                    a: "Je reste propriétaire des images (droits d'auteur), mais vous avez un droit total d'impression et de partage personnel. Seule l'utilisation commerciale nécessite un accord spécifique." 
                }
            ].map((faq, i) => (
                <AccordionItem key={i} value={`item-${i}`}>
                    <AccordionTrigger className="text-left font-light hover:no-underline hover:text-zinc-600">{faq.q}</AccordionTrigger>
                    <AccordionContent className="text-zinc-500 font-light leading-relaxed">
                        {faq.a}
                    </AccordionContent>
                </AccordionItem>
            ))}
        </Accordion>
      </div>

      <div className="text-center bg-black text-white py-16 px-6">
          <h2 className="text-2xl font-light mb-6">Prêt à raconter votre histoire ?</h2>
          <Link href="/contact">
            <Button className="bg-white text-black hover:bg-zinc-200 rounded-full px-8 py-6 uppercase tracking-widest text-xs">
                Contactez-moi
            </Button>
          </Link>
      </div>
    </div>
  );
}
