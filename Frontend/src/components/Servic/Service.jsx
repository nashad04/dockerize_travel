import React, { useEffect, useState, useRef, useMemo } from "react";
import { motion } from "framer-motion";
import PropTypes from "prop-types";
import { useNavigate } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { BackendUrl } from "../../BackendUrl";
import "../../App.css"; // <-- Add this line at the top with other imports

// Register GSAP plugin only if window is defined (SSR safety)
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, ScrollSmoother);
}

// Helper: get image URL for preview (like AddPlace)
const getImageUrl = (img) => {
  if (!img) return "/placeholder.svg";
  if (typeof img === "string" && (img.startsWith("http://") || img.startsWith("https://"))) {
    return img;
  }
  if (typeof img === "string") {
    const cleanPath = img.startsWith('/') ? img.substring(1) : img;
    return `${BackendUrl}/${cleanPath}`;
  }
  if (img instanceof File) {
    return URL.createObjectURL(img);
  }
  return "/placeholder.svg";
};

const PlaceCard = ({ place, onClick, buttonText = "Book Now" }) => {
  const cardRef = useRef(null);

  useEffect(() => {
    let anim;
    if (typeof window !== "undefined" && cardRef.current) {
      anim = gsap.fromTo(
        cardRef.current,
        { autoAlpha: 0, y: 80, scale: 0.96 },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: 1.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: cardRef.current,
            start: "top 85%",
            end: "bottom 60%",
            scrub: 0.5,
            toggleActions: "play none none reverse",
          },
        }
      );
    }
    return () => {
      // Kill the animation and its associated ScrollTrigger on unmount
      anim?.kill();
    };
  }, []);

  return (
    <motion.div
      ref={cardRef}
      className="bg-white shadow-lg rounded-xl overflow-hidden hover:shadow-xl transition-shadow duration-300"
      // Remove initial/whileInView for GSAP to take over scroll animation
      whileHover={{ scale: 1.05 }}
      transition={{ duration: 0.6 }}
    >
      <motion.div
        className="overflow-hidden relative"
        whileHover={{ scale: 1.1 }}
        transition={{ duration: 0.3 }}
      >
        <img
          src={getImageUrl(place.main_image)}
          alt={place.title}
          className="w-full h-60 object-cover transition-transform duration-300"
        />
        <div className="absolute bottom-0 left-0 right-0 bg-[#424651]/90 text-white p-4">
          <h5 className="text-xl font-semibold">
            {place.title}
          </h5>

          {place.package_title && (
            <h2 className="text-lg font-medium text-blue-300 mt-1">
              Packages : {place.package_title}
            </h2>
          )}
          {place.description && (
            <p className="text-gray-300 mt-1 text-sm">{place.description}</p>
          )}
        </div>
      </motion.div>
      <div className="p-5 bg-[#424651] text-white">
        <div className="mt-4 flex justify-between items-center">
          <span className="text-lg font-bold">
            ${" "}
            {place.price
              ? Number(place.price).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
              : "0.00"}
          </span>
          <motion.button
            onClick={() => onClick(place)}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-full transition-colors duration-300"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {buttonText}
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};

PlaceCard.propTypes = {
  place: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    main_image: PropTypes.string,
    title: PropTypes.string,
    package_title: PropTypes.string,
    description: PropTypes.string,
    price: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  }).isRequired,
  onClick: PropTypes.func.isRequired,
  buttonText: PropTypes.string,
};

const SectionHeader = ({ title }) => (
  <motion.h1
    initial={{ opacity: 0, x: -20 }}
    whileInView={{ opacity: 1, x: 0 }}
    viewport={{ once: true, margin: "-100px" }}
    transition={{ duration: 0.5 }}
    className="text-3xl font-bold mb-10 mt-10"
  >
    {title}
  </motion.h1>
);

SectionHeader.propTypes = {
  title: PropTypes.string.isRequired,
};

const trendingLayout = [
  { className: "lg:col-span-4 md:col-span-2 col-span-1 relative rounded-lg overflow-hidden h-[400px]", delay: 0.15 },
  { className: "lg:col-span-4 md:col-span-2 col-span-1 relative rounded-lg overflow-hidden h-[400px]", delay: 0.30 },
  { className: "lg:col-span-4 lg:row-span-2 md:col-span-2 col-span-1 relative rounded-lg overflow-hidden h-[800px]", delay: 0.45 },
  { className: "lg:col-span-6 md:col-span-2 col-span-1 relative rounded-lg overflow-hidden h-[400px]", delay: 0.60 },
  { className: "lg:col-span-2 md:col-span-2 col-span-1 relative rounded-lg overflow-hidden h-[400px]", delay: 0.75 },
];

const TrendingCard = ({ place, layout, navigate }) => (
  <motion.div
    className={layout.className}
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "0px 0px -100px 0px" }}
    transition={{
      duration: 0.8,
      ease: [0.16, 0.77, 0.47, 0.97],
      delay: layout.delay,
    }}
    whileHover={{ scale: 1.05 }}
  >
    <img
      src={getImageUrl(place.main_image)}
      alt={place.title}
      className="absolute inset-0 w-full h-full object-cover"
    />
    <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
    <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
      <h3 className="text-xl font-bold mb-2">{place.title}</h3>
      {place.package_title && (
        <p className="text-blue-300 mb-2">{place.package_title}</p>
      )}
    </div>
    <button
      onClick={() => navigate(`/PlaceView/${place.id}`, { state: { place } })}
      className="absolute bottom-4 right-4 bg-blue-600 hover:bg-teal-700 text-white px-6 py-2 rounded-lg transition-colors"
    >
      Book Now
    </button>
  </motion.div>
);

TrendingCard.propTypes = {
  place: PropTypes.object.isRequired,
  layout: PropTypes.object.isRequired,
  navigate: PropTypes.func.isRequired,
};

// Particle background component (from PlaceView.jsx)
const ParticleBackground = () => {
  // SSR safety for window
  const width = typeof window !== "undefined" ? window.innerWidth : 1920;
  const height = typeof window !== "undefined" ? window.innerHeight : 1080;
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {[...Array(20)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-2 h-2 bg-white/20 rounded-full"
          initial={{
            x: Math.random() * width,
            y: Math.random() * height,
            scale: Math.random() * 2,
          }}
          animate={{
            y: [null, Math.random() * height],
            opacity: [0, 0.5, 0],
          }}
          transition={{
            duration: Math.random() * 10 + 10,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      ))}
    </div>
  );
};

export default function TravelService() {
  const navigate = useNavigate();
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const smootherRef = useRef(null);
  const mainRef = useRef(null);

  // Add scroll to top on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      window.scrollTo(0, 0);
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    fetch(`${BackendUrl}/api/places/`)
      .then((res) => res.json())
      .then((data) => {
        setPlaces(data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching places:", error);
        setLoading(false);
      });
  }, []);

  // GSAP ScrollSmoother effect
  useEffect(() => {
    if (typeof window !== "undefined" && mainRef.current && !smootherRef.current) {
      smootherRef.current = ScrollSmoother.create({
        wrapper: "#smooth-wrapper",
        content: "#smooth-content",
        smooth: 1.2,
        effects: true,
      });
      window.scrollTo(0, 0);
      if (smootherRef.current) {
        smootherRef.current.scrollTo(0, true);
      }
    }
    return () => {
      if (smootherRef.current) {
        smootherRef.current.kill();
        smootherRef.current = null;
      }
    };
  }, []);

  const categorizedPlaces = useMemo(() => {
    const categories = {
      trending: [],
      five_day: [],
      seven_days: [],
      eight_days: [],
      ten_days: [],
      fourteen_days: [],
      eighteen_days: [],
    };

    for (const place of places) {
      if (place.place_type && categories[place.place_type]) {
        categories[place.place_type].push(place);
      }
    }
    return categories;
  }, [places]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <div className="loader" />
        <div className="mt-4 text-lg text-gray-300"></div>
      </div>
    );
  }

  return (
    <section className="relative w-full min-h-screen bg-gradient-to-br from-black via-black to-blue-900 overflow-hidden">
      {/* Blue blurred circle background effect */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 z-0 h-[400px] w-[400px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-600 opacity-40 blur-[180px]" />
      <ParticleBackground />
      <div className="relative z-10" id="smooth-wrapper">
        <div id="smooth-content" ref={mainRef}>
          <div
            className="container mx-auto py-20 px-5"
            style={{ scrollBehavior: "smooth" }} // Enable smooth scroll for anchor navigation
          >
            {/* Trending Section */}
            {categorizedPlaces.trending.length > 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1.2, ease: "easeOut" }}
                className="mb-16"
                style={{ marginTop: "80px" }} // Add margin to push Trending below navbar
              >
                <h1 className="text-3xl font-bold mb-6">Trending</h1>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4">
                  {categorizedPlaces.trending.slice(0, 5).map((place, index) =>
                    place.main_image ? (
                      <TrendingCard
                        key={place.id}
                        place={place}
                        layout={trendingLayout[index]}
                        navigate={navigate}
                      />
                    ) : null
                  )}
                </div>
              </motion.div>
            ) : (
              <div className="text-center py-16">
                <h2 className="text-2xl font-semibold text-gray-600">No Trending Places Available</h2>
                <p className="text-gray-500 mt-2">Check back later for exciting destinations!</p>
              </div>
            )}
            {[
              { title: "Five Day Package", places: categorizedPlaces.five_day, buttonText: "View Details" },
              { title: "Seven Days Package", places: categorizedPlaces.seven_days, buttonText: "Buy Now" },
              { title: "Eight Days Package", places: categorizedPlaces.eight_days, buttonText: "Buy Now" },
              { title: "Ten Days Package", places: categorizedPlaces.ten_days, buttonText: "Buy Now" },
              { title: "Fourteen Days Package", places: categorizedPlaces.fourteen_days, buttonText: "Buy Now" },
              { title: "Eighteen Days Package", places: categorizedPlaces.eighteen_days, buttonText: "Buy Now" },
            ].map((section) =>
              section.places.length > 0 ? (
                <React.Fragment key={section.title}>
                  <SectionHeader title={section.title} />
                  <motion.div
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    transition={{ duration: 0.8 }}
                  >
                    {section.places.map((place) => (
                      <PlaceCard
                        key={place.id}
                        place={place}
                        onClick={(p) => navigate(`/PlaceView/${p.id}`, { state: { place: p } })}
                        buttonText={section.buttonText}
                      />
                    ))}
                  </motion.div>
                </React.Fragment>
              ) : null
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
