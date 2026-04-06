import React, { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

import {
  FiHeart,
  FiShoppingBag,
  FiSearch,
  FiUser,
  FiStar,
  FiMenu,
  FiX
} from "react-icons/fi";

import Footer from "../pages/footer";
import "../css/home.css";

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [isInWishlist, setIsInWishlist] = useState(false);

  // Menu and Search states
  const [menuOpen, setMenuOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);

  // -------------------- FETCH PRODUCT --------------------
useEffect(() => {
  const fetchProduct = async () => {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/products/id/${id}`
      );
      setProduct(res.data);
    } catch (error) {
      console.error(error);
    }
  };
  fetchProduct();
}, [id]);

  // -------------------- FETCH WISHLIST STATUS --------------------
  useEffect(() => {
    const fetchWishlist = async () => {
      const token = localStorage.getItem("token");
      if (!token || !product) return;

      try {
        const res = await axios.get("http://localhost:5000/api/wishlist", {
          headers: { Authorization: `Bearer ${token}` }
        });
        const exists = res.data.some(item => item.product._id === product._id);
        setIsInWishlist(exists);
      } catch (err) {
        console.error(err);
      }
    };
    fetchWishlist();
  }, [product]);

  // -------------------- FADE-IN --------------------
  useEffect(() => {
    if (!product) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) entry.target.classList.add("visible");
      },
      { threshold: 0.3 }
    );
    const el = document.querySelector(".fade-in");
    if (el) observer.observe(el);
    return () => observer.disconnect();
  }, [product]);

  // -------------------- HANDLERS --------------------
  const handleAddToBag = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/account", { state: { redirectTo: "/cart" } });
      return;
    }

    try {
      await axios.post(
        "http://localhost:5000/api/cart/add",
        { productId: product._id, quantity: 1 },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      navigate("/cart");
    } catch (error) {
      console.error(error);
      alert("Failed to add product to bag");
    }
  };

  const handleAddToWishlist = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/account", { state: { redirectTo: `/product/${id}` } });
      return;
    }

    try {
      await axios.post(
        "http://localhost:5000/api/wishlist/add",
        { productId: product._id },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setIsInWishlist(true);
      alert("Added to wishlist 💖");
    } catch (err) {
      console.error(err);
      alert("Failed to add to wishlist ❌");
    }
  };

  // -------------------- SEARCH FUNCTIONS --------------------
  const fetchSuggestions = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axios.get(
        `http://localhost:5000/api/products/search-suggestions?q=${searchQuery}`
      );
      setSuggestions(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [searchQuery]);

  // -------------------- SEARCH SUGGESTIONS --------------------
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSuggestions([]);
      return;
    }

    const delay = setTimeout(() => {
      fetchSuggestions();
    }, 400); // debounce time

    return () => clearTimeout(delay);
  }, [searchQuery, fetchSuggestions]);

  const handleSuggestionClick = (item) => {
    setSearchOpen(false);
    setSearchQuery("");
    setSuggestions([]);

    if (item.type === "Product") {
      navigate(`/product/${item.id}`);
    }

    if (item.type === "Category") {
      navigate(`/category/${encodeURIComponent(item.value)}`);
    }

    if (item.type === "Collection") {
      navigate(`/${item.value.toLowerCase()}`);
    }
  };

  if (!product) return <p style={{ padding: 80 }}>Loading...</p>;

  return (
    <>
      {/* ================= INTERNAL CSS ================= */}
      <style>{`
        /* ===== PRODUCT DETAILS ===== */
        .product-details { display: flex; gap: 80px; padding: 100px; align-items: center; }
        .product-details img { width: 480px; height: 480px; object-fit: contain; background: #f7f7f7; padding: 30px; }
        .details-content h1 { font-size: 42px; letter-spacing: 3px; margin-bottom: 10px; }
        .category { font-size: 16px; text-transform: uppercase; color: #555; letter-spacing: 1.5px; margin-bottom: 20px; }
        .more-details { background: none; border: none; padding: 0; font-size: 15px; text-decoration: underline; cursor: pointer; margin-bottom: 14px; }
        .description { font-size: 17px; line-height: 1.8; color: #333; margin-bottom: 22px; max-width: 520px; }
        .price { font-size: 30px; font-weight: 700; margin: 24px 0; }
        .tag { display: inline-block; padding: 6px 18px; font-size: 12px; text-transform: uppercase; margin-bottom: 18px; background: #000; color: #fff; letter-spacing: 1px; }
        .size { font-size: 16px; margin-bottom: 30px; }
        .actions { display: flex; gap: 14px; }
        .add-btn { flex: 1; padding: 16px; background: black; color: white; border: none; cursor: pointer; font-size: 16px; display: flex; align-items: center; justify-content: center; gap: 10px; }
        .wishlist-btn { width: 56px; border: 1px solid #ccc; background: white; cursor: pointer; display: flex; align-items: center; justify-content: center; color: ${isInWishlist ? "red" : "black"}; }
        .full-width-image { position: relative; width: 100vw; height: 100vh; display: flex; align-items: center; justify-content: center; overflow: hidden; background:white; }
        .full-width-image::before { content: ""; position: absolute; inset: 0; background-size: cover; background-position: center; filter: blur(35px); transform: scale(1.2); opacity: 0.45; z-index: 1; }
        .full-width-image img { position: relative; z-index: 2; height: 90vh; width: auto; max-width: 90vw; object-fit: contain; }
        .fade-in { opacity: 0; transform: translateY(40px); transition: opacity 1s ease, transform 1s ease; }
        .fade-in.visible { opacity: 1; transform: translateY(0); }

        /* ===== LUXURY GOLD DIVIDER ===== */
        .luxury-divider { position: relative; width: 100%; margin: 50px 0 70px; text-align: center; opacity: 0; transform: translateY(20px); transition: opacity 1s ease, transform 1s ease; }
        .luxury-divider.visible { opacity: 1; transform: translateY(0); }
        .luxury-divider::before,
        .luxury-divider::after { content: ""; position: absolute; top: 50%; width: 35%; height: 1.5px; background: linear-gradient(120deg, #8b6b2f, #d4af37, #fff1b8, #d4af37, #8b6b2f); background-size: 300% 100%; animation: goldShimmer 4s linear infinite; }
        .luxury-divider::before { left: 5%; }
        .luxury-divider::after { right: 5%; }
        .divider-text { display: inline-block; padding: 0 18px; font-size: 13px; letter-spacing: 3px; font-weight: 600; color: #bfa24a; background: #fff; position: relative; z-index: 2; text-transform: uppercase; }
        @keyframes goldShimmer { 0% { background-position: 0% 50%; } 100% { background-position: 300% 50%; } }

        @media (max-width: 768px) {
          .product-details { flex-direction: column; padding: 50px 24px; gap: 40px; }
          .product-details img { width: 100%; height: auto; }
          .details-content h1 { font-size: 32px; }
          .full-width-image img { height: 75vh; }
          .luxury-divider::before,
          .luxury-divider::after { width: 28%; }
          .divider-text { font-size: 11px; letter-spacing: 2px; }
        }
      `}</style>

      {/* ========== HEADER ========== */}
      <header className="header">
        <div className="header-left" onClick={() => setMenuOpen(true)}><FiMenu className="icon" /><span className="menu-text">MENU</span></div>
        <div className="header-center"><h1>SCENTORA</h1></div>
        <div className="header-right">
          <FiSearch className="icon" onClick={() => setSearchOpen(!searchOpen)} style={{ cursor: "pointer" }} />
          <FiUser className="icon" onClick={() => navigate("/account")} style={{ cursor: "pointer" }} />
          <FiStar className="icon" onClick={() => navigate("/wishlist")} style={{ cursor: "pointer" }} />
          <FiShoppingBag className="icon" onClick={() => navigate("/cart")} style={{ cursor: "pointer" }} />
        </div>
      </header>

      {/* ========== SEARCH CONTAINER ========== */}
      {searchOpen && (
        <div className="search-container">
          <input
            type="text"
            placeholder="Search perfumes, categories, collections..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />

          {loading && <p className="loading">Searching...</p>}

          {suggestions.length > 0 && (
            <ul className="suggestions">
              {suggestions.map((item, index) => (
                <li
                  key={index}
                  onClick={() => handleSuggestionClick(item)}
                >
                  <strong>{item.label}</strong>
                  <span>{item.type}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* ========== SIDE MENU ========== */}
      <div className={`side-menu ${menuOpen ? "open" : ""}`}>
        <div className="side-menu-header">
          <FiX className="close-icon" onClick={() => setMenuOpen(false)} />
        </div>

        <ul className="menu-links">
          <li onClick={() => { setMenuOpen(false); navigate("/"); }}>Home</li>
          <li onClick={() => { setMenuOpen(false); navigate("/iconics"); }}>Iconics</li>
          <li onClick={() => { setMenuOpen(false); navigate("/Essentials"); }}>Essentials</li>
          <li onClick={() => { setMenuOpen(false); navigate("/Featured"); }}>Featured</li>

          {/* CATEGORY DROPDOWN */}
          <li className="dropdown">
            <span onClick={() => setCategoryOpen(!categoryOpen)}>
              Categories
            </span>

            {categoryOpen && (
              <ul className="submenu">
                <li onClick={() => { setMenuOpen(false); navigate("/parfum"); }}>
                  Parfum / Extrait de Parfum
                </li>
                <li onClick={() => { setMenuOpen(false); navigate("/edp"); }}>Eau de Parfum (EDP)</li>
                <li onClick={() => { setMenuOpen(false); navigate("/edt"); }}>Eau de Toilette (EDT)</li>
                <li onClick={() => { setMenuOpen(false); navigate("/edc"); }}>
                  Eau de Cologne (EDC)
                </li>
                <li onClick={() => { setMenuOpen(false); navigate(`/category/${encodeURIComponent("Eau Fraîche")}`); }}>
                  Eau Fraîche
                </li>
                <li onClick={() => { setMenuOpen(false); navigate(`/category/${encodeURIComponent("Body Mist / Body Spray")}`); }}>
                  Body Mist / Body Spray
                </li>
                <li onClick={() => { setMenuOpen(false); navigate(`/category/${encodeURIComponent("Hair Mist / Hair Perfume")}`); }}>
                  Hair Mist / Hair Perfume
                </li>
                <li onClick={() => { setMenuOpen(false); navigate(`/category/${encodeURIComponent("Perfumed Body Lotion / Body Cream")}`); }}>
                  Perfumed Body Lotion / Body Cream
                </li>
                <li onClick={() => { setMenuOpen(false); navigate(`/category/${encodeURIComponent("Perfume Oil / Roll-On Oil")}`); }}>
                  Perfume Oil / Roll-On Oil
                </li>
                <li onClick={() => { setMenuOpen(false); navigate(`/category/${encodeURIComponent("Solid Perfume")}`); }}>
                  Solid Perfume
                </li>
              </ul>
            )}
          </li>

          <li onClick={() => { setMenuOpen(false); navigate("/account"); }}>My Account</li>
        </ul>
      </div>

      {/* Overlay */}
      {menuOpen && <div className="menu-overlay" onClick={() => setMenuOpen(false)} />}

      {/* ========== GOLD DIVIDER ========== */}
      <div className="luxury-divider visible"><span className="divider-text">SCENT PROFILE</span></div>

      {/* ========== PRODUCT DETAILS ========== */}
      <div className="product-details">
        <img src={`http://localhost:5000/uploads/${product.image}`} alt={product.productName} />
        <div className="details-content">
          <h1>{product.productName}</h1>
          <p className="category">{product.category}</p>

          <button className="more-details" onClick={() => setShowDetails(!showDetails)}>More details</button>
          {showDetails && <p className="description">{product.description}</p>}

          <p className="price">₹ {product.price}</p>
          <span className="tag">{product.tag}</span>
          <p className="size"><strong>Size:</strong> {product.size || "100 ml"}</p>

          <div className="actions">
            <button className="add-btn" onClick={handleAddToBag}><FiShoppingBag /> Add to Bag</button>
            <button className="wishlist-btn" onClick={handleAddToWishlist}><FiHeart /></button>
          </div>
        </div>
      </div>

      {/* ========== FULL SCREEN IMAGE ========== */}
      <section className="full-width-image fade-in">
        <img src={`http://localhost:5000/uploads/${product.image}`} alt={product.productName} />
      </section>

      <Footer />
    </>
  );
};

export default ProductDetails;
