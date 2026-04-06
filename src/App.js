import Header from "./pages/home";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import AccountPage from "./pages/account";
import OtpVerify from "./pages/OtpVerif";
import AdminHome from "./pages/adminHome";
import ProductDetails from "./pages/ProductDetails";
import Cart from "./pages/Cart";
import UserHome from "./pages/UserHome";
import Wishlist from "./pages/Wishlist";
import Iconics from "./pages/iconinsPage";
import Essentials from "./pages/Essentialpage";
import Featured from "./pages/FeaturedPage";
import Parfum from "./pages/parfum1";
import EauDeParfum from "./pages/EauDeParfum";
import EauDeToilette from "./pages/EDT";
import EauDeCologne from "./pages/EDC";
import CategoryProducts from "./pages/CategoryProducts";
import UserProfile from "./pages/UserProfile";
import OrderDetails from "./pages/OrderDetails";
import HeaderMain from "./pages/header";
 import UserHeaderMain from "./pages/user-header";

import USERIconics from "./pages/User-iconics";
import USEREssentials from "./pages/User-Essen";
import USERFeatured from "./pages/User-fea";
import USERCategoryProducts from "./pages/User-cat";
import USEREauDeParfum from "./pages/User-EDP";
import USEREauDeCologne from "./pages/User-EDC";
import USEREauDeToilette from "./pages/User-EDT";
import USERParfum from "./pages/User-Parfum";
import UserProductDetails from "./pages/User-ProductDetail";
import DeliveryLogin from "./pages/DeliveryLogin";
import DeliveryDashboard from "./pages/DeliveryDashboard";
import DeliveryOrders from "./pages/DeliveryOrders";


 function App() {
  return (
    <>
      <Router>
      <Routes>
        <Route path="/" element={<Header />} />
        <Route path="/head" element={<HeaderMain />} />
        <Route path="/user-header" element={<UserHeaderMain />} />

        <Route path="/account" element={<AccountPage />} />
        <Route path="/verify-otp" element={<OtpVerify />} />
 
        <Route path="/admin-home" element={<AdminHome />} />
                <Route path="/product/:id" element={<ProductDetails />} />
<Route path="/cart" element={<Cart />} />
<Route path="/userhome" element={<UserHome />} />
<Route path="/wishlist" element={<Wishlist />} />
<Route path="/iconics" element={<Iconics />} />
<Route path="/essentials" element={<Essentials />} />
<Route path="/featured" element={<Featured />} />
<Route path="/parfum" element={<Parfum />} />
<Route path="/edt" element={<EauDeToilette />} />
<Route path="/edp" element={<EauDeParfum />} />
<Route path="/edc" element={<EauDeCologne />} />
<Route path="/category/:category" element={<CategoryProducts />} />
<Route path="/profile" element={<UserProfile />} />
<Route path="/order/:id" element={<OrderDetails />} />

<Route path="/uiconics" element={<USERIconics />} />
<Route path="/uessentials" element={<USEREssentials />} />
<Route path="/ufeatured" element={<USERFeatured />} />
<Route path="/ucategory/:category" element={<USERCategoryProducts />} />
<Route path="/uedp" element={<USEREauDeParfum />} />
<Route path="/uedc" element={<USEREauDeCologne />} />
<Route path="/uedt" element={<USEREauDeToilette />} />
<Route path="/uparfum" element={<USERParfum />} />
<Route path="/uparfum" element={<USERParfum />} />
<Route path="/uproduct/:id" element={<UserProductDetails />} />

{/* Delivery Routes */}
<Route path="/delivery/login" element={<DeliveryLogin />} />
<Route path="/delivery/dashboard" element={<DeliveryDashboard />} />
<Route path="/delivery/orders" element={<DeliveryOrders />} />
      </Routes>
    </Router>
    </>
  );
}

export default App;