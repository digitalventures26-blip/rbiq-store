import { Routes, Route } from 'react-router-dom';
import CustomerLayout from '../layouts/CustomerLayout';
import AdminLayout from '../layouts/AdminLayout';
import ProtectedRoute from './ProtectedRoute';
import AdminRoute from './AdminRoute';
import Home from '../pages/customer/Home';
import Catalogue from '../pages/customer/Catalogue';
import ProductDetails from '../pages/customer/ProductDetails';
import Cart from '../pages/customer/Cart';
import Checkout from '../pages/customer/Checkout';
import Profile from '../pages/customer/Profile';
import Addresses from '../pages/customer/Addresses';
import MyOrders from '../pages/customer/MyOrders';
import OrderDetails from '../pages/customer/OrderDetails';
import Blog from '../pages/customer/Blog';
import BlogPost from '../pages/customer/BlogPost';
import InfoPage from '../pages/static/InfoPage';
import Contact from '../pages/static/Contact';
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import ForgotPassword from '../pages/auth/ForgotPassword';
import Dashboard from '../pages/admin/Dashboard';
import Categories from '../pages/admin/Categories';
import Products from '../pages/admin/Products';
import ProductForm from '../pages/admin/ProductForm';
import Settings from '../pages/admin/Settings';
import Orders from '../pages/admin/Orders';
import OrderManage from '../pages/admin/OrderManage';
import Customers from '../pages/admin/Customers';
import CustomerDetails from '../pages/admin/CustomerDetails';
import PagesAdmin from '../pages/admin/PagesAdmin';
import Posts from '../pages/admin/Posts';
import PostForm from '../pages/admin/PostForm';
import Messages from '../pages/admin/Messages';
import NotFound from '../pages/static/NotFound';

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<CustomerLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/our-products" element={<Catalogue />} />
        <Route path="/product-category/:slug" element={<Catalogue />} />
        <Route path="/product/:slug" element={<ProductDetails />} />
        <Route path="/cart" element={<Cart />} />

        <Route path="/about-us" element={<InfoPage slug="about-us" />} />
        <Route path="/faq" element={<InfoPage slug="faq" />} />
        <Route path="/contact-us" element={<Contact />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:slug" element={<BlogPost />} />
        <Route path="/terms-and-conditions" element={<InfoPage slug="terms-and-conditions" />} />
        <Route path="/privacy-policy" element={<InfoPage slug="privacy-policy" />} />
        <Route path="/refund-policy" element={<InfoPage slug="refund-policy" />} />
        <Route path="/shipping-policy" element={<InfoPage slug="shipping-policy" />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/account/profile" element={<Profile />} />
          <Route path="/account/addresses" element={<Addresses />} />
          <Route path="/account/orders" element={<MyOrders />} />
          <Route path="/account/orders/:id" element={<OrderDetails />} />
          <Route path="/checkout" element={<Checkout />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>

      {/* Separate admin portal with its own layout */}
      <Route element={<AdminRoute />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<Dashboard />} />
          <Route path="/admin/orders" element={<Orders mode="orders" />} />
          <Route path="/admin/orders/:id" element={<OrderManage />} />
          <Route path="/admin/deliveries" element={<Orders mode="deliveries" />} />
          <Route path="/admin/customers" element={<Customers />} />
          <Route path="/admin/customers/:id" element={<CustomerDetails />} />
          <Route path="/admin/products" element={<Products />} />
          <Route path="/admin/products/new" element={<ProductForm />} />
          <Route path="/admin/products/:id" element={<ProductForm />} />
          <Route path="/admin/categories" element={<Categories />} />
          <Route path="/admin/pages" element={<PagesAdmin />} />
          <Route path="/admin/posts" element={<Posts />} />
          <Route path="/admin/posts/new" element={<PostForm />} />
          <Route path="/admin/posts/:id" element={<PostForm />} />
          <Route path="/admin/messages" element={<Messages />} />
          <Route path="/admin/settings" element={<Settings />} />
        </Route>
      </Route>
    </Routes>
  );
}