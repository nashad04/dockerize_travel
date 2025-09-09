import { useState, useEffect } from "react";
import axios from "axios";
import "./Slider.css";
import {BackendUrl} from "../../BackendUrl";
import React from "react";

const LoadingEffect = () => (
  <div style={{ position: "relative", width: 400, height: 300 }}>
    <svg
      style={{
        left: "50%",
        top: "50%",
        position: "absolute",
        transform: "translate(-50%, -50%) matrix(1, 0, 0, 1, 0, 0)",
      }}
      preserveAspectRatio="xMidYMid meet"
      viewBox="0 0 187.3 93.7"
      height="300px"
      width="400px"
    >
      <path
        d="M93.9,46.4c9.3,9.5,13.8,17.9,23.5,17.9s17.5-7.8,17.5-17.5s-7.8-17.6-17.5-17.5c-9.7,0.1-13.3,7.2-22.1,17.1 c-8.9,8.8-15.7,17.9-25.4,17.9s-17.5-7.8-17.5-17.5s7.8-17.5,17.5-17.5S86.2,38.6,93.9,46.4z"
        strokeMiterlimit="10"
        strokeLinejoin="round"
        strokeLinecap="round"
        strokeWidth="4"
        fill="none"
        id="outline"
        stroke="#4E4FEB"
      ></path>
      <path
        d="M93.9,46.4c9.3,9.5,13.8,17.9,23.5,17.9s17.5-7.8,17.5-17.5s-7.8-17.6-17.5-17.5c-9.7,0.1-13.3,7.2-22.1,17.1 c-8.9,8.8-15.7,17.9-25.4,17.9s-17.5-7.8-17.5-17.5s7.8-17.5,17.5-17.5S86.2,38.6,93.9,46.4z"
        strokeMiterlimit="10"
        strokeLinejoin="round"
        strokeLinecap="round"
        strokeWidth="4"
        stroke="#4E4FEB"
        fill="none"
        opacity="0.05"
        id="outline-bg"
      ></path>
    </svg>
    <style>{`
      #outline {
        stroke-dasharray: 2.42777px, 242.77666px;
        stroke-dashoffset: 0;
        animation: anim 1.6s linear infinite;
      }
      @keyframes anim {
        12.5% {
          stroke-dasharray: 33.98873px, 242.77666px;
          stroke-dashoffset: -26.70543px;
        }
        43.75% {
          stroke-dasharray: 84.97183px, 242.77666px;
          stroke-dashoffset: -84.97183px;
        }
        100% {
          stroke-dasharray: 2.42777px, 242.77666px;
          stroke-dashoffset: -240.34889px;
        }
      }
    `}</style>
  </div>
);

const Slider = () => {
  const [displayText, setDisplayText] = useState("");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const fullText = "Welcome To";

  // Fetch items from backend
  useEffect(() => {
    const fetchItems = async () => {
      try {
        const response = await axios.get(`${BackendUrl}/api/items/`);
        setItems(response.data);
        setLoading(false);
      } catch (err) {
        setError('Failed to fetch items: ' + err.message);
        setLoading(false);
      }
    };

    fetchItems();
  }, []);

  // Typewriter effect for the heading
  useEffect(() => {
    let i = 0;
    const typing = setInterval(() => {
      if (i < fullText.length) {
        setDisplayText(fullText.substring(0, i + 1));
        i++;
      } else {
        clearInterval(typing);
      }
    }, 100);
    return () => clearInterval(typing);
  }, []);

  if (loading) return <div className="w-full h-[35vh] bg-black flex items-center justify-center text-white"><LoadingEffect /></div>;
  if (error) return <div className="w-full h-[35vh] bg-black flex items-center justify-center text-white">{error}</div>;

  return (
    <div className="relative w-full flex flex-col items-center bg-black overflow-hidden">
      {/* Blue blurred circle background effect */}
      <div className="z-0 absolute opacity-90 rounded-full blur-[200px] w-[40%] h-[40%] bg-blue-600 top-[100px] left-1/5 pointer-events-none" />
      {/* Animated Header with gradient background */}
      <div className="h-[35vh] w-full bg-black flex flex-col items-center justify-center gap-2 pt-4 pb-0">
        <p className="m-0 text-transparent text-3xl sm:text-4xl md:text-5xl font-mono font-medium uppercase animate-text bg-[url('https://images.unsplash.com/photo-1508624217470-5ef0f947d8be?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w0NzEyNjZ8MHwxfHNlYXJjaHwxM3x8b2NlYW58ZW58MHwwfHx8MTc0Mzc5MjQzNnww&ixlib=rb-4.0.3&q=80&w=1080')] bg-contain bg-clip-text opacity-90 filter contrast-150 tracking-widest leading-none">
          {displayText}
        </p>
        <p className="m-0 text-transparent text-5xl sm:text-7xl md:text-8xl font-mono font-extrabold uppercase animate-textReverse bg-[url('https://images.unsplash.com/photo-1488330890490-c291ecf62571?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w0NzEyNjZ8MHwxfHNlYXJjaHwzfHxncmVlbnxlbnwwfDB8fHwxNzQzNzkyMzgwfDA&ixlib=rb-4.0.3&q=80&w=1080')] bg-contain bg-clip-text filter contrast-150 leading-none">
          Sri Lanka
        </p>
      </div>
      {/* Grid Layout Section with Image Cards */}
      <section className="w-full py-8">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {items.map((item) => (
              <div key={item.id} className="card">
                <img 
                  src={`${BackendUrl}${item.image}`} 
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
                <div className="card__content">
                  <p className="card__title">{item.title}</p>
                  <p className="card__description">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      
    </div>
  );
};

export default Slider;