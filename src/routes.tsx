import { createBrowserRouter } from 'react-router-dom';

// ==========================================
// 1. IMPORT LAYOUTS & BẢO VỆ ROUTE
// ==========================================
import LayoutClient from './components/Layouts/LayoutClient';
import LayoutAdmin from './components/Layouts/LayoutAdmin';
import AdminRoute from './components/AdminRoute';
import StylistRoute from './components/StylistRoute'; // 👈 LÁ CHẮN CỦA THỢ

// ==========================================
// 2. IMPORT TRANG KHÁCH HÀNG (CLIENT)
// ==========================================
import Home from './pages/client/Home';
import Service from './pages/client/Service';
import ProductDetail from './pages/client/ProductDetail';
import ServiceDetail from './pages/client/ServiceDetail';
import Login from './pages/client/Login';
import Register from './pages/client/Register';
import MyBookings from './pages/client/MyBookings';
import Product from './pages/client/Product';
import Profile from './pages/client/Profile';
import ForgotPassword from './pages/client/ForgotPassword';
import Checkout from './pages/client/Checkout';
import Cart from './pages/client/Cart';
import MyOrders from './pages/client/MyOrders';
import NewsDetail from './pages/client/NewsDetail';
import News from './pages/client/News';
import Stylists from './pages/client/Stylists';
import Dashboard from './pages/client/Dashboard'; // Có vẻ đây là dashboard chung

// ==========================================
// 3. IMPORT TRANG QUẢN TRỊ (ADMIN)
// ==========================================
import ManageServices from './pages/admin/ManageServices';
import ManageProducts from './pages/admin/ManageProducts';
import ManageCategories from './pages/admin/ManageCategories';
import ManageBookings from './pages/admin/ManageBookings';
import OrderManagement from './pages/admin/OrderManagement';
import CommentManagement from './pages/admin/CommentManagement';
import StylistManagement from './pages/admin/StylistManagement';
import ManageBanners from './pages/admin/ManageBanners';
import ManageNews from './pages/admin/ManageNews';
import ReviewManagement from './pages/admin/ReviewManagement';
import POS from './pages/admin/POS';
import UserManagement from './pages/admin/UserManagement'; // 👈 TRANG QUẢN LÝ NGƯỜI DÙNG

// ==========================================
// 4. IMPORT TRANG THỢ CẮT TÓC (STYLIST)
// ==========================================
import StylistDashboard from './pages/Stylist/StylistDashboard'; // 👈 TRANG LỊCH CỦA THỢ

// ==========================================
// CẤU HÌNH BỘ ĐỊNH TUYẾN (ROUTER SETTINGS)
// ==========================================
export const router = createBrowserRouter([
  // ----------------------------------------
  // KHU VỰC 1: PUBLIC (AI CŨNG VÀO ĐƯỢC)
  // ----------------------------------------
  {
    path: "/",
    element: <LayoutClient />,
    children: [
      { index: true, element: <Home /> },
      { path: "services", element: <Service /> },
      { path: "services/:id", element: <ServiceDetail /> },
      { path: "products/:id", element: <ProductDetail /> },
      { path: "products", element: <Product /> },
      { path: "login", element: <Login /> },
      { path: "register", element: <Register /> },
      { path: "forgot-password", element: <ForgotPassword /> },
      { path: "my-bookings", element: <MyBookings /> },
      { path: "profile", element: <Profile /> },
      { path: "checkout", element: <Checkout /> },
      { path: "cart", element: <Cart /> },  
      { path: "my-orders", element: <MyOrders /> },
      { path: "news/:id", element: <NewsDetail /> },
      { path: "news", element: <News /> },
      { path: "stylists", element: <Stylists /> },
    ],
  },
  
  // ----------------------------------------
  // KHU VỰC 2: STYLIST (CHỈ THỢ MỚI VÀO ĐƯỢC)
  // ----------------------------------------
  {
    path: "/stylist",
    element: <StylistRoute />, // Bị chặn ở đây nếu không phải là Stylist
    children: [
      {
        path: "", // Bọc LayoutClient để thợ vẫn thấy Header (có nút đăng xuất) và Footer
        element: <LayoutClient />, 
        children: [
          { path: "dashboard", element: <StylistDashboard /> } // Đường dẫn sẽ là: /stylist/dashboard
        ]
      }
    ]
  },

  // ----------------------------------------
  // KHU VỰC 3: ADMIN (CHỈ QUẢN TRỊ VIÊN)
  // ----------------------------------------
  {
    path: "/admin",
    element: <AdminRoute />, // Bị chặn ở đây nếu không phải là Admin
    children: [
      {
        path: "", 
        element: <LayoutAdmin />, 
        children: [
          { path: "dashboard", element: <Dashboard /> },
          { path: "services", element: <ManageServices /> },
          { path: "products", element: <ManageProducts /> },
          { path: "categories", element: <ManageCategories /> },
          { path: "bookings", element: <ManageBookings /> },
          { path: "orders", element: <OrderManagement /> },
          { path: "comments", element: <CommentManagement /> },
          { path: "stylists", element: <StylistManagement /> },
          { path: "banners", element: <ManageBanners /> },
          { path: "news", element: <ManageNews /> },
          { path: "reviews", element: <ReviewManagement /> }, 
          { path: "pos", element: <POS /> }, 
          { path: "users", element: <UserManagement /> }, // 👈 THÊM ĐƯỜNG DẪN CHO TRANG QUẢN LÝ NGƯỜI DÙNG
        ]
      }
    ],
  },
  
  // ----------------------------------------
  // KHU VỰC 4: BẮT LỖI 404 (SAI ĐƯỜNG DẪN)
  // ----------------------------------------
  {
    path: "*",
    element: <h1 className="text-center mt-20 text-3xl font-bold">404 - Không tìm thấy trang</h1>,
  }
]);