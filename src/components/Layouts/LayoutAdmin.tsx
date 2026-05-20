import { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import PageLoader from '../../components/PageLoader'; 
import Swal from 'sweetalert2';

// 📍 DANH SÁCH MENU (Tách ra mảng để dễ quản lý và render)
const menuItems = [
  { name: 'Thống kê', path: '/admin/dashboard', icon: '📊' },
  { name: 'Lịch Đặt', path: '/admin/bookings', icon: '📅' },
  { name: 'Dịch vụ', path: '/admin/services', icon: '✂️' },
  { name: 'Sản phẩm', path: '/admin/products', icon: '🧴' },
  { name: 'Danh mục', path: '/admin/categories', icon: '📁' },
  { name: 'Đơn hàng', path: '/admin/orders', icon: '📦' },
  { name: 'Đánh giá', path: '/admin/reviews', icon: '⭐' },
  { name: 'Bình luận', path: '/admin/comments', icon: '💬' },
  { name: 'Thợ Cắt (Stylist)', path: '/admin/stylists', icon: '💇‍♂️' },
  { name: 'Banners', path: '/admin/banners', icon: '🖼️' },
  { name: 'Tin tức', path: '/admin/news', icon: '📰' },
  { name: 'POS', path: '/admin/pos', icon: '💳' },
  {name: 'Người dùng', path: '/admin/users', icon: '👥' }, // 👈
];

export default function LayoutAdmin() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Tự động đóng Menu trên Mobile mỗi khi chuyển trang
  useEffect(() => {
    setIsSidebarOpen(false);
  }, [location.pathname]);

  // 📍 XỬ LÝ ĐĂNG XUẤT XỊN XÒ
  const handleLogout = () => {
    Swal.fire({
      title: 'Xác nhận đăng xuất?',
      text: "Bạn sẽ được chuyển về trang chủ!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#0b2a4a',
      confirmButtonText: 'Đăng xuất ngay',
      cancelButtonText: 'Hủy bỏ',
      customClass: { popup: 'rounded-3xl' }
    }).then((result) => {
      if (result.isConfirmed) {
        // GỌI HÀM CLEAR REDUX HOẶC LOCALSTORAGE Ở ĐÂY (VD: dispatch(logOut()))
        Swal.fire({
          icon: 'success',
          title: 'Đã đăng xuất!',
          showConfirmButton: false,
          timer: 1500,
          customClass: { popup: 'rounded-3xl' }
        }).then(() => {
          navigate('/login');
        });
      }
    });
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden text-[#0b2a4a] font-sans relative">
      
      {/* 📍 OVERLAY LÀM MỐI NỀN KHI MỞ MENU (Chỉ có trên Mobile) */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-[#0b2a4a]/50 backdrop-blur-sm z-40 lg:hidden transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        ></div>
      )}

      {/* 📍 SIDEBAR: Cột menu bên trái */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-[#0b2a4a] text-white flex flex-col shadow-2xl
        transform transition-transform duration-300 ease-in-out lg:static lg:translate-x-0
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Logo / Header của Sidebar */}
        <div className="h-[72px] flex items-center justify-center border-b border-white/10 bg-[#081e36]">
          <h1 className="font-serif font-black text-xl tracking-widest text-[#F5D580] uppercase flex items-center gap-2">
            <span className="text-2xl">✂️</span> UTCSHOP
          </h1>
        </div>

        {/* Danh sách Menu */}
        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto custom-scrollbar-sidebar">
          <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 px-2">Menu Quản Lý</div>
          
          {menuItems.map((item) => {
            const isActive = location.pathname.startsWith(item.path);
            return (
              <Link 
                key={item.path}
                to={item.path} 
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-bold text-sm ${
                  isActive 
                    ? 'bg-gradient-to-r from-[#926533] to-[#F5D580] text-[#0b2a4a] shadow-lg shadow-[#926533]/30 scale-105' 
                    : 'text-gray-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Khu vực Footer của Sidebar */}
        <div className="p-4 border-t border-white/10 text-xs text-center text-gray-400 font-medium">
          Phiên bản 1.0.0
        </div>
      </aside>

      {/* 📍 CỘT NỘI DUNG BÊN PHẢI */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#f8fafc]">
        
        {/* Topbar của Admin */}
        <header className="h-[72px] bg-white shadow-sm flex items-center justify-between px-4 sm:px-6 z-10 border-b border-gray-100">
          
          <div className="flex items-center gap-4">
            {/* Nút Hamburger mở menu trên Mobile */}
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 -ml-2 text-[#0b2a4a] hover:bg-gray-100 rounded-lg lg:hidden transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
            </button>
            <h2 className="text-lg sm:text-xl font-black uppercase tracking-widest hidden sm:block border-l-4 border-[#926533] pl-3">Trang Quản Trị</h2>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            {/* Nút ra trang khách */}
            <Link 
              to="/" 
              className="text-xs font-bold text-[#0b2a4a] bg-[#0b2a4a]/5 hover:bg-[#0b2a4a]/10 px-4 py-2 rounded-lg transition-colors flex items-center gap-2 uppercase tracking-wider"
            >
              <span className="hidden sm:inline">Ra xem Web</span> 🌐
            </Link>

            <div className="h-6 w-px bg-gray-200 hidden sm:block"></div>

            {/* Thông tin Admin & Đăng xuất */}
            <div className="flex items-center gap-3">
              <div className="hidden sm:block text-right">
                <p className="text-sm font-black leading-none">Quản trị viên</p>
                <p className="text-[10px] text-gray-400 font-bold mt-1 uppercase tracking-wider">Hoạt động</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#926533] to-[#F5D580] flex items-center justify-center shadow-md cursor-pointer border-2 border-white">
                <span className="text-white font-black">A</span>
              </div>
              {/* Nút Đăng xuất */}
              <button 
                onClick={handleLogout}
                title="Đăng xuất"
                className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors ml-1"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
              </button>
            </div>
          </div>
        </header>

        {/* COMPONENT LOADER CỦA BẠN */}
        <PageLoader />

        {/* 📍 KHU VỰC CHỨA NỘI DUNG TRANG (Scroll nội bộ) */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 custom-scrollbar-main">
          <div className="max-w-7xl mx-auto min-h-full">
            <Outlet />
          </div>
        </main>

      </div>

      {/* STYLE CSS CHO THANH CUỘN ĐẸP MẮT */}
      <style>{`
        /* Thanh cuộn của Sidebar (Tối màu) */
        .custom-scrollbar-sidebar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar-sidebar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar-sidebar::-webkit-scrollbar-thumb { background: #1e3a8a; border-radius: 10px; }
        .custom-scrollbar-sidebar::-webkit-scrollbar-thumb:hover { background: #cca352; }

        /* Thanh cuộn của Khung nội dung chính (Sáng màu) */
        .custom-scrollbar-main::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar-main::-webkit-scrollbar-track { background: #f8fafc; }
        .custom-scrollbar-main::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
        .custom-scrollbar-main::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
      `}</style>
    </div>
  );
}