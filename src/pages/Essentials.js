import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import { Navigation } from "swiper/modules";
import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const Essentials = () => {
  const [products, setProducts] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/products/essentials")
      .then((res) => setProducts(res.data))
      .catch((err) => console.error(err));
  }, []);

  return (
    <section className="essentials">
      <h2 className="essentials-title">THE ESSENTIALS</h2>

      <Swiper
        modules={[Navigation]}
        navigation
        spaceBetween={40}
        slidesPerView={3}
      >
        {products.map((product) => (
          <SwiperSlide key={product._id}>
            <div
              className="product"
              onClick={() => navigate(`/product/${product._id}`)}
              style={{ cursor: "pointer" }}
            >
              <img
                src={`http://localhost:5000/uploads/${product.image}`}
                alt={product.productName}
              />
              <h4>{product.productName}</h4>
              <p>{product.category}</p>

              <div className="price-box">
                <span className="price">₹ {product.price}</span>
                <button className="add-btn">ADD TO BAG</button>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
};

export default Essentials;
