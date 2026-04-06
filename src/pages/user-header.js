import React, { useState } from "react";
import {
  FiMenu,
  FiSearch,
  FiUser,
  FiStar,
  FiShoppingBag,
  FiX
} from "react-icons/fi";

import "../css/home.css";
 
import { useNavigate } from "react-router-dom";
 import axios from "axios";
import { useEffect } from "react";



const UserHeaderMain = () => {
  const navigate = useNavigate();
  
{/* ====================================       menu         ================================================ */}
 
   const [menuOpen, setMenuOpen] = useState(false);
   const [categoryOpen, setCategoryOpen] = useState(false);

   {/* ====================================       search         ================================================ */}

 const [searchOpen, setSearchOpen] = useState(false);
const [searchQuery, setSearchQuery] = useState("");
const [suggestions, setSuggestions] = useState([]);
const [loading, setLoading] = useState(false);

useEffect(() => {
  if (!searchQuery.trim()) {
    setSuggestions([]);
    return;
  }

  const delay = setTimeout(() => {
    fetchSuggestions();
  }, 400); // 👈 debounce time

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
  }

  if (item.type === "Category") {
    navigate(`/ucategory/${encodeURIComponent(item.value)}`);
  }

  if (item.type === "Collection") {
    navigate(`/${item.value.toLowerCase()}`); 
    // iconics / essentials
  }
};

  return (
    <>
      <header className="header">
        {/* Left */}
       <div className="header-left" onClick={() => setMenuOpen(true)}>
          <FiMenu className="icon" />
          <span className="menu-text">MENU</span>
        </div>

        {/* Center */}
        <div className="header-center">
          <h1>SCENTORA</h1>
        </div>

        {/* Right */}
        <div className="header-right">
        <FiSearch
  className="icon"
  style={{ cursor: "pointer" }}
  onClick={() => setSearchOpen(!searchOpen)}
/>

         {/* USER ICON → ACCOUNT PAGE */}
          <FiUser
            className="icon"
            onClick={() => navigate("/profile")}
            style={{ cursor: "pointer" }}
          />
          <FiStar className="icon" onClick={() => navigate("/wishlist")}
            style={{ cursor: "pointer" }}
          />
          <FiShoppingBag className="icon" onClick={() => navigate("/cart")}
            style={{ cursor: "pointer" }}
          />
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

   {/* ====================================       Menu    START      ================================================ */}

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
  

  {/* ====================================       Menu   END      ================================================ */}

       
 

 
    </>
    
  );
};

export default UserHeaderMain;
