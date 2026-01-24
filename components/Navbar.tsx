"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { motion, useScroll, useMotionValueEvent } from "framer-motion";
import { Menu, X } from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 50);
  });

  // Hide on Admin or Client Gallery View (which has its own header)
  if (pathname.startsWith("/admin") || pathname.startsWith("/client/view")) {
    return null;
  }

  // Determine styles based on route and scroll state
  const isTransparent = isHome && !scrolled;
  
  // Text color needs to be white on transparent home hero, black otherwise
  // UNLESS we are in dark mode? stick to black/white specific logic for now.
  const textColorClass = isTransparent ? "text-white" : "text-zinc-900";
  const bgClass = isTransparent 
    ? "bg-transparent backdrop-blur-[0px]" 
    : "bg-white/80 backdrop-blur-md border-b border-zinc-100";

  return (
    <>
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${bgClass}`}
      >
        <div className="max-w-7xl mx-auto px-6 md:px-12 h-20 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className={`text-sm tracking-[0.2em] font-bold uppercase z-50 ${textColorClass}`}>
            SR PHOTOGRAPHIE
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-8">
             <Link href="/portfolio" className={`text-xs uppercase tracking-widest hover:opacity-70 transition-opacity ${textColorClass}`}>
                Portfolio
             </Link>
             <Link href="/pricing" className={`text-xs uppercase tracking-widest hover:opacity-70 transition-opacity ${textColorClass}`}>
                Tarifs
             </Link>
             <Link href="/contact" className={`text-xs uppercase tracking-widest hover:opacity-70 transition-opacity ${textColorClass}`}>
                Contact
             </Link>
          </div>

          {/* Actions */}
          <div className="hidden md:flex items-center gap-4">
             <Link href="/client/login">
                <Button 
                    variant="ghost" 
                    size="sm" 
                    className={`rounded-full text-xs uppercase tracking-widest transition-colors ${isTransparent ? 'text-white hover:bg-white/20 hover:text-white' : 'text-zinc-900 hover:bg-zinc-100'}`}
                >
                    Espace Client
                </Button>
            </Link>
            <Link href="/contact">
                <Button 
                    size="sm" 
                    className={`rounded-full px-6 text-xs uppercase tracking-widest shadow-none ${isTransparent ? 'bg-white text-black hover:bg-zinc-200' : 'bg-black text-white hover:bg-zinc-800'}`}
                >
                    Réserver
                </Button>
            </Link>
          </div>

          {/* Mobile Toggle */}
          <button 
            className={`md:hidden z-50 ${textColorClass}`}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>

        {/* Mobile Menu Overlay */}
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-white z-40 flex flex-col items-center justify-center space-y-8 text-black"
          >
             <Link href="/" onClick={() => setMobileMenuOpen(false)} className="text-2xl font-light uppercase tracking-widest">
                Accueil
             </Link>
             <Link href="/portfolio" onClick={() => setMobileMenuOpen(false)} className="text-2xl font-light uppercase tracking-widest">
                Portfolio
             </Link>
             <Link href="/pricing" onClick={() => setMobileMenuOpen(false)} className="text-2xl font-light uppercase tracking-widest">
                Tarifs
             </Link>
             <Link href="/contact" onClick={() => setMobileMenuOpen(false)} className="text-2xl font-light uppercase tracking-widest">
                Contact
             </Link>
             <Link href="/client/login" onClick={() => setMobileMenuOpen(false)} className="text-2xl font-light uppercase tracking-widest">
                Espace Client
             </Link>
          </motion.div>
        )}
      </motion.nav>
    </>
  );
}
