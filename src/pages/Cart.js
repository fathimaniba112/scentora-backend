import React, { useEffect, useState } from "react";
import axios from "axios";
import { FiTrash2, FiMinus, FiPlus, FiShoppingBag, FiArrowLeft } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import "../css/cart.css";
import Footer from "../pages/footer";
import Checkout from "../pages/Checkout";
import UserHeaderMain from "../pages/user-header";

const Cart = () => {
  const [cart, setCart] = useState(null);
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    axios
      .get("http://localhost:5000/api/cart", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setCart(res.data))
      .catch(console.error);
  }, [navigate, token]);

  const removeItem = async (id) => {
    await axios.delete(`http://localhost:5000/api/cart/remove/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    setCart((prev) => ({
      ...prev,
      items: prev.items.filter((i) => i.product._id !== id),
    }));
  };

  const updateQuantity = async (id, newQuantity) => {
    if (newQuantity < 1) return;
    setCart((prev) => ({
      ...prev,
      items: prev.items.map((i) =>
        i.product._id === id ? { ...i, quantity: newQuantity } : i
      ),
    }));

    try {
      await axios.put(
        `http://localhost:5000/api/cart/update/${id}`,
        { quantity: newQuantity },
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch (err) {
      console.error("Failed to update quantity:", err);
    }
  };

  const subtotal = cart?.items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  ) || 0;

  // --- EMPTY STATE VIEW ---
  if (!cart || cart.items.length === 0) {
    return (
      <div className="page-container">
        <UserHeaderMain />
        <main className="content-wrap">
          <div className="cart-empty-container">
            <div className="cart-empty-content">
              <div className="empty-icon-circle">
                <FiShoppingBag className="empty-icon" />
              </div>
              <h2>Your bag is feeling lonely.</h2>
              <p>Treat it to some new arrivals and make it happy!</p>
              <button className="continue-shopping-btn" onClick={() => navigate("/userhome")}>
                Shop New Arrivals
              </button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // --- FULL CART VIEW ---
  return (
    <div className="page-container">
      <UserHeaderMain />
      
      <main className="content-wrap">
        <div className="cart-page-wrapper">
          <div className="cart-header">
            <div className="header-text">
              <h1>Shopping Bag</h1>
              <span className="item-count">{cart.items.length} Items</span>
            </div>
            <button className="back-link" onClick={() => navigate("/userhome")}>
              <FiArrowLeft /> Continue Shopping
            </button>
          </div>
          
          <div className="cart-layout-container">
            {/* Cart Items List */}
            <div className="cart-items-section">
              {cart.items.map((item) => (
                <div className="product-row" key={item.product._id}>
                  <div className="product-image-box">
                    <img
                      src={`http://localhost:5000/uploads/${item.product.image}`}
                      alt={item.product.productName}
                    />
                  </div>

                  <div className="product-details">
                    <div className="product-info-top">
                      <div>
                        <h3 className="product-title">{item.product.productName}</h3>
                        <p className="product-category">{item.product.category || "Standard Edition"}</p>
                      </div>
                      <p className="product-unit-price">₹{item.product.price.toLocaleString()}</p>
                    </div>
                    
                    <div className="product-actions-bottom">
                      <div className="stepper-control">
                        <button 
                          disabled={item.quantity <= 1}
                          onClick={() => updateQuantity(item.product._id, item.quantity - 1)}
                        >
                          <FiMinus />
                        </button>
                        <span className="qty-value">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.product._id, item.quantity + 1)}>
                          <FiPlus />
                        </button>
                      </div>
                      
                      <button className="remove-item-link" onClick={() => removeItem(item.product._id)}>
                        <FiTrash2 /> <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary Sidebar */}
            <aside className="summary-sidebar">
              <div className="summary-card">
                <h2>Order Summary</h2>
                <div className="summary-row">
                  <span className="label">Bag Subtotal</span>
                  <span className="val">₹{subtotal.toLocaleString()}</span>
                </div>
                <div className="summary-row">
                  <span className="label">Shipping Charges</span>
                  <span className="val free-text">FREE</span>
                </div>
                <div className="summary-divider" />
                <div className="summary-row total-row">
                  <span className="label">Total Amount</span>
                  <span className="val">₹{subtotal.toLocaleString()}</span>
                </div>
                
                <div className="checkout-cta-wrapper">
                    <Checkout totalAmount={subtotal} />
                </div>
                
                <p className="secure-checkout-tag">
                  🛡️ Secure Checkout • Verified Merchant
                </p>
              </div>
            </aside>
          </div>
        </div>
      </main>

      {/* Vertical Rhythm: Space between items and footer */}
      <div className="footer-spacer" /> 
      
      <Footer />
    </div>
  );
};

export default Cart;