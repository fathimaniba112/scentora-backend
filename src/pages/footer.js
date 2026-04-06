import React from "react";
import "../css/footer.css";

const Footer = () => {
  return (
    <footer className="chanel-footer">
      <div className="container">

        {/* Logo */}
        <div className="footer-logo text-center mb-5">
          <h1>SCENTORA</h1>
        </div>

        {/* Footer Links */}
        <div className="row text-start footer-links">

          <div className="col-12 col-md-6 col-lg-3 mb-4">
            <h6>EXPLORE SCENTORA.COM</h6>
            <ul>
           
              <li>Fragrance</li>
              
            </ul>
          </div>

          <div className="col-12 col-md-6 col-lg-3 mb-4">
            <h6>ONLINE SERVICES</h6>
            <ul>
              <li>Payment Methods</li>
              <li>Shipping Options</li>
              <li>My Account</li>
              <li>Returns</li>
              <li>Care & Services</li>
              <li>FAQ</li>
            </ul>
          </div>

          <div className="col-12 col-md-6 col-lg-3 mb-4">
            <h6>BOUTIQUE SERVICES</h6>
            <ul>
              <li>Find a Boutique</li>
              <li>Book an appointment</li>
            </ul>
          </div>

          <div className="col-12 col-md-6 col-lg-3 mb-4">
            <h6>THE HOUSE OF SCENTORA</h6>
            <ul>
              <li>Careers</li>
              <li>Legal Statement</li>
              <li>Privacy Policy</li>
              <li>Report to Society</li>
              <li>Fighting Counterfeits</li>
              <li>Sustainability-Linked Bond Update</li>
             </ul>
          </div>

        </div>

        {/* Accessibility */}
         

      </div>
    </footer>
  );
};

export default Footer;
