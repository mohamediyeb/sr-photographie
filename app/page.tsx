"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { ArrowRight, Camera, Heart, Lock, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { generateClient } from "aws-amplify/data";
import { getUrl } from "aws-amplify/storage";
import type { Schema } from "@/amplify/data/resource";

const client = generateClient<Schema>();

export default function Home() {
  const [config, setConfig] = useState<Schema["SiteConfig"]["type"] | null>(null);
  const [heroImageUrl, setHeroImageUrl] = useState<string>("");
  const [featuredAlbums, setFeaturedAlbums] = useState<Schema["Album"]["type"][]>([]);
  const [featuredCoverUrls, setFeaturedCoverUrls] = useState<Record<string, string>>({});
  const [portfolioSections, setPortfolioSections] = useState<Schema["PortfolioSection"]["type"][]>([]);
  const [sectionImages, setSectionImages] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        // Fetch Sections
        const sectionResp = await client.models.PortfolioSection.list();
        const sections = sectionResp.data.sort((a,b) => (a.order || 0) - (b.order || 0));
        setPortfolioSections(sections);

        // Fetch Section Images
        const secImgMap: Record<string, string> = {};
        await Promise.all(sections.map(async (sec) => {
            if (sec.imageKey) {
                try {
                    const link = await getUrl({ path: sec.imageKey });
                    secImgMap[sec.id] = link.url.toString();
                } catch(e) { console.error("Error section image", e); }
            }
        }));
        setSectionImages(secImgMap);


        const { data: configs } = await client.models.SiteConfig.list();
        if (configs.length > 0) {
          const cfg = configs[0];
          setConfig(cfg);

          if (cfg.heroImageKey) {
             try {
                const link = await getUrl({ path: cfg.heroImageKey });
                setHeroImageUrl(link.url.toString());
             } catch(e) { console.error("Error loading hero image", e); }
          }

          if (cfg.featuredAlbumIds && cfg.featuredAlbumIds.length > 0) {
             const validIds = cfg.featuredAlbumIds.filter((id): id is string => !!id);
             const promises = validIds.map(id => client.models.Album.get({ id }));
             const results = await Promise.all(promises);
             const albums = results.map(r => r.data).filter((a) => !!a) as Schema["Album"]["type"][];
             setFeaturedAlbums(albums);

             // Load covers for featured albums
             const coverMap: Record<string, string> = {};
             await Promise.all(albums.map(async (album) => {
                if (album.coverUrl) {
                    try {
                        const link = await getUrl({ path: album.coverUrl });
                        coverMap[album.id] = link.url.toString();
                    } catch (e) { console.error("Error cover", e); }
                }
             }));
             setFeaturedCoverUrls(coverMap);
          }
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const heroTitle = config?.heroTitle || "SR PHOTOGRAPHIE";
  const heroSubtitle = config?.heroSubtitle || "Créateurs d'ambiance • Mariage & Événements";
  const aboutTitle = config?.aboutTitle || "L'Excellence Visuelle à Montréal";
  const aboutText = config?.aboutText || "Passionnés par l'image et l'événementiel, nous transformons chaque célébration en œuvre d'art. Une approche authentique et moderne pour immortaliser ce qui compte vraiment. Que ce soit pour un mariage, un gala ou une fête privée, notre équipe dévouée assure une prestation haut de gamme.";
  
  const bgImage = heroImageUrl || "https://images.unsplash.com/photo-1469334031218-e382a71b716b?q=80&w=2070&auto=format&fit=crop";

  if (loading) return <div className="h-screen flex items-center justify-center bg-zinc-900 text-white"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="min-h-screen bg-white text-zinc-900 font-sans selection:bg-zinc-900 selection:text-white pb-0">
      
      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden bg-zinc-900">
         {/* Background Image Placeholder */}
         <div className="absolute inset-0 z-0">
             <div 
                className="absolute inset-0 bg-cover bg-center opacity-70 scale-105 animate-[kenburns_20s_infinite_alternate]"
                style={{ backgroundImage: `url('${bgImage}')` }} 
             />
             <div className="absolute inset-0 bg-black/40" />
         </div>

         <div className="relative z-10 text-center space-y-6 max-w-4xl px-4">
             <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-white text-xs md:text-sm uppercase tracking-[0.5em] font-medium drop-shadow-md"
             >
                {heroSubtitle}
             </motion.p>
             <motion.h1 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-6xl md:text-8xl lg:text-9xl font-light tracking-tighter text-white mix-blend-overlay"
             >
                {heroTitle}
             </motion.h1>
             <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
             >
                 <Link href="/portfolio">
                     <Button variant="outline" className="mt-8 bg-transparent text-white border-white hover:bg-white hover:text-black rounded-full px-8 py-6 uppercase tracking-widest text-xs transition-all duration-500">
                         Explorer le Portfolio
                     </Button>
                 </Link>
             </motion.div>
         </div>

         <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5, duration: 2 }}
            className="absolute bottom-10 left-1/2 -translate-x-1/2 text-white/50 animate-bounce"
         >
             <ArrowRight className="w-5 h-5 rotate-90" />
         </motion.div>
      </section>

      {/* Philosophy Section */}
      <section className="py-32 px-6 md:px-12 max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-16 items-center">
              <div className="space-y-8">
                  <h2 className="text-sm font-bold tracking-[0.2em] text-zinc-400 uppercase">À propos</h2>
                  <h3 className="text-4xl font-light leading-tight">
                      {aboutTitle}
                  </h3>
                  <div className="space-y-4 text-zinc-500 font-light leading-relaxed whitespace-pre-wrap">
                      <p>
                        {aboutText}
                      </p>
                  </div>
                  <div className="pt-4">
                      <Link href="/contact" className="inline-flex items-center gap-2 border-b border-black pb-1 hover:text-zinc-600 transition-colors uppercase text-xs tracking-widest">
                          Discuter de votre projet <ArrowRight className="w-3 h-3"/>
                      </Link>
                  </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                  <div className="relative w-full h-80 rounded-sm overflow-hidden shadow-lg mt-0">
                    <img 
                        src="https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?q=80&w=2070&auto=format&fit=crop" 
                        alt="Mariage" 
                        className="w-full h-full object-cover hover:scale-95 transition-transform duration-700"
                    />
                  </div>
                  <div className="relative w-full h-80 rounded-sm overflow-hidden shadow-lg mt-12">
                    <img 
                        src="https://images.unsplash.com/photo-1531123897727-8f129e1688ce?q=80&w=1974&auto=format&fit=crop" 
                        alt="Portrait" 
                        className="w-full h-full object-cover hover:scale-95 transition-transform duration-700"
                    />
                  </div>
              </div>
          </div>
      </section>

      {/* Featured Albums Section */}
      {featuredAlbums.length > 0 && (
         <section className="py-20 bg-zinc-50">
            <div className="max-w-7xl mx-auto px-6 md:px-12">
               <div className="flex justify-between items-end mb-12">
                  <div className="space-y-2">
                     <h2 className="text-sm font-bold tracking-[0.2em] text-zinc-400 uppercase">Sélection</h2>
                     <h3 className="text-3xl font-light">Nos Projets Récents</h3>
                  </div>
                  <Link href="/portfolio">
                     <Button variant="link" className="text-zinc-900 border-b border-zinc-900 rounded-none px-0 h-auto pb-1 hover:no-underline hover:opacity-70">
                        Tout Voir
                     </Button>
                  </Link>
               </div>
               
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {featuredAlbums.map(album => (
                     <Link key={album.id} href={`/portfolio/${album.id}`}>
                        <div className="group space-y-4 cursor-pointer">
                           <div className="relative aspect-[3/4] overflow-hidden bg-zinc-200">
                              <img 
                                 src={featuredCoverUrls[album.id] || "/placeholder-image.jpg"} 
                                 alt={album.title}
                                 className="object-cover w-full h-full transition-transform duration-700 group-hover:scale-105"
                              />
                           </div>
                           <div className="space-y-1">
                              <h4 className="text-lg font-medium">{album.title}</h4>
                              <p className="text-sm text-zinc-500 uppercase tracking-wider text-xs">Album</p>
                           </div>
                        </div>
                     </Link>
                  ))}
               </div>
            </div>
         </section>
      )}

      {/* Why Professional Section */}
      <section className="py-24 bg-zinc-900 text-white">
          <div className="max-w-4xl mx-auto px-6 md:px-12 text-center space-y-12">
              <div className="space-y-4">
                  <h2 className="text-3xl md:text-5xl font-light">La Valeur Ajoutée</h2>
                  <p className="text-zinc-400 text-sm tracking-widest uppercase">Au-delà du simple déclenchement</p>
              </div>
              
              <div className="grid md:grid-cols-2 gap-12 text-left">
                  <div className="bg-zinc-800/50 p-8 rounded-sm space-y-4 border border-zinc-800">
                      <h3 className="text-xl font-light text-zinc-200">L&apos;Expérience Avant Tout</h3>
                      <p className="text-zinc-400 font-light leading-relaxed">
                          Nous ne capturons pas seulement des images, nous présevons des émotions brutes. Oubliez votre téléphone et vivez pleinement l&apos;instant présent, nous nous occupons du reste avec une expertise technique inégalée.
                      </p>
                  </div>
                  <div className="bg-zinc-800/50 p-8 rounded-sm space-y-4 border border-zinc-800">
                      <h3 className="text-xl font-light text-zinc-200">Des Souvenirs Tangibles</h3>
                      <p className="text-zinc-400 font-light leading-relaxed">
                          Vos moments méritent mieux qu&apos;un écran. Nous créons des archives visuelles de qualité patrimoniale qui raconteront votre histoire aux générations futures, bien après que la fête soit finie.
                      </p>
                  </div>
              </div>
          </div>
      </section>

      {/* Services Grid */}
      <section className="py-24 bg-zinc-50 leading-relaxed">
        <div className="text-center mb-16 space-y-2">
            <h2 className="text-3xl font-light">Types de Sessions</h2>
            <p className="text-zinc-500 font-light max-w-lg mx-auto">Je raconte vos histoires à travers différentes approches.</p>
        </div>
          <div className="max-w-7xl mx-auto px-6 md:px-12 mt-12">
            <div className="grid md:grid-cols-3 gap-8">
                {portfolioSections.map((item) => (
                    <div key={item.id} className="group relative h-96 overflow-hidden rounded-lg cursor-pointer">
                        <div 
                            className={`absolute inset-0 bg-cover bg-center transition-transform duration-1000 group-hover:scale-110`} 
                            style={{ backgroundImage: `url(${sectionImages[item.id] || "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=2070&auto=format&fit=crop"})`}} 
                        />
                        <div className="absolute inset-0 bg-black/30 group-hover:bg-black/50 transition-colors" />
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8 text-white space-y-4">
                            <Camera className="w-8 h-8 opacity-80" />
                            <h3 className="text-2xl font-light uppercase tracking-widest">{item.title}</h3>
                            <p className="opacity-0 group-hover:opacity-100 transition-opacity transform translate-y-4 group-hover:translate-y-0 duration-500 font-light text-sm max-w-xs">
                                {item.description}
                            </p>
                        </div>
                    </div>
                ))}
                
                {portfolioSections.length === 0 && (
                    <div className="col-span-3 text-center text-zinc-400">
                        Aucune section configurée.
                    </div>
                )}
            </div>
            
            <div className="text-center mt-12">
                <Link href="/pricing">
                   <Button variant="outline" className="rounded-full px-8 border-black text-black hover:bg-black hover:text-white uppercase tracking-widest text-xs">
                        Demander les tarifs / Forfaits
                   </Button>
                </Link>
            </div>
          </div>
      </section>

      {/* PHOTOBOOTH SECTION */}
      <section className="bg-black text-white relative overflow-hidden">
         <div className="grid md:grid-cols-2">
            <div className="relative h-[500px] md:h-auto">
                <div 
                    className="absolute inset-0 bg-cover bg-center" 
                    style={{ backgroundImage: "url('https://images.squarespace-cdn.com/content/v1/56399398e4b076b61df123c8/1679232796291-MFG394KBPNHJS5LZXHV3/photo-1060.jpg?format=1000w')" }} 
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/50 to-transparent" />
            </div>
            <div className="p-12 md:p-24 flex flex-col justify-center space-y-8">
                <div className="space-y-4">
                    <h2 className="text-sm font-bold tracking-[0.2em] text-zinc-400 uppercase">Animation Interactive</h2>
                    <h3 className="text-4xl md:text-5xl font-light leading-tight">PHOTOBOOTH<br/><span className="italic font-serif text-white/80">De Luxe</span></h3>
                </div>
                <p className="text-zinc-400 leading-relaxed max-w-md">
                    Offrez à vos invités une expérience ludique et chic. Nos bornes modernes s&apos;accordent à tous les thèmes pour des souvenirs instantanés de haute qualité. Partagez le fun en temps réel avec vos proches.
                </p>
                <ul className="space-y-2 text-sm text-zinc-500 font-light">
                    {["Impressions instantanées", "Design sur mesure", "Accessoires variés", "Accès numérique"].map(item => (
                        <li key={item} className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 bg-white rounded-full" /> {item}
                        </li>
                    ))}
                </ul>
                <div className="pt-4">
                    <Link href="/contact?type=Photobooth">
                        <Button className="bg-white text-black hover:bg-zinc-200 rounded-full px-8 py-6 uppercase tracking-widest text-xs">
                            Réserver le Booth
                        </Button>
                    </Link>
                </div>
            </div>
         </div>
      </section>

      {/* DJ SECTION */}
      <section className="bg-zinc-50 relative overflow-hidden">
         <div className="grid md:grid-cols-2">
            <div className="p-12 md:p-24 flex flex-col justify-center space-y-8 order-2 md:order-1">
                <div className="space-y-4">
                    <h2 className="text-sm font-bold tracking-[0.2em] text-zinc-400 uppercase">Le Rythme Parfait</h2>
                    <h3 className="text-4xl md:text-5xl font-light leading-tight text-zinc-900">DJ & <br/><span className="italic font-serif text-zinc-500">Ambiance</span></h3>
                </div>
                <p className="text-zinc-600 leading-relaxed max-w-md">
                    La musique est l&apos;âme de votre soirée. Nous sculptons l&apos;ambiance sonore idéale, des mélodies douces du repas jusqu&apos;aux hits qui feront vibrer le plancher de danse toute la nuit.
                </p>
                <div className="pt-4">
                    <Link href="/contact?type=DJ">
                        <Button variant="outline" className="border-zinc-900 text-zinc-900 hover:bg-zinc-900 hover:text-white rounded-full px-8 py-6 uppercase tracking-widest text-xs">
                            Demander une soumission
                        </Button>
                    </Link>
                </div>
            </div>
            <div className="relative h-[500px] md:h-auto order-1 md:order-2">
                <div 
                    className="absolute inset-0 bg-cover bg-center" 
                    style={{ backgroundImage: "url('https://images.squarespace-cdn.com/content/v1/56399398e4b076b61df123c8/1679232938149-XQLGY1N0KUTELW1NSTYR/2A705870.jpg?format=1000w')" }} 
                />
            </div>
         </div>
      </section>

      {/* EVENTS STRIP */}
      <section className="relative py-32 bg-fixed bg-cover bg-center" style={{ backgroundImage: "url('https://images.squarespace-cdn.com/content/v1/56399398e4b076b61df123c8/1679233030360-9EG34W1IBK52WZ14JT6Z/2A704798.jpg?format=2500w')" }}>
          <div className="absolute inset-0 bg-black/60" />
          <div className="relative z-10 max-w-4xl mx-auto text-center text-white space-y-8 px-6">
              <h2 className="text-4xl md:text-6xl font-light">Solutions Corporatives</h2>
              <p className="text-lg font-light text-zinc-300 max-w-2xl mx-auto">
                  Mettez en valeur votre image de marque lors de vos galas et autres réceptions professionnelles. Une couverture médiatique et une animation adaptées à vos exigences d&apos;entreprise.
              </p>
              <Link href="/contact?type=Corporatif">
                  <Button className="bg-white text-black hover:bg-zinc-200 rounded-full px-10 py-8 uppercase tracking-widest text-sm font-bold">
                      Contact Pro
                  </Button>
              </Link>
          </div>
      </section>

      {/* Testimonials */}
      <section className="py-32 bg-white text-center">
            <div className="max-w-3xl mx-auto px-6 space-y-12">
                <div className="space-y-4">
                     <Heart className="w-8 h-8 mx-auto text-zinc-300" />
                     <h2 className="text-sm font-bold tracking-[0.2em] uppercase text-zinc-400">Ils nous font confiance</h2>
                </div>
                
                <blockquote className="text-2xl md:text-4xl font-light leading-snug font-serif italic text-zinc-800">
                    &quot;Un grand merci à SR PHOTOGRAPHIE pour avoir rendu notre mariage mémorable. Professionnels, discrets et talentueux, ils ont comblé toutes nos attentes.&quot;
                </blockquote>
                
                <cite className="block not-italic text-sm font-medium tracking-widest uppercase text-zinc-500">
                    — Anissa & Hugo
                </cite>
            </div>
      </section>

      {/* Access Client */}
      <section className="py-32 bg-black text-white text-center">
            <div className="max-w-xl mx-auto px-6 space-y-8">
                <Lock className="w-8 h-8 mx-auto text-zinc-500" />
                <h2 className="text-4xl font-light">Vos Galeries Privées</h2>
                <p className="text-zinc-400 font-light">
                    Revivez les moments forts de votre événement. Connectez-vous pour visionner et télécharger vos photos exclusives.
                </p>
                <Link href="/client/login">
                    <Button className="rounded-full bg-white text-black hover:bg-zinc-200 px-8 py-6 uppercase tracking-widest text-xs">
                        Connexion Espace Client
                    </Button>
                </Link>
            </div>
      </section>

      {/* Footer Removed - Global Footer in Layout */}
    </div>
  );
}
