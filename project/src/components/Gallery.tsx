import { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { BackendUrl } from '../BackendUrl';

const categories = ['All', 'Nature', 'Culture', 'Adventure', 'Beaches'];

// Correct type that matches your backend response
type GalleryPhotoAPI = {
  id: number;
  image: string;
  title: string;      // Added - backend has this
  category: string;   // Added - backend has this
  uploaded_at: string;
};

// Type for frontend display (can be same as API now)
type GalleryImage = {
  id: number;
  url: string;
  category: string;
  title: string;
};

// Fallback static images in case API fails
const staticImages: GalleryImage[] = [
  { id: 1, url: 'https://images.pexels.com/photos/3601425/pexels-photo-3601425.jpeg?auto=compress&cs=tinysrgb&w=800', category: 'Nature', title: 'Tropical Paradise' },
  { id: 2, url: 'https://images.pexels.com/photos/10597979/pexels-photo-10597979.jpeg?auto=compress&cs=tinysrgb&w=800', category: 'Culture', title: 'Sigiriya Rock' },
  { id: 3, url: 'https://images.pexels.com/photos/1007426/pexels-photo-1007426.jpeg?auto=compress&cs=tinysrgb&w=800', category: 'Beaches', title: 'Golden Shores' },
  { id: 4, url: 'https://images.pexels.com/photos/1483139/pexels-photo-1483139.jpeg?auto=compress&cs=tinysrgb&w=800', category: 'Nature', title: 'Tea Plantations' },
  { id: 5, url: 'https://images.pexels.com/photos/631317/pexels-photo-631317.jpeg?auto=compress&cs=tinysrgb&w=800', category: 'Adventure', title: 'Wildlife Safari' },
  { id: 6, url: 'https://images.pexels.com/photos/3601422/pexels-photo-3601422.jpeg?auto=compress&cs=tinysrgb&w=800', category: 'Nature', title: 'Misty Mountains' },
  { id: 7, url: 'https://images.pexels.com/photos/9373053/pexels-photo-9373053.jpeg?auto=compress&cs=tinysrgb&w=800', category: 'Culture', title: 'Colonial Heritage' },
  { id: 8, url: 'https://images.pexels.com/photos/127160/pexels-photo-127160.jpeg?auto=compress&cs=tinysrgb&w=800', category: 'Culture', title: 'Sacred Temple' },
  { id: 9, url: 'https://images.pexels.com/photos/1619317/pexels-photo-1619317.jpeg?auto=compress&cs=tinysrgb&w=800', category: 'Nature', title: 'Scenic Railway' },
  { id: 10, url: 'https://images.pexels.com/photos/3155726/pexels-photo-3155726.jpeg?auto=compress&cs=tinysrgb&w=800', category: 'Beaches', title: 'Coastal Beauty' },
  { id: 11, url: 'https://images.pexels.com/photos/3155666/pexels-photo-3155666.jpeg?auto=compress&cs=tinysrgb&w=800', category: 'Adventure', title: 'Mountain Hiking' },
  { id: 12, url: 'https://images.pexels.com/photos/3155683/pexels-photo-3155683.jpeg?auto=compress&cs=tinysrgb&w=800', category: 'Beaches', title: 'Sunset Views' }
];

export default function Gallery() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedImage, setSelectedImage] = useState<number | null>(null);
  const [images, setImages] = useState<GalleryImage[]>(staticImages);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Helper to make image URLs absolute
  const toAbsoluteUrl = (url: string) => {
    if (!url) return 'https://via.placeholder.com/800x600?text=No+Image';
    if (url.startsWith('http')) return url;
    return `${BackendUrl}${url}`;
  };

  // Fetch gallery photos from backend
  useEffect(() => {
    const fetchGalleryPhotos = async () => {
      try {
        setLoading(true);
        let response;
        
        // Try different URL patterns
        try {
          response = await fetch(`${BackendUrl}/gallery/photos/`, {
            headers: { Accept: 'application/json' }
          });
          if (!response.ok) throw new Error('First URL failed');
        } catch {
          try {
            response = await fetch(`${BackendUrl}/api/gallery/photos/`, {
              headers: { Accept: 'application/json' }
            });
          } catch (fetchError) {
            console.error('Both URLs failed:', fetchError);
            throw new Error('Failed to fetch from both URLs');
          }
        }

        if (!response || !response.ok) {
          throw new Error(`HTTP ${response?.status || 'unknown'}`);
        }
        
        const data: GalleryPhotoAPI[] = await response.json();
        console.log('Fetched gallery data:', data); // Debug log
        
        // Transform backend data to frontend format using ACTUAL backend fields
        const transformedImages: GalleryImage[] = data.map((photo) => ({
          id: photo.id,
          url: toAbsoluteUrl(photo.image),
          category: photo.category || 'Nature',  // Use actual category from backend
          title: photo.title || `Gallery Photo ${photo.id}` // Use actual title from backend
        }));

        // Use backend data if available, otherwise use static images
        setImages(transformedImages.length > 0 ? transformedImages : staticImages);
        setError('');
      } catch (err) {
        console.error('Failed to fetch gallery photos:', err);
        setError('Using default gallery images');
        // Keep static images as fallback
        setImages(staticImages);
      } finally {
        setLoading(false);
      }
    };

    fetchGalleryPhotos();
  }, []);

  const filteredImages = activeCategory === 'All'
    ? images
    : images.filter(img => img.category === activeCategory);

  const selectedImageData = selectedImage ? images.find(img => img.id === selectedImage) : null;
  const selectedIndex = selectedImage ? images.findIndex(img => img.id === selectedImage) : -1;

  const goToPrevious = () => {
    if (selectedIndex > 0) {
      setSelectedImage(images[selectedIndex - 1].id);
    }
  };

  const goToNext = () => {
    if (selectedIndex < images.length - 1) {
      setSelectedImage(images[selectedIndex + 1].id);
    }
  };

  return (
    <section id="gallery" className="py-20 px-4 bg-gradient-to-b from-white to-gray-50">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12 animate-slide-up">
          <h2 className="text-5xl font-bold text-[#2D2D2D] mb-4">Gallery</h2>
          <p className="text-xl text-[#555555]">
            Glimpses of the paradise that awaits you
          </p>
          {error && <p className="text-sm text-amber-600 mt-2">{error}</p>}
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-[#555555]">Loading gallery...</p>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap justify-center gap-4 mb-12">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setActiveCategory(category)}
                  className={`px-6 py-3 rounded-full font-semibold transition-all duration-300 ${
                    activeCategory === category
                      ? 'bg-[#00A6A6] text-white shadow-lg scale-105'
                      : 'glass text-[#555555] hover:bg-[#FFD166] hover:text-white'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredImages.length > 0 ? (
                filteredImages.map((image, index) => (
                  <div
                    key={image.id}
                    className="group relative overflow-hidden rounded-2xl shadow-lg cursor-pointer transform transition-all duration-500 hover:scale-105 hover:shadow-2xl animate-fade-in"
                    style={{ animationDelay: `${index * 0.05}s` }}
                    onClick={() => setSelectedImage(image.id)}
                  >
                    <img
                      src={image.url}
                      alt={image.title}
                      className="w-full h-64 object-cover transition-transform duration-500 group-hover:scale-110"
                      onError={(e: any) => {
                        e.currentTarget.src = 'https://via.placeholder.com/400x300?text=Image+Not+Found';
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    <div className="absolute bottom-0 left-0 right-0 p-4 text-white transform translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                      <h3 className="font-bold text-lg text-shadow">{image.title}</h3>
                      <p className="text-sm text-shadow">{image.category}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-full text-center py-8">
                  <p className="text-[#555555]">No images found for this category.</p>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Lightbox modal */}
      {selectedImage && selectedImageData && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <button
            onClick={() => setSelectedImage(null)}
            className="absolute top-4 right-4 glass p-3 rounded-full text-white hover:bg-white/20 transition-all z-10"
          >
            <X className="w-6 h-6" />
          </button>

          {selectedIndex > 0 && (
            <button
              onClick={goToPrevious}
              className="absolute left-4 top-1/2 -translate-y-1/2 glass p-3 rounded-full text-white hover:bg-white/20 transition-all z-10"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          {selectedIndex < images.length - 1 && (
            <button
              onClick={goToNext}
              className="absolute right-4 top-1/2 -translate-y-1/2 glass p-3 rounded-full text-white hover:bg-white/20 transition-all z-10"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          <div className="max-w-5xl w-full animate-slide-up">
            <img
              src={selectedImageData.url}
              alt={selectedImageData.title}
              className="w-full h-auto max-h-[80vh] object-contain rounded-2xl shadow-2xl"
              onError={(e: any) => {
                e.currentTarget.src = 'https://via.placeholder.com/800x600?text=Image+Not+Found';
              }}
            />
            <div className="text-center mt-6">
              <h3 className="text-white text-2xl font-bold">{selectedImageData.title}</h3>
              <p className="text-gray-300 mt-2">{selectedImageData.category}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}