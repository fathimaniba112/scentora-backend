import React, { useEffect, useRef, useState } from "react";
import "../css/home.css";
import "../css/iconics.css"; // Ensure this is imported for grid styling
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { FiMenu, FiSearch, FiUser, FiStar, FiShoppingBag, FiX } from "react-icons/fi";
import Footer from "../pages/footer";

const Iconics = () => {
  const [iconics, setIconics] = useState([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const scrollRef = useRef(null);
  const animationRef = useRef(null);
  const speed = 0.4;
useEffect(() => {
  fetchIconics();
}, []);

useEffect(() => {
  if (iconics.length > 0) {
    startAutoScroll();
  }

  return () => cancelAnimationFrame(animationRef.current);
}, [iconics.length]);

  const fetchIconics = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/products/iconics");
      setIconics(res.data);
    } catch (error) {
      console.error("Error fetching iconics:", error);
    }
  };

  const handleProtectedNavigation = (path) => {
    const token = localStorage.getItem("token");
    token ? navigate(path) : navigate("/account");
  };

  const startAutoScroll = () => {
    const container = scrollRef.current;
    if (!container) return;
    const scroll = () => {
      container.scrollLeft += speed;
      if (container.scrollLeft >= container.scrollWidth - container.clientWidth) {
        container.scrollLeft = 0;
      }
      animationRef.current = requestAnimationFrame(scroll);
    };
    animationRef.current = requestAnimationFrame(scroll);
  };

  const stopAutoScroll = () => cancelAnimationFrame(animationRef.current);

  return (
    <>
      {/* SAME HEADER AS HOME */}
      
      {/* ICONICS CONTENT */}
      <section className="iconics-section" style={{marginTop: '80px'}}>
        <h2 className="iconics-title">Iconics</h2>
        <div
          className="iconics-grid"
          ref={scrollRef}
          onMouseEnter={stopAutoScroll}
          onMouseLeave={startAutoScroll}
        >
          {iconics.map((item) => (
            <div
              className="iconics-card"
              key={item._id}
              onClick={() => navigate(`/product/${item._id}`)}
            >
              <img src={`http://localhost:5000/uploads/${item.image}`} alt={item.productName} />
              <h3>{item.productName}</h3>
              <p className="price">₹{item.price}</p>
            </div>
          ))}
        </div>
      </section>
     
    </>
  );
};

export default Iconics;