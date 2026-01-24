"use client";

import { useState, useEffect } from "react";
import { generateClient } from "aws-amplify/data";
import type { Schema } from "@/amplify/data/resource";
import { Authenticator } from "@aws-amplify/ui-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getUrl, remove } from "aws-amplify/storage";
import { StorageManager } from '@aws-amplify/ui-react-storage';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, ExternalLink, Trash2, Save, Copy, Check, Loader2, Image as ImageIcon } from "lucide-react";
import Link from "next/link";
import '@aws-amplify/ui-react/styles.css';

const client = generateClient<Schema>();

export default function AlbumAdminPage({ params }: { params: { id: string } }) {
  const [album, setAlbum] = useState<Schema["Album"]["type"] | null>(null);
  const [photos, setPhotos] = useState<(Schema["Photo"]["type"] & { src?: string })[]>([]);
  const [password, setPassword] = useState("");
  const [savingPwd, setSavingPwd] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchAlbum();
  }, [params.id]);

  async function fetchAlbum() {
    const { data } = await client.models.Album.get({ id: params.id });
    setAlbum(data);
    if(data?.password) setPassword(data.password);
    
    // Fetch photos
    const { data: photoItems } = await client.models.Photo.list({
        filter: { albumId: { eq: params.id } }
    });

    // Resolve URLs for preview
    const withUrls = await Promise.all(photoItems.map(async (p) => {
        try {
            const urlResult = await getUrl({ 
                path: p.url,
                options: { validateObjectExistence: false } 
            });
            return { ...p, src: urlResult.url.toString() };
        } catch { return null; }
    }));
    setPhotos(withUrls.filter(Boolean) as (Schema["Photo"]["type"] & { src: string })[]);
  }

  const handleUploadSuccess = async (event: { key?: string }) => {
      if (!event.key) return;
      // In Gen 2 StorageManager with 'path', event.key IS the full path usually.
      // We'll trust it, but if it comes back relative, we might need adjustments.
      // Based on docs, it should matches the S3 object key.
      await client.models.Photo.create({
          url: event.key,
          albumId: params.id,
          width: 0, 
          height: 0
      });
      fetchAlbum(); // Refresh list associated
  };

  async function updatePassword() {
      if(!album) return;
      setSavingPwd(true);
      await client.models.Album.update({
          id: album.id,
          password: password
      });
      setSavingPwd(false);
  }

  async function deletePhoto(photoId: string, path: string) {
      if(!confirm("Supprimer cette photo ?")) return;
      
      // 1. Delete from DB
      await client.models.Photo.delete({ id: photoId });
      
      // 2. Delete from Storage
      try {
          await remove({ path });
      } catch(e) {
          console.error("Storage delete failed", e);
      }
      
      fetchAlbum();
  }

  const copyLink = () => {
       navigator.clipboard.writeText(`${window.location.origin}/client/login`);
       setCopied(true);
       setTimeout(() => setCopied(false), 2000);
  }

  if(!album) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-zinc-400"/></div>;

  return (
    <Authenticator>
        <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 p-6 md:p-12">
            <header className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                <div className="flex items-center gap-4">
                    <Link href="/admin">
                        <Button variant="outline" size="icon" className="rounded-full bg-white dark:bg-zinc-900"><ArrowLeft className="w-4 h-4" /></Button>
                    </Link>
                    <div>
                        <h1 className="text-3xl font-light tracking-tight text-zinc-900 dark:text-zinc-50">{album.title}</h1>
                        <p className="text-zinc-500 text-xs uppercase tracking-widest mt-1">GESTION DE L&apos;ALBUM</p>
                    </div>
                </div>
                <div className="flex gap-2">
                     <Link href={`/client/view/${album.id}`} target="_blank">
                        <Button className="rounded-full gap-2">
                            <ExternalLink className="w-4 h-4" />
                            Voir en direct
                        </Button>
                    </Link>
                </div>
            </header>

            <main className="max-w-6xl mx-auto grid gap-8 lg:grid-cols-3">
                
                {/* Left Column: Settings & Upload */}
                <div className="space-y-8 lg:col-span-1">
                    {/* Settings */}
                    <Card className="border-0 shadow-sm ring-1 ring-zinc-200 dark:ring-zinc-800">
                        <CardHeader>
                            <CardTitle className="text-lg">Paramètres d&apos;accès</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label className="text-xs uppercase text-zinc-500 font-semibold tracking-wider">Mot de passe Client</Label>
                                <div className="flex gap-2">
                                    <Input 
                                        value={password} 
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="font-mono text-sm bg-zinc-50 dark:bg-zinc-900"
                                    />
                                    <Button onClick={updatePassword} disabled={savingPwd} size="icon" variant="secondary">
                                        {savingPwd ? <Loader2 className="w-4 h-4 animate-spin"/> : <Save className="w-4 h-4"/>}
                                    </Button>
                                </div>
                            </div>
                            
                            <div className="space-y-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                                <Label className="text-xs uppercase text-zinc-500 font-semibold tracking-wider">Lien Client</Label>
                                <div className="flex gap-2 items-center p-2 bg-zinc-50 dark:bg-zinc-900 rounded border border-zinc-200 dark:border-zinc-800">
                                    <span className="text-xs text-zinc-500 truncate flex-1">.../client/login</span>
                                    <Button size="icon" variant="ghost" className="h-6 w-6" onClick={copyLink}>
                                        {copied ? <Check className="w-3 h-3 text-green-500"/> : <Copy className="w-3 h-3"/>}
                                    </Button>
                                </div>
                                <p className="text-[10px] text-zinc-400">Le client devra entrer son code d&apos;accès sur cette page.</p>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Upload */}
                    <Card className="border-0 shadow-sm ring-1 ring-zinc-200 dark:ring-zinc-800 overflow-hidden">
                        <CardHeader className="bg-zinc-50 dark:bg-zinc-900/50 border-b border-zinc-100 dark:border-zinc-800">
                            <CardTitle className="text-lg flex items-center gap-2">
                                <ImageIcon className="w-4 h-4"/> Uploader
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-0">
                             <div className="p-4 [&_.amplify-dropzone]:border-dashed [&_.amplify-dropzone]:border-2 [&_.amplify-dropzone]:border-zinc-200 [&_.amplify-dropzone]:rounded-xl [&_.amplify-button]:bg-black [&_.amplify-button]:text-white [&_.amplify-button]:rounded-full">
                                <StorageManager
                                    acceptedFileTypes={['image/*']}
                                    path={`portfolio/${params.id}/`}
                                    maxFileCount={50}
                                    isResumable
                                    onUploadSuccess={handleUploadSuccess}
                                    displayText={{
                                        dropFilesText: 'Glissez les photos ici',
                                        browseFilesText: 'Parcourir',
                                    }}
                                />
                             </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Right Column: Gallery Grid */}
                <div className="lg:col-span-2">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-medium">{photos.length} Photos</h2>
                        <span className="text-xs text-zinc-400 uppercase tracking-wider">Synchronisé avec le stockage</span>
                    </div>

                    {photos.length === 0 ? (
                        <div className="h-64 border-2 border-dashed border-zinc-200 rounded-2xl flex flex-col items-center justify-center text-zinc-400 gap-2">
                            <ImageIcon className="w-8 h-8 opacity-20"/>
                            <p>Aucune photo. Utilisez le module d&apos;upload à gauche.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
                            {photos.map(p => (
                                <div key={p.id} className="relative aspect-square group rounded-[2px] overflow-hidden bg-zinc-100 shadow-sm ring-1 ring-black/5">
                                    <img 
                                        src={p.src} 
                                        alt="thumbnail" 
                                        className="w-full h-full object-cover transition-all duration-500 group-hover:scale-110 group-hover:opacity-90"
                                        loading="lazy"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-end p-2">
                                        <Button 
                                            size="icon" 
                                            variant="destructive" 
                                            className="h-7 w-7 rounded-full shadow-lg scale-90 hover:scale-100 transition-transform"
                                            onClick={() => deletePhoto(p.id, p.url)}
                                            title="Supprimer"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

            </main>
        </div>
    </Authenticator>
  );
}
