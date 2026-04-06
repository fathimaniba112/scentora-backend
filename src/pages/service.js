import React from "react";
import "../css/home.css";

const services = [
  {
    title: "EXCLUSIVE SAMPLES",
    img: "/images/sample2.jpg",
  },
  {
    title: "COMPLIMENTARY DELIVERY",
    img: "/images/delivery2.jpg",
  },
  {
    title: "PERSONALIZED MESSAGES",
    img: "/images/message.jpg",
  },
  {
    title: "CLIENT CARE",
    img: "/images/client.jpg",
  },
];

const ExclusiveServices = () => {
  return (
    <section className="exclusive-services py-5">
      <div className="container text-center">
        <h2 className="section-title mb-5">
          THE HOUSE'S EXCLUSIVE <br /> SERVICES
        </h2>

        <div className="row g-4">
          {services.map((item, index) => (
            <div className="col-12 col-sm-6 col-lg-3" key={index}>
              <div className="service-card">
                <img
                  src={item.img}
                  alt={item.title}
                  className="service-image"
                />
                <p className="service-title mt-4">{item.title}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ExclusiveServices;
