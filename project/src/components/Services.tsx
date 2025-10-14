import { useEffect, useState } from 'react';
import { Car, Hotel, User, Mountain, Compass, Users } from 'lucide-react';
import { BackendUrl } from '../BackendUrl'; // make sure the filename/casing matches

const iconPool = [Car, Hotel, User, Mountain, Compass, Users];

export default function Services() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  useEffect(() => {
    const fetchServices = async () => {
      const tryFetch = async (url) => {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status} @ ${url}`);
        return res.json();
      };

      try {
        // Try without prefix first
        let data;
        try {
          data = await tryFetch(`${BackendUrl}/services/`);
        } catch (_) {
          // Fallback: many projects mount app URLs under /api/
          data = await tryFetch(`${BackendUrl}/api/services/`);
        }

        // Map backend fields to UI + attach icons
        const formatted = data.map((s, i) => ({
          id: s.id,
          title: s.service_title,
          description: s.service_description,
          icon: iconPool[i % iconPool.length],
        }));

        setServices(formatted);
      } catch (e) {
        console.error('Failed to load services:', e);
        setErr('Could not load services. Check your API URL (/services/ vs /api/services/).');
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, []);

  if (loading) {
    return (
      <section id="services" className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-5xl font-bold text-[#2D2D2D] mb-2">Our Services</h2>
          <p className="text-[#555555]">Loading…</p>
        </div>
      </section>
    );
  }

  if (err) {
    return (
      <section id="services" className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-5xl font-bold text-[#2D2D2D] mb-2">Our Services</h2>
          <p className="text-red-600">{err}</p>
        </div>
      </section>
    );
  }

  return (
    <section id="services" className="py-20 px-4 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16 animate-slide-up">
          <h2 className="text-5xl font-bold text-[#2D2D2D] mb-4">Our Services</h2>
          <p className="text-xl text-[#555555] max-w-2xl mx-auto">
            Everything you need for an unforgettable Sri Lankan adventure
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, index) => {
            const Icon = service.icon;
            return (
              <div
                key={service.id ?? index}
                className="group glass rounded-2xl p-8 hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 cursor-pointer animate-slide-up border border-gray-100"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="bg-gradient-to-br from-[#00A6A6] to-[#06D6A0] w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                  <Icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-[#2D2D2D] mb-3">{service.title}</h3>
                <p className="text-[#555555] leading-relaxed">{service.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}