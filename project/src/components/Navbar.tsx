import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { BackendUrl } from "../BackendUrl";

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [companyLogo, setCompanyLogo] = useState<string | null>(null);
  const [logoLoading, setLogoLoading] = useState(true);
  const [logoKey, setLogoKey] = useState(0); // Force re-render
  const location = useLocation();
  const navigate = useNavigate();

  // Default fallback logo
  const defaultLogo = "https://img.icons8.com/fluency/48/beach.png";

  // Build image URL (same logic as admin)
  const getImageUrl = (img: any): string => {
    if (!img) return defaultLogo;

    if (typeof img === "string") {
      const cleanPath = img.startsWith("/") ? img.substring(1) : img;

      if (cleanPath.startsWith("media/") || cleanPath.startsWith("static/")) {
        return `${BackendUrl}/${cleanPath}`;
      }

      if (img.startsWith("http://") || img.startsWith("https://")) {
        return img;
      }

      if (img.startsWith("/")) {
        return `${BackendUrl}${img}`;
      }

      return `${BackendUrl}/${img}`;
    }

    return defaultLogo;
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Function to fetch logo
  const fetchCompanyLogo = async () => {
    try {
      setLogoLoading(true);
      
      const response = await fetch(`${BackendUrl}/api/front/`);

      if (response.ok) {
        const data = await response.json();
        console.log("Fetched logo data:", data);
        
        const items = Array.isArray(data) ? data : [data];
        const withCompanyLogo = items.find((it: any) => it && it.company_logo);
        
        if (withCompanyLogo) {
          const logoUrl = getImageUrl(withCompanyLogo.company_logo);
          console.log("Processed logo URL:", logoUrl);
          setCompanyLogo(logoUrl);
          // Force image reload by updating key
          setLogoKey(prev => prev + 1);
        } else {
          setCompanyLogo(defaultLogo);
        }
      }
    } catch (error) {
      console.error("Failed to fetch company logo:", error);
      setCompanyLogo(defaultLogo);
    } finally {
      setLogoLoading(false);
    }
  };

  // Initial fetch
  useEffect(() => {
    fetchCompanyLogo();
  }, []);

  // Listen for logo updates from admin panel
  useEffect(() => {
    // Listen for custom event
    const handleLogoUpdate = () => {
      console.log("Logo update event received");
      fetchCompanyLogo();
    };

    // Listen for storage event (works across tabs)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'logoUpdated') {
        console.log("Logo update detected from storage");
        fetchCompanyLogo();
      }
    };

    window.addEventListener('logoUpdated', handleLogoUpdate);
    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('logoUpdated', handleLogoUpdate);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const scrollToPackages = () => {
    if (location.pathname !== "/") {
      navigate("/");
      setTimeout(() => {
        const packagesSection = document.getElementById("packages");
        packagesSection?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } else {
      const packagesSection = document.getElementById("packages");
      packagesSection?.scrollIntoView({ behavior: "smooth" });
    }
    setIsMobileMenuOpen(false);
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        isScrolled ? "glass-dark shadow-lg" : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            {logoLoading ? (
              <div className="w-10 h-10 bg-white/30 rounded animate-pulse" />
            ) : (
              <img
                key={logoKey}
                src={`${companyLogo}?t=${logoKey}`}
                alt="City Tours"
                className="w-10 h-10 object-contain group-hover:scale-110 transition-transform drop-shadow-lg"
                onError={(e) => {
                  console.error("Logo failed to load:", companyLogo);
                  (e.target as HTMLImageElement).src = defaultLogo;
                }}
              />
            )}
            <span className="text-white font-bold text-xl">City Tours</span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            <Link
              to="/"
              className="text-white hover:text-[#FFD166] font-semibold transition-colors"
            >
              Home
            </Link>
            <Link
              to="/blog"
              className="text-white hover:text-[#FFD166] font-semibold transition-colors"
            >
              Blog
            </Link>
            <button
              onClick={scrollToPackages}
              className="bg-[#FF6B35] hover:bg-[#FFD166] text-white px-6 py-2.5 rounded-full font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg"
            >
              Book Now
            </button>
          </div>

          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden text-white p-2"
          >
            {isMobileMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>

        {isMobileMenuOpen && (
          <div className="md:hidden mt-4 glass rounded-2xl p-6 space-y-4 animate-slide-up">
            <Link
              to="/"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block text-white hover:text-[#FFD166] font-semibold transition-colors"
            >
              Home
            </Link>
            <Link
              to="/blog"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block text-white hover:text-[#FFD166] font-semibold transition-colors"
            >
              Blog
            </Link>
            <button
              onClick={scrollToPackages}
              className="w-full bg-[#FF6B35] hover:bg-[#FFD166] text-white px-6 py-2.5 rounded-full font-semibold transition-all duration-300 shadow-lg"
            >
              Book Now
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}