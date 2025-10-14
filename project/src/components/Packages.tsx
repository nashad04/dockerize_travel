import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Users, Star } from 'lucide-react';
import { BackendUrl } from '../BackendUrl';

const filters = [
  { id: 'all', label: 'All Packages' },
  { id: 'trending', label: 'Trending' },
  { id: 'five_day', label: '5-Day Packages' },
  { id: 'seven_days', label: '7-Day Packages' },
  { id: 'eight_days', label: '8-Day Packages' },
  { id: 'ten_days', label: '10-Day Packages' },
  { id: 'fourteen_days', label: '14-Day Packages' },
  { id: 'eighteen_days', label: '18-Day Packages' }
];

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

export default function Packages() {
  const [activeFilter, setActiveFilter] = useState('all');
  const [packages, setPackages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Helper to make image URLs absolute
  const toAbsoluteUrl = (url: string) => {
    if (!url) return 'https://images.pexels.com/photos/1007426/pexels-photo-1007426.jpeg?auto=compress&cs=tinysrgb&w=800';
    if (url.startsWith('http')) return url;
    return `${BackendUrl}${url}`;
  };

  // Fetch packages from backend
  useEffect(() => {
    const fetchPackages = async () => {
      try {
        setLoading(true);
        let response;
        
        // Try different URL patterns
        try {
          response = await fetch(`${BackendUrl}/places/`);
          if (!response.ok) throw new Error('First URL failed');
        } catch {
          response = await fetch(`${BackendUrl}/api/places/`);
        }

        if (!response || !response.ok) {
          throw new Error(`HTTP ${response?.status || 'unknown'}`);
        }
        
        const data = await response.json();
        console.log('Fetched packages:', data);
        setPackages(data);
        setError('');
      } catch (err) {
        console.error('Failed to fetch packages:', err);
        setError('Failed to load packages. Please try again later.');
        setPackages([]);
      } finally {
        setLoading(false);
      }
    };

    fetchPackages();
  }, []);

  const filteredPackages = packages.filter(pkg => {
    if (activeFilter === 'all') return true;
    return pkg.place_type === activeFilter;
  });

  const handleViewDetails = (packageId: number) => {
    navigate(`/package/${packageId}`);
  };

  if (loading) {
    return (
      <section className="py-20 px-4 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center">
            <h2 className="text-5xl font-bold text-[#2D2D2D] mb-4">Loading...</h2>
            <p className="text-xl text-[#555555]">Fetching tour packages</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="packages" className="py-20 px-4 bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12 animate-slide-up">
          <h2 className="text-5xl font-bold text-[#2D2D2D] mb-4">
            Tour Packages
          </h2>
          <p className="text-xl text-[#555555]">
            Carefully crafted experiences for every traveler
          </p>
          {error && <p className="text-red-600 mt-2">{error}</p>}
        </div>

        <div className="flex flex-wrap justify-center gap-4 mb-12">
          {filters.map((filter) => (
            <button
              key={filter.id}
              onClick={() => setActiveFilter(filter.id)}
              className={`px-6 py-3 rounded-full font-semibold transition-all duration-300 ${
                activeFilter === filter.id
                  ? 'bg-[#00A6A6] text-white shadow-lg scale-105'
                  : 'glass text-[#555555] hover:bg-[#FFD166] hover:text-white'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredPackages.length > 0 ? (
            filteredPackages.map((pkg, index) => {
              const days = getDaysFromType(pkg.place_type);
              
              return (
                <div
                  key={pkg.id}
                  className="group bg-white rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 animate-slide-up cursor-pointer"
                  style={{ animationDelay: `${index * 0.1}s` }}
                  onClick={() => handleViewDetails(pkg.id)}
                >
                  <div className="relative overflow-hidden">
                    <img
                      src={toAbsoluteUrl(pkg.main_image)}
                      alt={pkg.title}
                      className="w-full h-64 object-cover transition-transform duration-500 group-hover:scale-110"
                      onError={(e: any) => {
                        e.currentTarget.src = 'https://images.pexels.com/photos/1007426/pexels-photo-1007426.jpeg?auto=compress&cs=tinysrgb&w=800';
                      }}
                    />
                    {pkg.place_type === 'trending' && (
                      <div className="absolute top-4 right-4 bg-[#FF6B35] text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg">
                        🔥 Trending
                      </div>
                    )}
                    {days > 0 && (
                      <div className="absolute bottom-4 left-4 glass px-4 py-2 rounded-full text-white font-semibold">
                        <Calendar className="w-4 h-4 inline mr-2" />
                        {days} Days
                      </div>
                    )}
                  </div>

                  <div className="p-6">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-2xl font-bold text-[#2D2D2D]">
                        {pkg.title}
                      </h3>
                      <div className="flex items-center gap-1 text-[#FFD166]">
                        <Star className="w-5 h-5 fill-current" />
                        <span className="text-[#2D2D2D] font-semibold">4.8</span>
                      </div>
                    </div>

                    <p className="text-[#555555] mb-4 line-clamp-2">
                      {pkg.subtitle}
                    </p>

                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                      <div>
                        <span className="text-3xl font-bold text-[#00A6A6]">${pkg.price}</span>
                        <span className="text-[#7A7A7A] text-sm ml-2">per person</span>
                      </div>
                      <button className="bg-[#00A6A6] hover:bg-[#FF6B35] text-white px-6 py-3 rounded-full font-semibold transition-all duration-300 transform group-hover:scale-105">
                        View Details
                      </button>
                    </div>
                  </div>

                  <div className="glass-dark opacity-0 group-hover:opacity-100 absolute inset-0 flex items-center justify-center transition-opacity duration-300 pointer-events-none">
                    <div className="text-center text-white p-6">
                      <Users className="w-12 h-12 mx-auto mb-3" />
                      <p className="font-semibold">Click to explore this package</p>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="col-span-full text-center py-8">
              <p className="text-[#555555]">No packages found for this category.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}