"use client";

import { useState, useEffect } from "react";
import { generateClient } from "aws-amplify/data";
import { Authenticator } from "@aws-amplify/ui-react";
import { StorageManager } from "@aws-amplify/ui-react-storage";
import { Save, Loader2, Image as ImageIcon, ArrowLeft, Trash2, Plus, GripVertical } from "lucide-react";
import Link from "next/link";

import type { Schema } from "@/amplify/data/resource";
import { ImagePicker } from "@/components/admin/image-picker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

import "@aws-amplify/ui-react-storage/styles.css";

const client = generateClient<Schema>();

export default function ContentManager() {
  // State for config
  const [heroTitle, setHeroTitle] = useState("");
  const [heroSubtitle, setHeroSubtitle] = useState("");
  const [heroImageKey, setHeroImageKey] = useState("");
  
  const [aboutTitle, setAboutTitle] = useState("");
  const [aboutText, setAboutText] = useState("");
  
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactAddress, setContactAddress] = useState("");

  const [featuredAlbumIds, setFeaturedAlbumIds] = useState<string[]>([]);
  const [sections, setSections] = useState<Schema["PortfolioSection"]["type"][]>([]);
  
  // Data loading state
  const [albums, setAlbums] = useState<Schema["Album"]["type"][]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  // Load data
  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        
        // 1. Fetch Albums for selection
        const albumResp = await client.models.Album.list();
        setAlbums(albumResp.data);

        // 2. Portfolio Sections
        const sectionResp = await client.models.PortfolioSection.list();
        setSections(sectionResp.data.sort((a,b) => (a.order || 0) - (b.order || 0)));

        // 3. Fetch or Create SiteConfig singleton
        const configResp = await client.models.SiteConfig.list();
        
        if (configResp.data.length > 0) {
          // Load existing
          const config = configResp.data[0];
          setHeroTitle(config.heroTitle || "");
          setHeroSubtitle(config.heroSubtitle || "");
          setHeroImageKey(config.heroImageKey || "");
          setAboutTitle(config.aboutTitle || "");
          setAboutText(config.aboutText || "");
          setContactEmail(config.contactEmail || "");
          setContactPhone(config.contactPhone || "");
          setContactAddress(config.contactAddress || "");
          setFeaturedAlbumIds(config.featuredAlbumIds?.filter((id): id is string => !!id) || []);
        } else {
          // Create initial singleton
          const { errors } = await client.models.SiteConfig.create({
            heroTitle: "SR PHOTOGRAPHIE",
            heroSubtitle: "Mariages • Photobooth • DJ",
          });
          if (errors) console.error(errors);
        }
      } catch (error) {
        console.error("Error loading data", error);
        toast({
          title: "Erreur",
          description: "Impossible de charger la configuration.",
          variant: "destructive"
        });
      } finally {
        setLoading(false);
      }
    }
    
    loadData();
  }, [toast]);

  // Save function
  async function handleSave() {
    setSaving(true);
    try {
      // Find the singleton again to get its real ID/Version
      const configList = await client.models.SiteConfig.list();
      
      if (configList.data.length === 0) {
         await client.models.SiteConfig.create({
            heroTitle, heroSubtitle, heroImageKey,
            aboutTitle, aboutText,
            contactEmail, contactPhone, contactAddress,
            featuredAlbumIds
         });
      } else {
         const config = configList.data[0];
         await client.models.SiteConfig.update({
            id: config.id,
            heroTitle, heroSubtitle, heroImageKey,
            aboutTitle, aboutText,
            contactEmail, contactPhone, contactAddress,
            featuredAlbumIds: featuredAlbumIds.filter(Boolean) // Filter nulls just in case
         });
      }

      toast({
        title: "Succès",
        description: "Configuration sauvegardée.",
      });
    } catch (error) {
      console.error(error);
      toast({
        title: "Erreur",
        description: "Échec de la sauvegarde.",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  }

  const toggleAlbum = (id: string) => {
    setFeaturedAlbumIds(prev => 
      prev.includes(id) 
        ? prev.filter(a => a !== id)
        : [...prev, id]
    );
  };

  // Sections management
  async function handleAddSection() {
    const newOrder = sections.length > 0 ? Math.max(...sections.map(s => s.order || 0)) + 1 : 0;
    try {
        const { data: newSection } = await client.models.PortfolioSection.create({
            title: "Nouvelle Section",
            description: "Description...",
            order: newOrder
        });
        if (newSection) {
            setSections([...sections, newSection]);
            toast({ title: "Section ajoutée" });
        }
    } catch(e) { console.error(e); }
  }

  async function handleUpdateSection(id: string, field: string, value: string | number) {
    // Optimistic update
    setSections(sections.map(s => s.id === id ? { ...s, [field]: value } : s));
    try {
        await client.models.PortfolioSection.update({
            id,
            [field]: value
        });
    } catch(e) { console.error(e); }
  }

  async function handleDeleteSection(id: string) {
    if (!confirm("Supprimer cette section ?")) return;
    try {
        await client.models.PortfolioSection.delete({ id });
        setSections(sections.filter(s => s.id !== id));
        toast({ title: "Section supprimée" });
    } catch(e) { console.error(e); }
  }

  if (loading) {
     return <div className="flex h-screen items-center justify-center"><Loader2 className="animate-spin" /></div>;
  }

  return (
    <Authenticator>
      {() => (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 p-4 md:p-8 text-black dark:text-white">
        <div className="max-w-4xl mx-auto space-y-8">
          
          <div className="flex justify-between items-center">
             <div className="flex items-center gap-4">
                <Link href="/admin">
                    <Button variant="outline" size="icon" className="rounded-full"><ArrowLeft className="w-4 h-4" /></Button>
                </Link>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Contenu du Site</h1>
                    <p className="text-zinc-500">Configurez la page d&apos;accueil et les informations globales.</p>
                </div>
             </div>
             <Button onClick={handleSave} disabled={saving}>
                {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Save className="mr-2 h-4 w-4"/>}
                Enregistrer
             </Button>
          </div>

          {/* HERO SECTION */}
          <Card>
            <CardHeader>
              <CardTitle>Section Hero (Accueil)</CardTitle>
              <CardDescription>L&apos;image et les textes principaux en haut de page.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
               <div className="grid gap-2">
                  <Label htmlFor="heroTitle">Titre Principal</Label>
                  <Input 
                    id="heroTitle" 
                    value={heroTitle} 
                    onChange={e => setHeroTitle(e.target.value)} 
                    placeholder="Ex: SR PHOTOGRAPHIE"
                  />
               </div>
               <div className="grid gap-2">
                  <Label htmlFor="heroSubtitle">Sous-titre / Slogan</Label>
                  <Input 
                    id="heroSubtitle" 
                    value={heroSubtitle} 
                    onChange={e => setHeroSubtitle(e.target.value)} 
                    placeholder="Ex: Capturer l'instant"
                  />
               </div>
               <div className="grid gap-2">
                  <Label>Image de fond</Label>
                  <div className="border border-dashed rounded-lg p-4 bg-zinc-50 dark:bg-zinc-900">
                     {heroImageKey && (
                        <div className="mb-4 text-sm text-green-600 flex items-center gap-2">
                           <ImageIcon className="w-4 h-4" /> Image active: {heroImageKey}
                        </div>
                     )}
                     <StorageManager
                        path="site/hero/"
                        maxFileCount={1}
                        acceptedFileTypes={['image/*']}
                        onUploadSuccess={({ key }) => {
                           setHeroImageKey(key || ""); 
                           toast({ title: "Image uploadée", description: "N'oubliez pas d'enregistrer la page." });
                        }}
                     />
                  </div>
               </div>
            </CardContent>
          </Card>

          {/* PORTFOLIO SECTIONS */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Sections Portfolio (Types de Sessions)</CardTitle>
                <CardDescription>Gérez les tuiles affichées sur l&apos;accueil (Mariages, Portraits, etc).</CardDescription>
              </div>
              <Button onClick={handleAddSection} size="sm" variant="outline">
                <Plus className="w-4 h-4 mr-2" /> Ajouter
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
                {sections.map((section) => (
                    <div key={section.id} className="flex gap-4 items-start p-4 border rounded-md bg-zinc-50/50 dark:bg-zinc-900/50">
                        <div className="mt-2 text-zinc-400">
                             <GripVertical className="w-5 h-5 cursor-grab" />
                        </div>
                        
                        {/* Image Preview / Picker */}
                        <div className="w-24 h-24 flex-shrink-0 bg-zinc-200 dark:bg-zinc-800 rounded-md overflow-hidden relative group">
                            {section.imageKey ? (
                                <div className="w-full h-full flex items-center justify-center bg-zinc-100 text-xs text-center p-1 break-all">
                                    {section.imageKey.split('/').pop()}
                                </div>
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center">
                                        <ImageIcon className="w-8 h-8 text-zinc-300" />
                                    </div>
                                )}
                                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                    <ImagePicker 
                                        onSelect={(key) => handleUpdateSection(section.id, 'imageKey', key)} 
                                        trigger={<Button variant="ghost" size="sm" className="text-white h-full w-full">Change</Button>} 
                                    />
                                </div>
                        </div>

                        <div className="flex-1 grid gap-2">
                             <Input 
                                value={section.title} 
                                onChange={(e) => handleUpdateSection(section.id, 'title', e.target.value)}
                                placeholder="Titre (ex: Mariages)"
                                className="font-bold"
                             />
                             <Textarea 
                                value={section.description || ""} 
                                onChange={(e) => handleUpdateSection(section.id, 'description', e.target.value)}
                                placeholder="Description courte..."
                                className="h-16 text-sm"
                             />
                        </div>

                        <Button 
                            variant="destructive" 
                            size="icon" 
                            onClick={() => handleDeleteSection(section.id)}
                            className="flex-shrink-0"
                        >
                            <Trash2 className="w-4 h-4" />
                        </Button>
                    </div>
                ))}
            </CardContent>
          </Card>



          {/* ABOUT SECTION */}
          <Card>
            <CardHeader>
              <CardTitle>À Propos</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
               <div className="grid gap-2">
                  <Label htmlFor="aboutTitle">Titre de section</Label>
                  <Input 
                    id="aboutTitle" 
                    value={aboutTitle} 
                    onChange={e => setAboutTitle(e.target.value)} 
                  />
               </div>
               <div className="grid gap-2">
                  <Label htmlFor="aboutText">Texte de présentation</Label>
                  <Textarea 
                    id="aboutText" 
                    className="min-h-[150px]"
                    value={aboutText} 
                    onChange={e => setAboutText(e.target.value)} 
                  />
               </div>
            </CardContent>
          </Card>

          {/* CONTACT INFO */}
          <Card>
            <CardHeader>
              <CardTitle>Coordonnées</CardTitle>
              <CardDescription>Affichées dans le pied de page et la page contact.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 grid md:grid-cols-2 gap-4">
               <div className="grid gap-2">
                  <Label htmlFor="email">Email</Label>
                  <Input 
                    id="email" 
                    value={contactEmail} 
                    onChange={e => setContactEmail(e.target.value)} 
                  />
               </div>
               <div className="grid gap-2">
                  <Label htmlFor="phone">Téléphone</Label>
                  <Input 
                    id="phone" 
                    value={contactPhone} 
                    onChange={e => setContactPhone(e.target.value)} 
                  />
               </div>
               <div className="grid gap-2 md:col-span-2">
                  <Label htmlFor="address">Adresse</Label>
                  <Input 
                    id="address" 
                    value={contactAddress} 
                    onChange={e => setContactAddress(e.target.value)} 
                  />
               </div>
            </CardContent>
          </Card>

          {/* FEATURED ALBUMS */}
          <Card>
            <CardHeader>
              <CardTitle>Albums en Vedette</CardTitle>
              <CardDescription>Sélectionnez les albums à afficher dans le portfolio public.</CardDescription>
            </CardHeader>
            <CardContent>
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {albums.map((album) => (
                     <div key={album.id} className="flex items-start space-x-3 p-3 border rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
                        <input
                           type="checkbox"
                           id={`album-${album.id}`}
                           checked={featuredAlbumIds.includes(album.id)}
                           onChange={() => toggleAlbum(album.id)}
                           className="mt-1 h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                        />
                        <div className="grid gap-1.5 leading-none">
                           <label
                              htmlFor={`album-${album.id}`}
                              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                           >
                              {album.title}
                           </label>
                           <p className="text-xs text-muted-foreground">
                              {album.description || "Pas de description"}
                           </p>
                        </div>
                     </div>
                  ))}
                  {albums.length === 0 && (
                     <p className="text-sm text-zinc-500">Aucun album trouvé. Créez des albums d&apos;abord.</p>
                  )}
               </div>
            </CardContent>
          </Card>

        </div>
      </div>
      )}
    </Authenticator>
  );
}
