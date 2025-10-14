import { useState, useEffect } from 'react';
import { Shield, Heart, Award, TrendingUp } from 'lucide-react';
import { BackendUrl } from "../BackendUrl"; // Adjust the import path as needed

export default function About() {
  const [aboutData, setAboutData] = useState({
    mainContent: {
      title: 'About Us',
      paragraph1: '',
      paragraph2: '',
      visionTitle: 'Our Vision',
      visionText: ''
    },
    features: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // API Base URL
  const API_BASE_URL = `${BackendUrl}/api`;

  // Icon mapping
  const iconMap = {
    'Shield': Shield,
    'Heart': Heart,
    'Award': Award,
    'TrendingUp': TrendingUp
  };

  // Fetch about data from backend
  useEffect(() => {
    fetchAboutData();
  }, []);

  const fetchAboutData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`${API_BASE_URL}/about/complete/`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch about data');
      }
      
      const data = await response.json();
      
      // Update state with fetched data
      setAboutData({
        mainContent: {
          title: data.main_content?.title || 'About Us',
          paragraph1: data.main_content?.paragraph1 || '',
          paragraph2: data.main_content?.paragraph2 || '',
          visionTitle: data.main_content?.vision_title || 'Our Vision',
          visionText: data.main_content?.vision_text || ''
        },
        features: data.features?.filter(f => f.is_active) || []
      });
      
      setLoading(false);
    } catch (err) {
      console.error('Error fetching about data:', err);
      setError('Failed to load content. Please try again later.');
      setLoading(false);
      
      // Set default fallback data in case of error
      setAboutData({
        mainContent: {
          title: 'About Us',
          paragraph1: 'We are a passionate team of travel experts dedicated to showcasing the incredible beauty and rich culture of Sri Lanka. With years of experience and deep local knowledge, we craft personalized journeys that go beyond typical tourism.',
          paragraph2: 'Our mission is to create unforgettable experiences while promoting sustainable tourism and supporting local communities. Every tour is designed with care, ensuring you discover the hidden gems and authentic spirit of this magical island.',
          visionTitle: 'Our Vision',
          visionText: 'To be Sri Lanka\'s most trusted travel partner, inspiring connections between travelers and the island\'s natural beauty, cultural heritage, and warm hospitality.'
        },
        features: [
          {
            id: 1,
            icon: 'Shield',
            title: 'Trusted & Reliable',
            description: 'Over 10 years of excellence in Sri Lankan tourism with 5000+ happy travelers'
          },
          {
            id: 2,
            icon: 'Heart',
            title: 'Local Experience',
            description: 'Authentic insider knowledge and genuine connections with local communities'
          },
          {
            id: 3,
            icon: 'Award',
            title: 'Award Winning',
            description: 'Recognized for outstanding service and sustainable tourism practices'
          },
          {
            id: 4,
            icon: 'TrendingUp',
            title: 'Best Value',
            description: 'Competitive pricing with no hidden costs and 24/7 customer support'
          }
        ]
      });
    }
  };

  // Get icon component from string name
  const getIconComponent = (iconName) => {
    return iconMap[iconName] || Shield;
  };

  // Loading skeleton
  if (loading) {
    return (
      <section id="about" className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
            <div className="animate-pulse">
              <div className="h-12 bg-gray-200 rounded w-3/4 mb-6"></div>
              <div className="space-y-3">
                <div className="h-4 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded w-5/6"></div>
              </div>
              <div className="mt-8 bg-gray-200 h-40 rounded-3xl"></div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="bg-gray-100 rounded-2xl p-6 animate-pulse">
                  <div className="w-14 h-14 bg-gray-200 rounded-xl mb-4"></div>
                  <div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Error state
  if (error && aboutData.features.length === 0) {
    return (
      <section id="about" className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center">
            <p className="text-red-600 mb-4">{error}</p>
            <button 
              onClick={fetchAboutData}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition"
            >
              Retry
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="about" className="py-20 px-4 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="animate-slide-up">
            <h2 className="text-5xl font-bold text-[#2D2D2D] mb-6">
              {aboutData.mainContent.title}
            </h2>
            
            {aboutData.mainContent.paragraph1 && (
              <p className="text-lg text-[#555555] mb-6 leading-relaxed">
                {aboutData.mainContent.paragraph1}
              </p>
            )}
            
            {aboutData.mainContent.paragraph2 && (
              <p className="text-lg text-[#555555] mb-8 leading-relaxed">
                {aboutData.mainContent.paragraph2}
              </p>
            )}

            {aboutData.mainContent.visionText && (
              <div className="bg-gradient-to-br from-[#00A6A6] to-[#06D6A0] p-8 rounded-3xl text-white shadow-xl">
                <h3 className="text-2xl font-bold mb-4">
                  {aboutData.mainContent.visionTitle}
                </h3>
                <p className="leading-relaxed">
                  {aboutData.mainContent.visionText}
                </p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {aboutData.features.map((feature, index) => {
              const Icon = getIconComponent(feature.icon);
              return (
                <div
                  key={feature.id || index}
                  className="glass rounded-2xl p-6 hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 cursor-pointer animate-slide-up border border-gray-100"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="bg-gradient-to-br from-[#FF6B35] to-[#FFD166] w-14 h-14 rounded-xl flex items-center justify-center mb-4 shadow-lg">
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-[#2D2D2D] mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-[#555555] text-sm leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}