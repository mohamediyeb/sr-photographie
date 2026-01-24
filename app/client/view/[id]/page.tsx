"use client";

import { useState, useEffect } from "react";
import { generateClient } from "aws-amplify/data";
import type { Schema } from "@/amplify/data/resource";
import { getUrl } from "aws-amplify/storage";
import Lightbox from "yet-another-react-lightbox";
import Download from "yet-another-react-lightbox/plugins/download";
import "yet-another-react-lightbox/styles.css";
import { Button } from "@/components/ui/button";
import { Download as DownloadIcon, ArrowLeft, Loader2, AlertCircle, Info } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";

const client = generateClient<Schema>();

export default function ClientGalleryPage({ params }: { params: { id: string } }) {
  const [photos, setPhotos] = useState<{src: string, width: number, height: number, key: string, downloadUrl?: string }[]>([]);
  const [album, setAlbum] = useState<Schema["Album"]["type"] | null>(null);
  const [index, setIndex] = useState(-1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadAlbum() {
      try {
        // 1. Fetch Album Data
        const { data: albumData } = await client.models.Album.get({ id: params.id }, { authMode: 'apiKey' });
        
        if (!albumData) {
            throw new Error("Album introuvable");
        }
        setAlbum(albumData);

        // 2. Fetch Photos
        const { data: relationshipPhotos } = await albumData.photos();
        const { data: listPhotos } = await client.models.Photo.list({
             filter: { albumId: { eq: params.id } },
             authMode: 'apiKey'
        });

        const rawPhotos = relationshipPhotos.length > 0 ? relationshipPhotos : listPhotos;

        if (rawPhotos.length > 0) {
             // 3. Get URLs
            const withUrls = await Promise.all(rawPhotos.map(async (p) => {
                try {
                    const result = await getUrl({ 
                        path: p.url,
                        options: { 
                            validateObjectExistence: false, 
                            expiresIn: 3600 
                        }
                    });
                    return { ...p, src: result.url.toString() };
                } catch { 
                    return null; 
                }
            }));

            const validUrls = withUrls.filter(Boolean) as { src: string; id: string }[];

            // 4. Detect Dimensions
            const withDimensions = await Promise.all(validUrls.map(async (p: { src: string; id: string }) => {
                return new Promise((resolve) => {
                    const img = new Image();
                    img.onload = () => {
                        resolve({
                            src: p.src, width: img.width, height: img.height,
                            key: p.id, download: p.src, downloadUrl: p.src
                        });
                    };
                    img.onerror = () => {
                        // Fallback square
                        resolve({
                           src: p.src, width: 800, height: 800,
                           key: p.id, download: p.src, downloadUrl: p.src
                        });
                    };
                    img.src = p.src;
                });
            }));
            setPhotos(withDimensions.filter(Boolean) as { src: string; width: number; height: number; key: string; downloadUrl?: string }[]);
        }

      } catch (err) {
        console.error("Error loading gallery:", err);
        setError((err as Error).message || "Erreur de chargement");
      } finally {
        setLoading(false);
      }
    }

    loadAlbum();
  }, [params.id]);

  if (loading) {
     return <div className="h-screen w-full bg-white flex flex-col items-center justify-center text-zinc-400 gap-4">
        <Loader2 className="animate-spin w-8 h-8 text-black" />
        <p className="text-sm font-light tracking-widest uppercase">Chargement de la galerie...</p>
     </div>;
  }

  if (error) {
      return (
          <div className="h-screen flex flex-col items-center justify-center text-red-500 gap-4">
              <AlertCircle className="w-12 h-12 stroke-1"/>
              <p className="font-medium text-lg">Oups, une erreur est survenue</p>
              <p className="text-sm text-zinc-500">{error}</p>
              <Link href="/"><Button variant="outline">Retourner à l&apos;accueil</Button></Link>
          </div>
      )
  }

  return (
    <div className="min-h-screen bg-white text-zinc-900 selection:bg-black selection:text-white">
      {/* Navbar Overlay */}
      <motion.header 
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="fixed top-0 left-0 right-0 z-50 px-6 py-4 flex justify-between items-center bg-white/80 backdrop-blur-md border-b border-zinc-100"
      >
         <div className="flex items-center gap-4">
            <Link href="/client/login">
                <Button variant="ghost" size="icon" className="rounded-full hover:bg-zinc-100 transition-colors">
                    <ArrowLeft className="w-5 h-5"/>
                </Button>
            </Link>
            <div className="hidden md:block">
                <h1 className="text-sm font-semibold tracking-wide uppercase">{album?.title}</h1>
                <p className="text-[10px] text-zinc-500 uppercase tracking-wider">{photos.length} ÉLÉMENTS</p>
            </div>
         </div>
         <div className="flex gap-2">
            <Button size="sm" className="bg-black text-white hover:bg-zinc-800 rounded-full flex items-center gap-2 px-6">
                <DownloadIcon className="w-3.5 h-3.5" />
                Tout télécharger
            </Button>
         </div>
      </motion.header>

      {/* Hero Section */}
      <div className="pt-24 pb-12 px-6 md:px-12 max-w-7xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col md:flex-row md:items-end justify-between gap-6"
           >
              <div className="space-y-4">
                  <div className="inline-block px-3 py-1 rounded-full bg-zinc-100 text-[10px] font-bold tracking-widest uppercase text-zinc-500">
                      Galerie Privée
                  </div>
                  <h1 className="text-4xl md:text-6xl font-light tracking-tight text-black">
                      {album?.title}
                  </h1>
                  {album?.description && (
                      <p className="text-zinc-500 max-w-xl text-lg font-light leading-relaxed">
                          {album.description}
                      </p>
                  )}
              </div>
          </motion.div>
      </div>

      {/* Grid */}
      <main className="max-w-7xl mx-auto pb-20">
        {photos.length === 0 ? (
            <div className="mx-6 h-64 flex flex-col items-center justify-center text-zinc-400 gap-4 border-2 border-dashed border-zinc-100 rounded-3xl">
                <Info className="w-8 h-8 text-zinc-200" />
                <p>Aucune photo dans cet album pour le moment.</p>
            </div>
        ) : (
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-[1px] md:gap-1"
            >
                {photos.map((photo, i) => (
                    <div 
                        key={photo.key || i}
                        className="aspect-square relative cursor-pointer overflow-hidden bg-zinc-100 group"
                        onClick={() => setIndex(i)}
                    >
                         <img 
                             src={photo.src} 
                             alt=""
                             className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                             loading="lazy"
                         />
                         <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors pointer-events-none" />
                    </div>
                ))}
            </motion.div>
        )}

        <Lightbox
            plugins={[Download]}
            open={index >= 0}
            index={index}
            close={() => setIndex(-1)}
            slides={photos}
            styles={{ 
                container: { backgroundColor: "rgba(0, 0, 0, .95)" },
                button: { filter: "none" }
            }}
        />
      </main>
      
      <footer className="py-12 text-center text-zinc-400 text-xs tracking-widest uppercase">
          © SR PHOTOGRAPHIE
      </footer>
    </div>
  );
}
