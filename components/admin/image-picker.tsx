"use client";

import { useState, useEffect } from "react";
import { generateClient } from "aws-amplify/data";
import type { Schema } from "@/amplify/data/resource";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Search, Image as ImageIcon, FolderOpen } from "lucide-react";
import { StorageImage } from "@aws-amplify/ui-react-storage";

const client = generateClient<Schema>();

interface ImagePickerProps {
  onSelect: (imageKey: string) => void;
  trigger?: React.ReactNode;
}

export function ImagePicker({ onSelect, trigger }: ImagePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [albums, setAlbums] = useState<Schema["Album"]["type"][]>([]);
  const [selectedAlbum, setSelectedAlbum] = useState<Schema["Album"]["type"] | null>(null);
  const [photos, setPhotos] = useState<Schema["Photo"]["type"][]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (isOpen) {
      loadAlbums();
    }
  }, [isOpen]);

  useEffect(() => {
    if (selectedAlbum) {
      loadPhotos(selectedAlbum.id);
    }
  }, [selectedAlbum]);

  async function loadAlbums() {
    try {
      setLoading(true);
      const { data: albumList } = await client.models.Album.list();
      setAlbums(albumList);
    } catch (error) {
      console.error("Error loading albums:", error);
    } finally {
      setLoading(false);
    }
  }

  async function loadPhotos(albumId: string) {
    try {
      setLoading(true);
      // Assuming Photo model has an albumId index or filterable
      const { data: photoList } = await client.models.Photo.list({
        filter: { albumId: { eq: albumId } }
      });
      setPhotos(photoList);
    } catch (error) {
      console.error("Error loading photos:", error);
    } finally {
      setLoading(false);
    }
  }

  const filteredAlbums = albums.filter(album => 
    album.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelect = (url: string) => {
    // Determine the key from the URL or Photo object storage path logic
    // Assuming the URL in Photo model is relative or full S3 URL. 
    // If we need the S3 Key, standard practice for StorageImage is usually `path`.
    // Let's assume the Photo model 'url' contains the key or path relative to basic storage.
    // For this implementation, we will pass the 'url' value stored in Photo.
    // Adjust logic if your Photo model stores full URLs but StorageImage needs Keys.
    
    // In many Amplify Gen 2 setups, if you use StorageImage, you give it the path.
    // If the Photo model 'url' field is actually the S3 Key/Path:
    onSelect(url);
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || <Button variant="outline">Select Image</Button>}
      </DialogTrigger>
      <DialogContent className="max-w-3xl h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Select Image from Portfolio</DialogTitle>
        </DialogHeader>

        <div className="flex h-full gap-4 pt-4 overflow-hidden">
          {/* Sidebar - Albums */}
          <div className="w-1/3 flex flex-col gap-4 border-r pr-4">
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search albums..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8"
              />
            </div>
            <ScrollArea className="flex-1">
              <div className="flex flex-col gap-2">
                <Button
                  variant={selectedAlbum === null ? "secondary" : "ghost"}
                  className="justify-start"
                  onClick={() => setSelectedAlbum(null)}
                >
                  <FolderOpen className="mr-2 h-4 w-4" />
                  All Albums
                </Button>
                {filteredAlbums.map((album) => (
                  <Button
                    key={album.id}
                    variant={selectedAlbum?.id === album.id ? "secondary" : "ghost"}
                    className="justify-start truncate"
                    onClick={() => setSelectedAlbum(album)}
                  >
                    <FolderOpen className="mr-2 h-4 w-4" />
                    <span className="truncate">{album.title}</span>
                  </Button>
                ))}
              </div>
            </ScrollArea>
          </div>

          {/* Main Content - Photos */}
          <div className="flex-1 flex flex-col">
            <ScrollArea className="flex-1">
              {selectedAlbum ? (
                <div className="grid grid-cols-3 gap-4 pb-4">
                  {photos.map((photo) => (
                    <div 
                      key={photo.id} 
                      className="relative aspect-square cursor-pointer group rounded-md overflow-hidden border hover:border-primary"
                      onClick={() => handleSelect(photo.url)}
                    >
                       {/* 
                         We use StorageImage if the key is stored as a path. 
                         If 'url' is a presigned URL string, utilize standard <img src={photo.url} />
                       */}
                       <StorageImage 
                         alt="Portfolio selection" 
                         path={photo.url} 
                         className="object-cover w-full h-full transition-transform group-hover:scale-105"
                       />
                       <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                         <span className="text-white text-xs font-medium bg-black/50 px-2 py-1 rounded">Select</span>
                       </div>
                    </div>
                  ))}
                  {photos.length === 0 && !loading && (
                    <div className="col-span-3 text-center py-10 text-muted-foreground">
                      No photos in this album.
                    </div>
                  )}
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-muted-foreground">
                  <ImageIcon className="h-12 w-12 mb-4 opacity-50" />
                  <p>Select an album to view photos</p>
                </div>
              )}
            </ScrollArea>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
