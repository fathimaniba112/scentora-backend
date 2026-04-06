import "../css/home.css";
import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function Tada() {
  const [featured, setFeatured] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/products/featured")
      .then((res) => setFeatured(res.data))
      .catch((err) => console.error(err));
  }, []);

  return (
    <>
      {featured.slice(0, 4).map((product, index) => {
        const isSecond = index % 2 !== 0;

        return (
          <section
            key={product._id}
            className={`tada ${isSecond ? "second" : ""}`}
            onClick={() => navigate(`/product/${product._id}`)}
            style={{ cursor: "pointer" }}
          >
            {isSecond ? (
              <>
                {/* IMAGE LEFT */}
                <div className="tada-left">
                  <img
                    src={`http://localhost:5000/uploads/${product.image}`}
                    alt={product.productName}
                    className="tada-image"
                  />
                </div>

                {/* TEXT RIGHT */}
                <div className="tada-right">
                  <p className="tada-eyebrow">NEW</p>
                  <h1 className="tada-title">
                    {product.productName.split(" ").slice(0, 3).join(" ")}
                  </h1>
                  <button className="tada-button">SHOP NOW</button>
                </div>
              </>
            ) : (
              <>
                {/* TEXT LEFT */}
                <div className="tada-left">
                  <p className="tada-eyebrow">FEATURED</p>
                  <h1 className="tada-title">
                    {product.productName.split(" ").slice(0, 3).join(" ")}
                  </h1>
                  <button className="tada-button">SHOP NOW</button>
                </div>

                {/* IMAGE RIGHT */}
                <div className="tada-right">
                  <img
                    src={`http://localhost:5000/uploads/${product.image}`}
                    alt={product.productName}
                    className="tada-image"
                  />
                </div>
              </>
            )}
          </section>
        );
      })}
    </>
  );
}
