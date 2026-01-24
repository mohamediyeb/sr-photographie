"use client";

import Link from "next/link";
import { Authenticator } from "@aws-amplify/ui-react";
import { FolderOpen, Trash2, Eye, Plus, Lock } from "lucide-react";
import { useState, useEffect } from "react";
import { generateClient } from "aws-amplify/data";
import type { Schema } from "@/amplify/data/resource";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const client = generateClient<Schema>();

export default function AdminDashboard() {
  const [albums, setAlbums] = useState<Schema["Album"]["type"][]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // Fetch albums on load
  useEffect(() => {
    const sub = client.models.Album.observeQuery().subscribe({
      next: (data) => setAlbums([...data.items]),
    });
    return () => sub.unsubscribe();
  }, []);

  async function createAlbum() {
    if (!title || !password) {
        alert("Titre et Code d'accès requis");
        return;
    }
    setLoading(true);
    
    try {
        const { errors } = await client.models.Album.create({
            title,
            description,
            password,
            isPublic: true
        });
        
        if (errors) throw errors;
        
        setTitle("");
        setDescription("");
        setPassword("");
        // alert("Album créé !");
    } catch (e) {
        console.error(e);
        alert("Erreur création");
    } finally {
        setLoading(false);
    }
  }

  async function deleteAlbum(id: string) {
      if (!window.confirm("Êtes-vous sûr ? Cela ne supprime pas les photos du stockage S3 pour l'instant.")) return;
      
      try {
          await client.models.Album.delete({ id });
      } catch (e) {
          console.error(e);
          alert("Erreur lors de la suppression");
      }
  }

  return (
    <Authenticator>
      {({ signOut }) => (
        <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 p-8">
          <div className="max-w-6xl mx-auto space-y-8">
              
              {/* Header */}
              <div className="flex justify-between items-center bg-white dark:bg-zinc-900 p-6 rounded-xl shadow-sm border border-zinc-200 dark:border-zinc-800">
                 <div>
                    <h1 className="text-3xl font-bold tracking-tight">Tableau de Bord</h1>
                    <p className="text-zinc-500">Gérez vos albums et accès clients.</p>
                 </div>
                 <div className="flex gap-2">
                    <Link href="/admin/content">
                        <Button variant="secondary">Gérer le Contenu Site</Button>
                    </Link>
                    <Button variant="outline" onClick={signOut}>Déconnexion</Button>
                 </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Create Form */}
                <Card className="lg:col-span-1 h-fit">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Plus className="w-5 h-5"/> Nouvel Album</CardTitle>
                        <CardDescription>Créez un espace pour un nouveau client.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label>Titre de l&apos;album</Label>
                            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex: Mariage Sophie & Thomas" />
                        </div>
                        <div className="space-y-2">
                            <Label>Description (Optionnel)</Label>
                            <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="01 Janvier 2024..." />
                        </div>
                        <div className="space-y-2">
                            <Label>Code d&apos;accès Client</Label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                                <Input className="pl-9" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="SECRET123" />
                            </div>
                        </div>
                        <Button onClick={createAlbum} disabled={loading} className="w-full">
                            {loading ? "Création..." : "Créer l'album"}
                        </Button>
                    </CardContent>
                </Card>

                {/* List */}
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Albums existants ({albums.length})</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Titre</TableHead>
                                    <TableHead>Code Accès</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {albums.map((album) => (
                                    <TableRow key={album.id}>
                                        <TableCell className="font-medium">
                                            {album.title}
                                            <p className="text-xs text-zinc-500 truncate max-w-[200px]">{album.description}</p>
                                        </TableCell>
                                        <TableCell>
                                            <code className="bg-zinc-100 dark:bg-zinc-800 px-2 py-1 rounded text-xs">{album.password || "N/A"}</code>
                                        </TableCell>
                                        <TableCell className="text-right flex justify-end gap-2">
                                            <Link href={`/client/view/${album.id}`} target="_blank">
                                                <Button size="icon" variant="ghost" title="Voir Client">
                                                    <Eye className="w-4 h-4 text-zinc-500" />
                                                </Button>
                                            </Link>
                                            <Link href={`/admin/album/${album.id}`}>
                                                <Button size="icon" variant="secondary" title="Gérer photos">
                                                    <FolderOpen className="w-4 h-4" />
                                                </Button>
                                            </Link>
                                            <Button size="icon" variant="ghost" onClick={() => deleteAlbum(album.id)} className="text-red-500 hover:text-red-700 hover:bg-red-50">
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {albums.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={3} className="text-center py-8 text-zinc-500">
                                            Aucun album. Commencez par en créer un.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
              </div>
          </div>
        </div>
      )}
    </Authenticator>
  );
}
