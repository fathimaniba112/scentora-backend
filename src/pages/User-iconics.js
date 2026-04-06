import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../css/iconics.css";
import { FiHeart, FiShoppingBag, FiMenu, FiSearch, FiUser, FiStar, FiX, FiArrowRight, FiFilter } from "react-icons/fi";
import { AiFillHeart } from "react-icons/ai";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Footer from "../pages/footer";

const USERIconics = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  
  // Filter States
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [maxPrice, setMaxPrice] = useState(50000); // Adjust default max price as needed

  // Wishlist state
  const [wishlistedProducts, setWishlistedProducts] = useState(new Set());

  // Search states
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    axios.get("http://localhost:5000/api/products?showIn=iconics")
      .then((res) => {
        setProducts(res.data);
        setFilteredProducts(res.data);
      })
      .catch((err) => console.error(err));
  }, []);

  // Fetch wishlist
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      axios.get("http://localhost:5000/api/wishlist", {
        headers: { Authorization: `Bearer ${token}` }
      })
      .then((res) => {
        const wishlistIds = new Set(res.data.map(item => item.product._id));
        setWishlistedProducts(wishlistIds);
      })
      .catch((err) => console.error(err));
    }
  }, []);

  // Search debouncing
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSuggestions([]);
      return;
    }

    const delay = setTimeout(() => {
      fetchSuggestions();
    }, 400);

    return () => clearTimeout(delay);
  }, [searchQuery]);

  const fetchSuggestions = async () => {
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
  };

  const handleSuggestionClick = (item) => {
    setSearchOpen(false);
    setSearchQuery("");
    setSuggestions([]);

    if (item.type === "Product") {
      navigate(`/uproduct/${item.id}`);
    } else if (item.type === "Category") {
      navigate(`/category/${encodeURIComponent(item.value)}`);
    } else if (item.type === "Collection") {
      navigate(`/${item.value.toLowerCase()}`); // iconics / essentials
    }
  };

  // Filter Logic
  useEffect(() => {
    const result = products.filter((product) => {
      const categoryMatch = selectedCategory === "All" || product.category === selectedCategory;
      const priceMatch = product.price <= maxPrice;
      return categoryMatch && priceMatch;
    });
    setFilteredProducts(result);
  }, [selectedCategory, maxPrice, products]);

  // Extract unique categories for the dropdown
  const categories = ["All", ...new Set(products.map((p) => p.category))];

  // Handle wishlist toggle
  const handleWishlistToggle = async (productId) => {
    const token = localStorage.getItem('token');
    if (!token) {
      toast.error("Please login to add to wishlist");
      return;
    }

    const isWishlisted = wishlistedProducts.has(productId);
    try {
      if (isWishlisted) {
        // Remove from wishlist
        const wishlistItem = await axios.get("http://localhost:5000/api/wishlist", {
          headers: { Authorization: `Bearer ${token}` }
        });
        const itemToRemove = wishlistItem.data.find(item => item.product._id === productId);
        if (itemToRemove) {
          await axios.delete(`http://localhost:5000/api/wishlist/remove/${itemToRemove._id}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          setWishlistedProducts(prev => {
            const newSet = new Set(prev);
            newSet.delete(productId);
            return newSet;
          });
          toast.success("Removed from wishlist");
        }
      } else {
        // Add to wishlist
        await axios.post("http://localhost:5000/api/wishlist/add", { productId }, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setWishlistedProducts(prev => new Set([...prev, productId]));
        toast.success("Added to wishlist");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to update wishlist");
    }
  };

  // Handle quick add to cart
  const handleQuickAdd = async (productId) => {
    const token = localStorage.getItem('token');
    if (!token) {
      toast.error("Please login to add to cart");
      return;
    }

    try {
      await axios.post("http://localhost:5000/api/cart/add", { productId, quantity: 1 }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("Added to cart");
    } catch (err) {
      console.error(err);
      toast.error("Failed to add to cart");
    }
  };

  // Handle view product
  const handleViewProduct = (productId) => {
    navigate(`/product/${productId}`);
  };

  return (
    <React.Fragment>
      <header className="header">
        <div className="header-left" onClick={() => setMenuOpen(true)}>
          <FiMenu className="icon" />
          <span className="menu-text">MENU</span>
        </div>
        <div className="header-center">
          <h1 onClick={() => navigate("/userhome")} style={{ cursor: "pointer" }}>SCENTORA</h1>
        </div>
        <div className="header-right">
          <FiSearch className="icon" onClick={() => setSearchOpen(!searchOpen)} style={{ cursor: "pointer" }} />
          <FiUser className="icon" onClick={() => {
            const token = localStorage.getItem("token");
            if (token) {
              navigate("/profile");
            } else {
              navigate("/account");
            }
          }} style={{ cursor: "pointer" }} />
          <FiStar className="icon" onClick={() => navigate("/wishlist")} style={{ cursor: "pointer" }} />
          <FiShoppingBag className="icon" onClick={() => navigate("/cart")} style={{ cursor: "pointer" }} />
        </div>
      </header>

   {/* ====================================       search   START      ================================================ */}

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
            onClick={() => {
              handleSuggestionClick(item);
            }}
          >
            <strong>{item.label}</strong>
            <span>{item.type}</span>
          </li>
        ))}
      </ul>
    )}
  </div>
)}

   {/* ====================================       search   END      ================================================ */}

 {/* SIDE MENU */}
      <div className={`side-menu ${menuOpen ? "open" : ""}`}>
        <div className="side-menu-header">
          <FiX className="close-icon" onClick={() => setMenuOpen(false)} />
        </div>

      <ul className="menu-links">
  <li onClick={() => navigate("/userhome")}>Home</li>
<li onClick={() => navigate("/uiconics")}>Iconics</li>
  <li onClick={() => navigate("/uessentials")}>Essentials</li>
    <li onClick={() => navigate("/ufeatured")}>Featured</li>

   {/* CATEGORY DROPDOWN */}
  <li className="dropdown">
    <span onClick={() => setCategoryOpen(!categoryOpen)}>
      Categories
    </span>

    {categoryOpen && (
      <ul className="submenu">
<li onClick={() => navigate("/uparfum")}>
  Parfum / Extrait de Parfum
</li>
     <li onClick={() => navigate("/uedp")}>Eau de Parfum (EDP)</li>

<li onClick={() => navigate("/uedt")}>Eau de Toilette (EDT)</li>
<li onClick={() => navigate("/uedc")}>
  Eau de Cologne (EDC)
</li>
<li onClick={() =>
  navigate(`/ucategory/${encodeURIComponent("Eau Fraîche")}`)
}>
  Eau Fraîche
</li>

<li onClick={() =>
  navigate(`/ucategory/${encodeURIComponent("Body Mist / Body Spray")}`)
}>
  Body Mist / Body Spray
</li>

<li onClick={() =>
  navigate(`/ucategory/${encodeURIComponent("Hair Mist / Hair Perfume")}`)
}>
  Hair Mist / Hair Perfume
</li>

<li onClick={() =>
  navigate(`/ucategory/${encodeURIComponent("Perfumed Body Lotion / Body Cream")}`)
}>
  Perfumed Body Lotion / Body Cream
</li>

<li onClick={() =>
  navigate(`/ucategory/${encodeURIComponent("Perfume Oil / Roll-On Oil")}`)
}>
  Perfume Oil / Roll-On Oil
</li>

<li onClick={() =>
  navigate(`/ucategory/${encodeURIComponent("Solid Perfume")}`)
}>
  Solid Perfume
</li>

      </ul>
    )}
  </li>

   <li onClick={() => navigate("/profile")}>My Account</li>
</ul>

      </div>

      {/* Overlay */}
      {menuOpen && <div className="menu-overlay" onClick={() => setMenuOpen(false)} />}
     <main className="content-wrapper">
        <section className="hero-minimal">
          <p className="breadcrumb">Home / Collections</p>
          <h2 className="section-title">ICONICS</h2>
          <p className="section-subtitle">Experience our most prestigious signature scents.</p>
        </section>

        {/* --- FILTER BAR --- */}
        <section className="filter-section">
          <div className="filter-container">
            <div className="filter-group">
              <label><FiFilter /> Category:</label>
              <select 
                value={selectedCategory} 
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label>Max Price: ₹{maxPrice.toLocaleString()}</label>
              <input 
                type="range" 
                min="0" 
                max="50000" 
                step="500"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
              />
            </div>
            
            <div className="filter-count">
              Showing {filteredProducts.length} items
            </div>
          </div>
        </section>

        <div className="product-grid">
          {filteredProducts.map((product) => (
            <div key={product._id} className="product-card">
              <div className="image-container">
                <div className="wishlist-badge" onClick={() => handleWishlistToggle(product._id)}>
                  {wishlistedProducts.has(product._id) ? <AiFillHeart style={{ color: 'red' }} /> : <FiHeart />}
                </div>
                <img
                  src={`http://localhost:5000/uploads/${product.image}`}
                  alt={product.productName}
                  className="product-img"
                />
                <button className="quick-add" onClick={() => handleQuickAdd(product._id)}>
                  <FiShoppingBag style={{ marginRight: '8px' }} /> Quick Add
                </button>
              </div>

              <div className="product-info">
                <span className="product-cat">{product.category}</span>
                <h3 className="product-name">{product.productName}</h3>
                <div className="product-footer">
                  <p className="product-price">₹{product.price.toLocaleString()}</p>
                  <button className="view-btn" onClick={() => handleViewProduct(product._id)}>View <FiArrowRight /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
      <Footer />
      <ToastContainer />
    </React.Fragment>
  );
};

export default USERIconics;