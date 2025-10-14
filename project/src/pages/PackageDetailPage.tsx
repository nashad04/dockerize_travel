import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Calendar, Users, Star, Check, X as XIcon, ArrowLeft } from 'lucide-react';
import ReservationModal from '../components/ReservationModal';
import { BackendUrl } from '../BackendUrl';

// Map backend place_type to display days
const getDaysFromType = (placeType: string): number => {
  const typeMap: { [key: string]: number } = {
    'five_day': 5,
    'seven_days': 7,
    'eight_days': 8,
    'ten_days': 10,
    'fourteen_days': 14,
    'eighteen_days': 18,
    'trending': 0
  };
  return typeMap[placeType] || 0;
};

export default function PackageDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isReservationOpen, setIsReservationOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);
  const [packageData, setPackageData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Helper to make image URLs absolute
  const toAbsoluteUrl = (url: string) => {
    if (!url) return 'https://images.pexels.com/photos/1007426/pexels-photo-1007426.jpeg?auto=compress&cs=tinysrgb&w=800';
    if (url.startsWith('http')) return url;
    return `${BackendUrl}${url}`;
  };

  // Parse string arrays
  const parseStringArray = (str: string): string[] => {
    if (!str) return [];
    try {
      return JSON.parse(str);
    } catch {
      return str.split(',').map(s => s.trim()).filter(s => s);
    }
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchPackageDetails();
  }, [id]);

  const fetchPackageDetails = async () => {
    try {
      setLoading(true);
      let response;
      
      // Try different URL patterns
      try {
        response = await fetch(`${BackendUrl}/places/${id}/`);
        if (!response.ok) throw new Error('First URL failed');
      } catch {
        response = await fetch(`${BackendUrl}/api/places/${id}/`);
      }

      if (!response || !response.ok) {
        throw new Error(`HTTP ${response?.status || 'unknown'}`);
      }
      
      const data = await response.json();
      console.log('Fetched package details:', data);
      setPackageData(data);
      setError('');
    } catch (err) {
      console.error('Failed to fetch package details:', err);
      setError('Failed to load package details.');
      setPackageData(null);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-[#2D2D2D] mb-4">Loading...</h2>
          <p className="text-[#555555]">Fetching package details</p>
        </div>
      </div>
    );
  }

  if (!packageData || error) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-[#2D2D2D] mb-4">
            {error || 'Package Not Found'}
          </h2>
          <button
            onClick={() => navigate('/')}
            className="bg-[#00A6A6] text-white px-6 py-3 rounded-full font-semibold"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  const included = parseStringArray(packageData.include);
  const excluded = parseStringArray(packageData.exclude);
  const days = getDaysFromType(packageData.place_type);
  
  // Create array of images for gallery
  const allImages = [
    packageData.main_image,
    ...(packageData.sub_images || []).map((img: any) => img.image)
  ].filter(Boolean);

  return (
    <div className="min-h-screen bg-white pt-20">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-[#00A6A6] hover:text-[#FF6B35] font-semibold mb-8 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Packages
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          <div>
            <img
              src={toAbsoluteUrl(allImages[selectedImage])}
              alt={packageData.title}
              className="w-full h-96 object-cover rounded-3xl shadow-2xl mb-4"
              onError={(e: any) => {
                e.currentTarget.src = 'https://images.pexels.com/photos/1007426/pexels-photo-1007426.jpeg?auto=compress&cs=tinysrgb&w=800';
              }}
            />
            {allImages.length > 1 && (
              <div className="grid grid-cols-4 gap-4">
                {allImages.slice(0, 4).map((img: string, index: number) => (
                  <img
                    key={index}
                    src={toAbsoluteUrl(img)}
                    alt={`View ${index + 1}`}
                    onClick={() => setSelectedImage(index)}
                    className={`w-full h-24 object-cover rounded-xl cursor-pointer transition-all ${
                      selectedImage === index
                        ? 'ring-4 ring-[#00A6A6] scale-105'
                        : 'hover:scale-105 opacity-70 hover:opacity-100'
                    }`}
                    onError={(e: any) => {
                      e.currentTarget.src = 'https://images.pexels.com/photos/1007426/pexels-photo-1007426.jpeg?auto=compress&cs=tinysrgb&w=800';
                    }}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="glass rounded-3xl p-8 border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-4xl font-bold text-[#2D2D2D]">{packageData.title}</h1>
              {packageData.place_type === 'trending' && (
                <span className="bg-[#FF6B35] text-white px-4 py-2 rounded-full text-sm font-bold">
                  🔥 Trending
                </span>
              )}
            </div>

            <p className="text-[#555555] text-lg mb-6">{packageData.subtitle}</p>

            <div className="flex items-center gap-6 mb-6">
              {days > 0 && (
                <div className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-[#00A6A6]" />
                  <span className="text-[#555555] font-semibold">{days} Days</span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 text-[#FFD166] fill-current" />
                <span className="text-[#2D2D2D] font-semibold">4.8 Rating</span>
              </div>
            </div>

            <div className="border-t border-b border-gray-200 py-6 mb-6">
              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-bold text-[#00A6A6]">${packageData.price}</span>
                <span className="text-[#7A7A7A]">per person</span>
              </div>
            </div>

            <button
              onClick={() => setIsReservationOpen(true)}
              className="w-full bg-gradient-to-r from-[#FF6B35] to-[#FFD166] hover:from-[#FFD166] hover:to-[#FF6B35] text-white px-8 py-4 rounded-full text-lg font-bold transition-all duration-300 transform hover:scale-105 shadow-lg"
            >
              Reserve Now
            </button>
          </div>
        </div>

        <div className="space-y-12">
          {packageData.about_place && (
            <section className="glass rounded-3xl p-8 animate-slide-up border border-gray-100">
              <h2 className="text-3xl font-bold text-[#2D2D2D] mb-6">About This Tour</h2>
              <p className="text-[#555555] text-lg leading-relaxed">{packageData.about_place}</p>
            </section>
          )}

          {packageData.itinerary_days && packageData.itinerary_days.length > 0 && (
            <section className="glass rounded-3xl p-8 animate-slide-up border border-gray-100">
              <h2 className="text-3xl font-bold text-[#2D2D2D] mb-6">Tour Itinerary</h2>
              <div className="space-y-8">
                {packageData.itinerary_days.map((day: any, index: number) => (
                  <div key={index} className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-lg transition-shadow">
                    <div className="flex items-start gap-4 mb-4">
                      <div className="bg-gradient-to-br from-[#FF6B35] to-[#FFD166] w-16 h-16 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg">
                        <span className="text-white text-xl font-bold">Day {day.day}</span>
                      </div>
                      <div className="flex-1">
                        {day.sub_iterative_description && (
                          <h3 className="text-xl font-bold text-[#2D2D2D] mb-2">
                            {day.sub_iterative_description}
                          </h3>
                        )}
                        {day.sub_description && (
                          <p className="text-[#555555]">{day.sub_description}</p>
                        )}
                      </div>
                    </div>
                    
                    {/* Itinerary Photos in Grid/Box Layout */}
                    {day.photos && day.photos.length > 0 && (
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-6">
                        {day.photos.map((photo: any, photoIdx: number) => (
                          <div 
                            key={photoIdx}
                            className="group relative overflow-hidden rounded-xl shadow-md hover:shadow-xl transition-all duration-300"
                          >
                            <img
                              src={toAbsoluteUrl(photo.image)}
                              alt={`Day ${day.day} - Photo ${photoIdx + 1}`}
                              className="w-full h-40 object-cover group-hover:scale-110 transition-transform duration-300"
                              onError={(e: any) => {
                                e.currentTarget.src = 'https://via.placeholder.com/300x200?text=Image+Not+Found';
                              }}
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                              <span className="absolute bottom-2 left-2 text-white text-sm font-semibold">
                                Photo {photoIdx + 1}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {included.length > 0 && (
              <section className="glass rounded-3xl p-8 animate-slide-up border border-gray-100">
                <h2 className="text-3xl font-bold text-[#2D2D2D] mb-6">What's Included</h2>
                <ul className="space-y-3">
                  {included.map((item: string, index: number) => (
                    <li key={index} className="flex items-start gap-3">
                      <div className="bg-gradient-to-br from-[#06D6A0] to-[#00A6A6] w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Check className="w-4 h-4 text-white" />
                      </div>
                      <span className="text-[#555555]">{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {excluded.length > 0 && (
              <section className="glass rounded-3xl p-8 animate-slide-up border border-gray-100">
                <h2 className="text-3xl font-bold text-[#2D2D2D] mb-6">What's Excluded</h2>
                <ul className="space-y-3">
                  {excluded.map((item: string, index: number) => (
                    <li key={index} className="flex items-start gap-3">
                      <div className="bg-gradient-to-br from-[#FF6B35] to-[#FFD166] w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        <XIcon className="w-4 h-4 text-white" />
                      </div>
                      <span className="text-[#555555]">{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          <div className="glass rounded-3xl p-8 text-center border border-gray-100">
            <h3 className="text-2xl font-bold text-[#2D2D2D] mb-4">
              Ready to Book Your Adventure?
            </h3>
            <p className="text-[#555555] mb-6 max-w-2xl mx-auto">
              Don't miss out on this incredible experience. Reserve your spot today and create
              memories that will last a lifetime!
            </p>
            <button
              onClick={() => setIsReservationOpen(true)}
              className="bg-gradient-to-r from-[#00A6A6] to-[#06D6A0] hover:from-[#06D6A0] hover:to-[#00A6A6] text-white px-12 py-4 rounded-full text-lg font-bold transition-all duration-300 transform hover:scale-105 shadow-lg"
            >
              <Users className="w-6 h-6 inline mr-2" />
              Reserve Now
            </button>
          </div>
        </div>
      </div>

      <ReservationModal
        isOpen={isReservationOpen}
        onClose={() => setIsReservationOpen(false)}
        packageData={{
          id: packageData.id,
          title: packageData.title,
          price: `$${packageData.price}`,
          days: days
        }}
      />
    </div>
  );
}