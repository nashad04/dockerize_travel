import React, { useState, useEffect } from 'react';
import { Linkedin, Facebook, Instagram, Loader2, Users } from 'lucide-react';
import { BackendUrl } from "../BackendUrl";

export default function Team() {
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchTeamMembers();
  }, []);

  const fetchTeamMembers = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`${BackendUrl}/api/team/members/`);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch team members (${response.status})`);
      }
      
      const data = await response.json();
      
      // Filter only active members and sort by order
      const activeMembers = data
        .filter(member => member.is_active)
        .sort((a, b) => (a.order || 0) - (b.order || 0))
        .map(member => ({
          id: member.id,
          name: member.name,
          role: member.role || 'Team Member',
          image: buildImageUrl(member.image_url || member.image),
          bio: member.bio || '',
          social: {
            linkedin: member.linkedin || '#',
            facebook: member.facebook || '#',
            instagram: member.instagram || '#'
          }
        }));
      
      setTeam(activeMembers);
    } catch (err) {
      console.error('Error fetching team members:', err);
      setError(err.message);
      
      // Optional: Set fallback data
      setTeam(getFallbackTeam());
    } finally {
      setLoading(false);
    }
  };

  const buildImageUrl = (imagePath) => {
    if (!imagePath) {
      // Return a default placeholder image
      return 'https://via.placeholder.com/400x400/cccccc/666666?text=Team+Member';
    }
    
    // If it's already a full URL, return as is
    if (imagePath.startsWith('http') || imagePath.startsWith('//')) {
      return imagePath;
    }
    
    // Otherwise, prepend the backend URL
    const cleanPath = imagePath.startsWith('/') ? imagePath.slice(1) : imagePath;
    return `${BackendUrl}/${cleanPath}`;
  };

  // Fallback team data in case API fails
  const getFallbackTeam = () => {
    return [
      {
        id: 1,
        name: 'Rajesh Fernando',
        role: 'Founder & CEO',
        image: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=400',
        bio: '15+ years in tourism industry. Passionate about sustainable travel and cultural preservation.',
        social: {
          linkedin: '#',
          facebook: '#',
          instagram: '#'
        }
      },
      {
        id: 2,
        name: 'Priya Wickramasinghe',
        role: 'Head of Operations',
        image: 'https://images.pexels.com/photos/3765146/pexels-photo-3765146.jpeg?auto=compress&cs=tinysrgb&w=400',
        bio: 'Expert trip planner with deep knowledge of every corner of Sri Lanka.',
        social: {
          linkedin: '#',
          facebook: '#',
          instagram: '#'
        }
      },
      {
        id: 3,
        name: 'Chaminda Silva',
        role: 'Senior Tour Guide',
        image: 'https://images.pexels.com/photos/3785079/pexels-photo-3785079.jpeg?auto=compress&cs=tinysrgb&w=400',
        bio: 'Certified guide specializing in cultural heritage and wildlife tours.',
        social: {
          linkedin: '#',
          facebook: '#',
          instagram: '#'
        }
      }
    ];
  };

  // Loading state
  if (loading) {
    return (
      <section id="team" className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-bold text-[#2D2D2D] mb-4">
              Meet Our Team
            </h2>
            <p className="text-xl text-[#555555] max-w-2xl mx-auto">
              The passionate people behind your perfect Sri Lankan adventure
            </p>
          </div>
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-12 h-12 animate-spin text-[#00A6A6]" />
            <span className="ml-3 text-lg text-[#555555]">Loading team members...</span>
          </div>
        </div>
      </section>
    );
  }

  // Error state with fallback data
  if (error && team.length === 0) {
    return (
      <section id="team" className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-bold text-[#2D2D2D] mb-4">
              Meet Our Team
            </h2>
            <p className="text-xl text-[#555555] max-w-2xl mx-auto">
              The passionate people behind your perfect Sri Lankan adventure
            </p>
          </div>
          <div className="text-center py-12">
            <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-lg text-[#555555]">Unable to load team members</p>
            <button 
              onClick={fetchTeamMembers}
              className="mt-4 px-6 py-2 bg-[#00A6A6] text-white rounded-lg hover:bg-[#008585] transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      </section>
    );
  }

  // Empty state
  if (team.length === 0) {
    return (
      <section id="team" className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-bold text-[#2D2D2D] mb-4">
              Meet Our Team
            </h2>
            <p className="text-xl text-[#555555] max-w-2xl mx-auto">
              The passionate people behind your perfect Sri Lankan adventure
            </p>
          </div>
          <div className="text-center py-12">
            <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-lg text-[#555555]">No team members available at the moment</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="team" className="py-20 px-4 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16 animate-slide-up">
          <h2 className="text-5xl font-bold text-[#2D2D2D] mb-4">
            Meet Our Team
          </h2>
          <p className="text-xl text-[#555555] max-w-2xl mx-auto">
            The passionate people behind your perfect Sri Lankan adventure
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {team.map((member, index) => (
            <div
              key={member.id}
              className="group bg-white rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 animate-slide-up"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="relative overflow-hidden">
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-full h-80 object-cover transition-transform duration-500 group-hover:scale-110"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = 'https://via.placeholder.com/400x400/cccccc/666666?text=' + encodeURIComponent(member.name);
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>

              <div className="p-6">
                <h3 className="text-2xl font-bold text-[#2D2D2D] mb-1">
                  {member.name}
                </h3>
                <p className="text-[#00A6A6] font-semibold mb-4">
                  {member.role}
                </p>
                {member.bio && (
                  <p className="text-[#555555] text-sm leading-relaxed mb-4">
                    {member.bio}
                  </p>
                )}

                <div className="flex gap-3 pt-4 border-t border-gray-100">
                  {member.social.linkedin && member.social.linkedin !== '#' && member.social.linkedin !== '' ? (
                    <a
                      href={member.social.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="glass w-10 h-10 rounded-full flex items-center justify-center text-[#00A6A6] hover:bg-[#00A6A6] hover:text-white transition-all duration-300"
                    >
                      <Linkedin className="w-5 h-5" />
                    </a>
                  ) : (
                    <span className="glass w-10 h-10 rounded-full flex items-center justify-center text-gray-300 cursor-not-allowed">
                      <Linkedin className="w-5 h-5" />
                    </span>
                  )}
                  
                  {member.social.facebook && member.social.facebook !== '#' && member.social.facebook !== '' ? (
                    <a
                      href={member.social.facebook}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="glass w-10 h-10 rounded-full flex items-center justify-center text-[#00A6A6] hover:bg-[#00A6A6] hover:text-white transition-all duration-300"
                    >
                      <Facebook className="w-5 h-5" />
                    </a>
                  ) : (
                    <span className="glass w-10 h-10 rounded-full flex items-center justify-center text-gray-300 cursor-not-allowed">
                      <Facebook className="w-5 h-5" />
                    </span>
                  )}
                  
                  {member.social.instagram && member.social.instagram !== '#' && member.social.instagram !== '' ? (
                    <a
                      href={member.social.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="glass w-10 h-10 rounded-full flex items-center justify-center text-[#00A6A6] hover:bg-[#00A6A6] hover:text-white transition-all duration-300"
                    >
                      <Instagram className="w-5 h-5" />
                    </a>
                  ) : (
                    <span className="glass w-10 h-10 rounded-full flex items-center justify-center text-gray-300 cursor-not-allowed">
                      <Instagram className="w-5 h-5" />
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Optional: Show error message if API failed but we're showing fallback data */}
        {error && team.length > 0 && (
          <div className="mt-8 text-center">
            <p className="text-sm text-gray-500">
              Note: Currently showing cached data. 
              <button 
                onClick={fetchTeamMembers}
                className="ml-2 text-[#00A6A6] hover:underline"
              >
                Refresh
              </button>
            </p>
          </div>
        )}
      </div>
    </section>
  );
}