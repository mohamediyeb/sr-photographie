"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Instagram, Mail, Camera } from "lucide-react";

export default function Footer() {
  const pathname = usePathname();
  
  if (pathname.startsWith("/admin")) return null;

  return (
    <footer className="bg-white border-t border-zinc-100 py-16 px-6 relative z-10">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
        
        <div className="text-center md:text-left space-y-2">
            <h3 className="text-sm font-bold uppercase tracking-[0.2em]">SR PHOTOGRAPHIE</h3>
            <p className="text-xs text-zinc-500 font-light max-w-xs">
                Capturer l&apos;invisible, immortaliser l&apos;éphémère.
            </p>
        </div>

        <div className="flex gap-6">
            <Link href="https://instagram.com/srphotographie" target="_blank" className="p-3 bg-zinc-50 rounded-full hover:bg-black hover:text-white transition-colors duration-300">
                <Instagram className="w-4 h-4" />
            </Link>
            <Link href="/contact" className="p-3 bg-zinc-50 rounded-full hover:bg-black hover:text-white transition-colors duration-300">
                <Mail className="w-4 h-4" />
            </Link>
            <Link href="/admin/login" className="p-3 bg-zinc-50 rounded-full hover:bg-black hover:text-white transition-colors duration-300">
                <Camera className="w-4 h-4" />
            </Link>
        </div>

      </div>
      
      <div className="mt-12 text-center border-t border-zinc-100 pt-8">
          <p className="text-[10px] uppercase tracking-widest text-zinc-400">
             © {new Date().getFullYear()} SR PHOTOGRAPHIE. Tous droits réservés.
          </p>
      </div>
    </footer>
  );
}
