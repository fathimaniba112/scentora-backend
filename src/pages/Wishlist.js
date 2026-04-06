import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  FiHeart,
  FiShoppingCart,
  FiTrash2,
  FiTrendingUp,
  FiShoppingBag,
  FiInfo,
  FiArrowRight
} from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import "../css/wishlist.css";
import Footer from "../pages/footer";
import UserHeaderMain from "../pages/user-header";

const Wishlist = () => {
  const [wishlist, setWishlist] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [wishlistRes, productRes] = await Promise.all([
        axios.get("http://localhost:5000/api/wishlist", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get("http://localhost:5000/api/products"),
      ]);

      setWishlist(wishlistRes.data);
      generateRecommendations(wishlistRes.data, productRes.data);
    } catch (err) {
      console.error("Fetch Error:", err);
    } finally {
      setLoading(false);
    }
  };

  const generateRecommendations = (wishlist, products) => {
    const wishlistIds = wishlist.map((w) => w.product._id);
    const categories = wishlist.map((w) => w.product.category);

    const scored = products
      .filter((p) => !wishlistIds.includes(p._id))
      .map((p) => ({
        ...p,
        score: (categories.includes(p.category) ? 5 : 0) + (p.wishlistCount || 1),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 8);

    setRecommendations(scored);
  };

  const removeItem = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/wishlist/remove/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setWishlist((prev) => prev.filter((i) => i._id !== id));
    } catch (err) {
      console.error("Remove Error:", err);
    }
  };

  const moveToCart = async (productId, wishlistId) => {
    try {
      await axios.post(
        "http://localhost:5000/api/cart/add",
        { productId, quantity: 1 },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      removeItem(wishlistId);
    } catch (err) {
      console.error("Move Error:", err);
    }
  };

  const moveAllToCart = async () => {
    try {
      for (let item of wishlist) {
        await axios.post(
          "http://localhost:5000/api/cart/add",
          { productId: item.product._id, quantity: 1 },
          { headers: { Authorization: `Bearer ${token}` } }
        );
      }
      setWishlist([]);
      fetchData(); 
    } catch (err) {
      console.error(err);
    }
  };

  const totalValue = wishlist.reduce((sum, i) => sum + i.product.price, 0);
  const avgPrice = wishlist.length ? Math.round(totalValue / wishlist.length) : 0;

  if (loading) return <SkeletonWishlist />;

  // ==========================================
  // NEW PREMIUM EMPTY STATE UI
  // ==========================================
  if (!wishlist.length) {
    return (
      <>
        <UserHeaderMain />
        <div className="wishlist-empty-container">
          <div className="empty-hero">
            <div className="floating-icons">
              <FiHeart className="float-heart f1" />
              <FiHeart className="float-heart f2" />
              <FiHeart className="float-heart f3" />
            </div>
            <div className="main-empty-card">
              <div className="icon-wrapper">
                <FiHeart size={40} strokeWidth={1.5} />
              </div>
              <h1>Your sanctuary is empty</h1>
              <p>Looks like you haven't discovered your next signature scent yet. Start exploring our collections to save your favorites.</p>
              
              <button className="primary-shop-btn" onClick={() => navigate("/userhome")}>
                Explore Collections <FiArrowRight />
              </button>
            </div>
          </div>

          <div className="quick-categories">
            <h3>Start with the basics</h3>
            <div className="cat-grid">
              <div className="cat-item" onClick={() => navigate("/parfum")}>Parfums</div>
              <div className="cat-item" onClick={() => navigate("/edp")}>Eau de Parfum</div>
              <div className="cat-item" onClick={() => navigate("/edt")}>Eau de Toilette</div>
            </div>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  // ==========================================
  // UNCHANGED UI (When items exist)
  // ==========================================
  return (
    <>
      <UserHeaderMain />
      <div className="wishlist-page">
        <header className="wishlist-header">
          <div className="title-group">
            <h1 className="wishlist-title">My Wishlist</h1>
            <span className="count-badge">{wishlist.length} Items</span>
          </div>
          <button className="move-all-btn" onClick={moveAllToCart}>
            <FiShoppingBag /> Move All to Cart
          </button>
        </header>

        <div className="wishlist-analytics">
          <div className="stat-pill">
            <FiHeart className="icon" /> <span>{wishlist.length} Saved Items</span>
          </div>
          <div className="stat-pill">
            <span className="label">Value:</span> <span>₹ {totalValue.toLocaleString()}</span>
          </div>
          <div className="stat-pill">
            <FiInfo className="icon" /> <span>Avg: ₹ {avgPrice.toLocaleString()}</span>
          </div>
        </div>

        <section className="wishlist-grid">
          {wishlist.map((item) => (
            <article className="wishlist-card" key={item._id}>
              <div className="img-wrapper">
                <button className="remove-float" onClick={() => removeItem(item._id)} title="Remove">
                  <FiTrash2 />
                </button>
                <img
                  src={`http://localhost:5000/uploads/${item.product.image}`}
                  alt={item.product.productName}
                  loading="lazy"
                />
              </div>
              
              <div className="card-body">
                <h3 className="product-name">{item.product.productName}</h3>
                <p className="product-category">{item.product.category}</p>
                <p className="product-price">₹ {item.product.price.toLocaleString()}</p>
                
                <div className="card-actions">
                  <button
                    className="add-to-cart-btn"
                    onClick={() => moveToCart(item.product._id, item._id)}
                  >
                    <FiShoppingCart /> Add to Cart
                  </button>
                </div>
              </div>
            </article>
          ))}
        </section>

        <section className="recommend-section">
          <div className="section-header">
            <h2><FiTrendingUp /> Handpicked For You</h2>
            <p>Based on your recent interests</p>
          </div>

          <div className="recommend-scroll">
            <div className="recommend-track auto-scroll">
              {recommendations.map((p) => (
                <div className="recommend-card" key={p._id}>
                  <div className="rec-img">
                    <img src={`http://localhost:5000/uploads/${p.image}`} alt={p.productName} />
                  </div>
                  <div className="rec-info">
                    <h4>{p.productName}</h4>
                    <p className="rec-price">₹ {p.price.toLocaleString()}</p>
                    <button className="rec-add-btn">
                      Add to Cart
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
      <Footer />
    </>
  );
};

const SkeletonWishlist = () => (
  <div className="wishlist-page skeleton-active">
    <div className="skeleton-title" />
    <div className="wishlist-grid">
      {[...Array(4)].map((_, i) => (
        <div className="wishlist-card skeleton" key={i}>
          <div className="skeleton-img" />
          <div className="skeleton-text" />
          <div className="skeleton-text short" />
        </div>
      ))}
    </div>
  </div>
);

export default Wishlist;