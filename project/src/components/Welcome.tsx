import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { BackendUrl } from '../BackendUrl.jsx';

export default function Welcome() {
  // Define a type for destination items returned from the backend
  type Destination = {
    id: number | string;
    name: string;
    image: string;
    description?: string;
  };

  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [selectedDestination, setSelectedDestination] = useState<number | string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Update the URL to include /api/ if needed
    fetch(`${BackendUrl}/api/items/`)  // <- Added /api/ here
      .then(response => {
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
      })
      .then(data => {
        const transformedData = data.map(item => ({
          id: item.id,
          name: item.title,
          image: item.image?.startsWith('http') ? item.image : `${BackendUrl}${item.image}`,
          description: item.description
        }));
        setDestinations(transformedData);
        setLoading(false);
      })
      .catch(error => {
        console.error('Error fetching data:', error);
        setLoading(false);
        // Use fallback data if API fails
        setDestinations([
          {
            id: 1,
            name: 'Sigiriya Rock',
            image: 'https://images.pexels.com/photos/10597979/pexels-photo-10597979.jpeg?auto=compress&cs=tinysrgb&w=800',
            description: 'Ancient rock fortress and palace ruins with breathtaking frescoes and gardens.'
          },
          {
            id: 2,
            name: 'Galle Fort',
            image: 'https://images.pexels.com/photos/9373053/pexels-photo-9373053.jpeg?auto=compress&cs=tinysrgb&w=800',
            description: 'Historic 17th-century Dutch fort with cobblestone streets.'
          }
        ]);
      });
  }, []);

  if (loading) {
    return (
      <section id="welcome" className="py-20 px-4 bg-gradient-to-b from-white to-gray-50">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-5xl font-bold text-[#2D2D2D] mb-4">Loading...</h2>
        </div>
      </section>
    );
  }

  return (
    <section id="welcome" className="py-20 px-4 bg-gradient-to-b from-white to-gray-50">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16 animate-slide-up">
          <h2 className="text-5xl font-bold text-[#2D2D2D] mb-4">
            Welcome to Sri Lanka
          </h2>
          <p className="text-xl text-[#555555] max-w-3xl mx-auto">
            A land of endless beauty, ancient culture, and warm hospitality.
            Discover the magic that awaits you at every corner of this tropical paradise.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
          {destinations.map((dest, index) => (
            <div
              key={dest.id}
              className="group relative overflow-hidden rounded-2xl shadow-lg cursor-pointer transform transition-all duration-500 hover:scale-105 hover:shadow-2xl animate-slide-up"
              style={{ animationDelay: `${index * 0.1}s` }}
              onClick={() => setSelectedDestination(dest.id)}
            >
              <img
                src={dest.image}
                alt={dest.name}
                className="w-full h-64 object-cover transition-transform duration-500 group-hover:scale-110"
                onError={(e) => {
                  e.currentTarget.src = 'https://images.pexels.com/photos/10597979/pexels-photo-10597979.jpeg?auto=compress&cs=tinysrgb&w=800';
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <h3 className="text-white text-xl font-bold text-shadow">
                  {dest.name}
                </h3>
              </div>
              <div className="absolute inset-0 glass-dark opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center p-6">
                <p className="text-white text-center text-sm">
                  Click to learn more
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {selectedDestination && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl animate-slide-up">
            <div className="relative">
              <img
                src={destinations.find(d => d.id === selectedDestination)?.image}
                alt=""
                className="w-full h-80 object-cover"
              />
              <button
                onClick={() => setSelectedDestination(null)}
                className="absolute top-4 right-4 glass p-2 rounded-full text-white hover:bg-white/20 transition-all"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="p-8">
              <h3 className="text-3xl font-bold text-[#2D2D2D] mb-4">
                {destinations.find(d => d.id === selectedDestination)?.name}
              </h3>
              <p className="text-[#555555] text-lg leading-relaxed">
                {destinations.find(d => d.id === selectedDestination)?.description}
              </p>
              <button className="mt-6 bg-[#00A6A6] hover:bg-[#FF6B35] text-white px-6 py-3 rounded-full font-semibold transition-all duration-300">
                Book This Destination
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}