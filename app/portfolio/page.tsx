"use client";

import { useState, useEffect } from "react";
import { generateClient } from "aws-amplify/data";
import type { Schema } from "@/amplify/data/resource";
import Link from "next/link";
import { getUrl } from "aws-amplify/storage";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";

const client = generateClient<Schema>();

export default function Portfolio() {
  const [albums, setAlbums] = useState<Schema["Album"]["type"][]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAlbums() {
       // Fetch only public albums
       const { data: items } = await client.models.Album.list({
        filter: {
            isPublic: { eq: true }
        }
       });
       
       // Try to find a cover image for each album (first photo found)
       const albumData = await Promise.all(items.map(async (album) => {
            let coverUrl = null;
            
            // Get the first photo of the album to use as cover
            const { data: photos } = await album.photos();
            if (photos.length > 0) {
               try {
                  const result = await getUrl({ 
                      path: photos[0].url,
                      options: { validateObjectExistence: false } 
                  });
                  coverUrl = result.url.toString();
               } catch (e) {
                  console.error(e);
               }
            }
            
            return {
                ...album,
                coverUrl
            };
       }));
       
       setAlbums(albumData);
       setLoading(false);
    }
    
    fetchAlbums();
  }, []);

  if (loading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="min-h-screen bg-white pt-20">
      <div className="container mx-auto px-4 py-12 max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {albums.map((album) => (
            <Link href={`/portfolio/${album.id}`} key={album.id}>
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    whileHover={{ y: -5 }}
                    className="group cursor-pointer space-y-4"
                >
                <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-zinc-100">
                    {album.coverUrl ? (
                    <img 
                        src={album.coverUrl} 
                        alt={album.title}
                        className="object-cover w-full h-full transition-transform duration-700 group-hover:scale-105"
                    />
                    ) : (
                        <div className="flex items-center justify-center h-full text-zinc-400 text-xs uppercase tracking-widest">
                            Sans couverture
                        </div>
                    )}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-500" />
                </div>
                <div className="text-center space-y-1">
                    <h2 className="text-lg font-medium tracking-tight group-hover:underline decoration-1 underline-offset-4">{album.title}</h2>
                    <p className="text-xs text-zinc-500 uppercase tracking-widest">{album.description}</p>
                </div>
                </motion.div>
            </Link>
            ))}
        </div>
        
        {albums.length === 0 && (
            <div className="text-center py-20 text-zinc-400 font-light">
                Le portfolio est vide pour le moment.
            </div>
        )}
      </div>
    </div>
  );
}
