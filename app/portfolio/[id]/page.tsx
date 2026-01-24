"use client";

import { useState, useEffect } from "react";
import { generateClient } from "aws-amplify/data";
import type { Schema } from "@/amplify/data/resource";
import { getUrl } from "aws-amplify/storage";
import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader2, Info } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";

const client = generateClient<Schema>();

export default function PublicAlbumPage({ params }: { params: { id: string } }) {
  const [photos, setPhotos] = useState<{ src : string; id?: string }[]>([]);
  const [album, setAlbum] = useState<Schema["Album"]["type"] | null>(null);
  const [index, setIndex] = useState(-1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAlbum() {
      try {
        const { data: albumData } = await client.models.Album.get({ id: params.id }, { authMode: 'apiKey' });
        if (!albumData) return;
        setAlbum(albumData);

        const { data: relationshipPhotos } = await albumData.photos();
        
        if (relationshipPhotos.length > 0) {
            const withUrls = await Promise.all(relationshipPhotos.map(async (p) => {
                try {
                    const result = await getUrl({ 
                        path: p.url,
                        options: { validateObjectExistence: false }
                    });
                    return { ...p, src: result.url.toString() };
                } catch { return null; }
            }));

            setPhotos(withUrls.filter(Boolean) as { src: string; id?: string }[]);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    loadAlbum();
  }, [params.id]);

  if (loading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="min-h-screen bg-white">
      {/* Navbar overlay */}
      <div className="fixed top-0 left-0 right-0 z-50 px-6 py-4 flex justify-between items-center bg-white/80 backdrop-blur-md border-b border-zinc-100">
         <Link href="/portfolio">
            <Button variant="ghost" size="icon" className="rounded-full">
                <ArrowLeft className="w-5 h-5"/>
            </Button>
         </Link>
         <div>
            <h1 className="text-sm font-bold uppercase tracking-widest text-center">{album?.title}</h1>
         </div>
         <div className="w-10"></div>
      </div>

      {/* Grid */}
      <main className="pt-24 pb-20 max-w-7xl mx-auto">
        <div className="px-6 mb-12 text-center max-w-2xl mx-auto">
            <p className="text-zinc-500 font-light leading-relaxed">{album?.description}</p>
        </div>

        {photos.length === 0 ? (
            <div className="mx-6 h-64 flex flex-col items-center justify-center text-zinc-400 gap-4 border-2 border-dashed border-zinc-100 rounded-3xl">
                <Info className="w-8 h-8 text-zinc-200" />
                <p>Cet album est vide.</p>
            </div>
        ) : (
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-[1px] md:gap-1"
            >
                 {photos.map((photo, i) => (
                    <div 
                        key={photo.id || i}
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
            open={index >= 0}
            index={index}
            close={() => setIndex(-1)}
            slides={photos}
            styles={{ container: { backgroundColor: "rgba(255, 255, 255, .95)" } }}
            render={{
                buttonPrev: photos.length <= 1 ? () => null : undefined,
                buttonNext: photos.length <= 1 ? () => null : undefined,
            }}
        />
      </main>
    </div>
  );
}
