import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../css/iconics.css";
import { 
  FiHeart, FiShoppingBag, FiMenu, FiSearch, FiUser, 
  FiStar, FiX, FiArrowRight, FiFilter 
} from "react-icons/fi";
import { AiFillHeart } from "react-icons/ai";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Footer from "../pages/footer";

const USERFeatured = () => {
  const navigate = useNavigate();

  // --- PAGE & PRODUCT STATE ---
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  
  // --- SEARCH STATE ---
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [loadingSearch, setLoadingSearch] = useState(false);

  // --- FILTER & WISHLIST STATE ---
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [maxPrice, setMaxPrice] = useState(50000);
  const [wishlistedProducts, setWishlistedProducts] = useState(new Set());

  // 1. Fetch Featured Products
  useEffect(() => {
    axios
      .get("http://localhost:5000/api/products/featured")
      .then((res) => {
        setProducts(res.data);
        setFilteredProducts(res.data);
      })
      .catch((err) => console.error(err));
  }, []);

  // 2. Fetch Wishlist for existing user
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

  // 3. Filter Logic (Price & Category)
  useEffect(() => {
    const result = products.filter((product) => {
      const categoryMatch = selectedCategory === "All" || product.category === selectedCategory;
      const priceMatch = product.price <= maxPrice;
      return categoryMatch && priceMatch;
    });
    setFilteredProducts(result);
  }, [selectedCategory, maxPrice, products]);

  // 4. Debounced Search Suggestions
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
      setLoadingSearch(true);
      const res = await axios.get(`http://localhost:5000/api/products/search-suggestions?q=${searchQuery}`);
      setSuggestions(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingSearch(false);
    }
  };

  // --- HANDLERS ---
  const handleWishlistToggle = async (productId) => {
    const token = localStorage.getItem('token');
    if (!token) {
      toast.error("Please login to add to wishlist");
      return;
    }
    const isWishlisted = wishlistedProducts.has(productId);
    try {
      if (isWishlisted) {
        const res = await axios.get("http://localhost:5000/api/wishlist", {
          headers: { Authorization: `Bearer ${token}` }
        });
        const itemToRemove = res.data.find(item => item.product._id === productId);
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
        await axios.post("http://localhost:5000/api/wishlist/add", { productId }, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setWishlistedProducts(prev => new Set([...prev, productId]));
        toast.success("Added to wishlist");
      }
    } catch (err) {
      toast.error("Wishlist update failed");
    }
  };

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
      toast.error("Failed to add to cart");
    }
  };

  const categories = ["All", ...new Set(products.map((p) => p.category))];

  return (
    <React.Fragment>
      {/* HEADER */}
      <header className="header">
        <div className="header-left" onClick={() => setMenuOpen(true)}>
          <FiMenu className="icon" />
          <span className="menu-text">MENU</span>
        </div>
        <div className="header-center">
          <h1 onClick={() => navigate("/userhome")} style={{ cursor: "pointer" }}>SCENTORA</h1>
        </div>
        <div className="header-right">
          <FiSearch className="icon" onClick={() => setSearchOpen(!searchOpen)} />
          <FiUser className="icon" onClick={() => navigate("/profile")} />
          <FiStar className="icon" onClick={() => navigate("/wishlist")} />
          <FiShoppingBag className="icon" onClick={() => navigate("/cart")} />
        </div>
      </header>

      {/* SEARCH OVERLAY */}
      {searchOpen && (
        <div className="search-full-overlay active">
          <div className="search-container">
            <div className="search-input-wrapper">
              <FiSearch className="search-icon-inner" />
              <input
                type="text"
                placeholder="Search featured scents..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
              />
              <FiX className="close-search" onClick={() => setSearchOpen(false)} />
            </div>
            {loadingSearch && <p className="loading">Searching...</p>}
            <div className="search-results">
              {suggestions.map((item, index) => (
                <div key={index} className="suggestion-item" onClick={() => {
                  setSearchOpen(false);
                  navigate(item.type === "Product" ? `/product/${item.id}` : `/category/${item.value}`);
                }}>
                  <strong>{item.label}</strong> — <span>{item.type}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SIDE MENU (Keep your original list) */}
      <div className={`side-menu ${menuOpen ? "open" : ""}`}>
        <div className="side-menu-header">
          <FiX className="close-icon" onClick={() => setMenuOpen(false)} />
        </div>
        <ul className="menu-links">
          <li onClick={() => navigate("/userhome")}>Home</li>
<li onClick={() => navigate("/uiconics")}>Iconics</li>
  <li onClick={() => navigate("/uessentials")}>Essentials</li>
    <li onClick={() => navigate("/ufeatured")}>Featured</li>
 <li className="dropdown">
             <span onClick={() => setCategoryOpen(!categoryOpen)}>Categories</span>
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
          <h2 className="section-title">FEATURED</h2>
          <p className="section-subtitle">Discover our handpicked selection of exceptional fragrances.</p>
        </section>

        {/* --- FILTER BAR --- */}
        <section className="filter-section">
          <div className="filter-container">
            <div className="filter-group">
              <label><FiFilter /> Category:</label>
              <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
                {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>

            <div className="filter-group">
              <label>Max Price: ₹{maxPrice.toLocaleString()}</label>
              <input type="range" min="0" max="50000" step="500" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} />
            </div>

            <div className="filter-count">
              Showing {filteredProducts.length} featured items
            </div>
          </div>
        </section>

        {/* --- PRODUCT GRID --- */}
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
                <h3 className="product-name" onClick={() => navigate(`/product/${product._id}`)} style={{cursor: 'pointer'}}>
                  {product.productName}
                </h3>
                <div className="product-footer">
                  <p className="product-price">₹{product.price.toLocaleString()}</p>
                  <button className="view-btn" onClick={() => navigate(`/product/${product._id}`)}>
                    View <FiArrowRight />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      <Footer />
      <ToastContainer position="bottom-right" autoClose={3000} />
      {menuOpen && <div className="menu-overlay" onClick={() => setMenuOpen(false)} />}
    </React.Fragment>
  );
};

export default USERFeatured;