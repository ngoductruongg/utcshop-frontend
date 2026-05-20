import { useState } from 'react'; 
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logOut } from '../../App/slices/authSlice';
import type { RootState } from '../../App/store';
import Swal from 'sweetalert2'; 
import PageLoader from '../../components/PageLoader'; 

import { useGetProductsQuery } from '../../Api/productApi';

export default function LayoutClient() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // STATE TÌM KIẾM
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);

  // LẤY DANH SÁCH SẢN PHẨM VÀ LỌC KẾT QUẢ TÌM KIẾM
  const { data: productData } = useGetProductsQuery();
  const products = Array.isArray(productData) 
    ? productData 
    : (productData?.data?.docs || productData?.data || productData?.products || []);

  const searchResults = searchQuery.trim() === '' 
    ? [] 
    : products.filter((p: any) => p.name.toLowerCase().includes(searchQuery.toLowerCase().trim()));

  const handleLogout = () => {
    Swal.fire({
      title: 'Xác nhận Đăng xuất?',
      text: 'Bạn có chắc chắn muốn thoát khỏi tài khoản này?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#0b2a4a',
      confirmButtonText: 'Đăng xuất',
      cancelButtonText: 'Ở lại',
      customClass: { popup: 'rounded-3xl' }
    }).then((result) => {
      if (result.isConfirmed) {
        dispatch(logOut()); 
        setIsMobileMenuOpen(false); 
        Swal.fire({
          toast: true, position: 'top-end', icon: 'success',
          title: 'Đã đăng xuất thành công!', showConfirmButton: false, timer: 1500
        });
        navigate('/login'); 
      }
    });
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const handleProductClick = () => {
    setIsSearchOpen(false);
    setSearchQuery('');
    closeMobileMenu();
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      handleProductClick();
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 relative">
      
      {/* Header */}
      <header className="bg-white shadow-md sticky top-0 z-40 border-b border-gray-100 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* ================= LOGO ================= */}
          <Link to="/" onClick={closeMobileMenu} className="flex items-center gap-2.5 group z-10">
            <div className="w-9 h-9 sm:w-10 sm:h-10 bg-[#0b2a4a] rounded-lg flex items-center justify-center group-hover:bg-blue-600 transition-colors duration-500 shadow-md">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="transform -rotate-45 group-hover:rotate-0 transition-transform duration-500">
                <circle cx="6" cy="6" r="3"></circle>
                <circle cx="6" cy="18" r="3"></circle>
                <line x1="20" y1="4" x2="8.12" y2="15.88"></line>
                <line x1="14.47" y1="14.48" x2="20" y2="20"></line>
                <line x1="8.12" y1="8.12" x2="12" y2="12"></line>
              </svg>
            </div>
            <div className="flex flex-col justify-center">
              <span className="text-lg sm:text-xl font-black text-[#0b2a4a] tracking-tight leading-none group-hover:text-blue-600 transition-colors duration-300">
                UTC<span className="text-blue-600 group-hover:text-[#0b2a4a] transition-colors duration-300">SHOP</span>
              </span>
              <span className="text-[8px] sm:text-[9px] font-bold text-gray-400 tracking-[0.2em] uppercase leading-none mt-1">
                Barber & Salon
              </span>
            </div>
          </Link>
          
          {/* ================= MENU DESKTOP ================= */}
          <nav className="hidden lg:flex items-center space-x-6 xl:space-x-8 font-semibold text-gray-700 text-sm xl:text-base">
            <Link to="/" className="hover:text-blue-600 transition-colors duration-200">Trang Chủ</Link>
            <Link to="/services" className="hover:text-blue-600 transition-colors duration-200">Dịch Vụ</Link>
            <Link to="/products" className="hover:text-blue-600 transition-colors duration-200">Sản Phẩm</Link>
            <Link to="/cart" className="hover:text-blue-600 transition-colors duration-200">Giỏ Hàng</Link>
            <Link to="/my-orders" className="hover:text-blue-600 transition-colors duration-200">Đơn Hàng</Link>
            <Link to="/news" className="hover:text-blue-600 transition-colors duration-200">Tin Tức</Link>
            
            <div className="flex items-center gap-4 pl-4 border-l-2 border-gray-200 py-4">
              
              {/* Nút Kính lúp */}
              <button 
                onClick={() => setIsSearchOpen(!isSearchOpen)}
                className={`transition-colors duration-200 p-1.5 rounded-xl ${isSearchOpen ? 'text-blue-600 bg-blue-50 shadow-sm' : 'text-[#0b2a4a] hover:text-blue-600 hover:bg-gray-50'}`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
              </button>

              {/* TÀI KHOẢN */}
              <div className="relative group cursor-pointer">
                <div className="flex items-center gap-1.5 text-[#0b2a4a] hover:text-blue-600 transition-colors duration-200">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
                  <span className="font-bold text-sm">{isAuthenticated ? user?.name : 'Tài khoản'}</span>
                </div>
                <div className="absolute right-0 top-full mt-0 w-60 bg-white rounded-2xl shadow-xl py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 border border-gray-100 transform origin-top-right group-hover:translate-y-0 translate-y-2 z-50">
                  {isAuthenticated ? (
                    <>
                      <div className="px-5 py-3 border-b border-gray-100 mb-2 bg-gray-50/50">
                        <p className="text-sm font-black text-[#0b2a4a] truncate">{user?.name}</p>
                        <p className="text-xs text-gray-500 truncate mt-0.5">{user?.email}</p>
                      </div>
                      <Link to="/profile" className="flex items-center gap-2.5 px-5 py-2.5 text-sm font-semibold text-gray-600 hover:bg-blue-50/50 hover:text-[#0b2a4a] transition-colors"><span className="text-base">👤</span> Thông tin cá nhân</Link>
                      <Link to="/my-bookings" className="flex items-center gap-2.5 px-5 py-2.5 text-sm font-semibold text-gray-600 hover:bg-blue-50/50 hover:text-[#0b2a4a] transition-colors"><span className="text-base">📅</span> Lịch sử đặt lịch</Link>
                      
                      {/* 📍 NÚT DÀNH CHO ADMIN */}
                      {user?.role === 'admin' && (<Link to="/admin/dashboard" className="flex items-center gap-2.5 px-5 py-2.5 text-sm font-black text-[#0b2a4a] hover:bg-gray-100 transition-colors"><span className="text-base">⚙️</span> Vào trang Quản trị</Link>)}
                      
                      {/* 📍 NÚT DÀNH CHO THỢ (STYLIST) */}
                      {user?.role === 'stylist' && (<Link to="/stylist/dashboard" className="flex items-center gap-2.5 px-5 py-2.5 text-sm font-black text-[#0b2a4a] hover:bg-gray-100 transition-colors"><span className="text-base">✂️</span> Lịch cắt của tôi</Link>)}

                      <div className="border-t border-gray-100 mt-2 pt-2">
                        <button onClick={handleLogout} className="flex items-center gap-2.5 w-full text-left px-5 py-2.5 text-sm font-bold text-red-500 hover:bg-red-50 hover:text-red-700 transition-colors"><span className="text-base">🚪</span> Đăng xuất</button>
                      </div>
                    </>
                  ) : (
                    <>
                      <Link to="/login" className="flex items-center gap-2.5 px-5 py-3 text-sm text-gray-700 hover:bg-blue-50/50 hover:text-[#0b2a4a] transition-colors font-bold border-b border-gray-50"><span className="text-base">🔑</span> Đăng nhập</Link>
                      <Link to="/register" className="flex items-center gap-2.5 px-5 py-3 text-sm text-gray-700 hover:bg-blue-50/50 hover:text-[#0b2a4a] transition-colors font-bold"><span className="text-base">📝</span> Đăng ký tài khoản</Link>
                    </>
                  )}
                </div>
              </div>
            </div>

            <Link to="/booking" className="bg-[#0b2a4a] hover:bg-blue-700 transition-all duration-300 flex items-center gap-2 px-4 py-2.5 text-[13px] uppercase font-bold text-white shadow-md shadow-[#0b2a4a]/20 rounded-md">
              Đặt Lịch
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
            </Link>
          </nav>

          {/* ================= MENU MOBILE ================= */}
          <div className="lg:hidden relative h-16 flex items-center gap-2">
            
            {/* Nút tìm kiếm Mobile */}
            <button 
              onClick={() => { setIsSearchOpen(!isSearchOpen); setIsMobileMenuOpen(false); }}
              className={`p-2 cursor-pointer rounded-lg transition ${isSearchOpen ? 'text-blue-600 bg-blue-50 shadow-sm' : 'text-[#0b2a4a] hover:bg-gray-100'}`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
            </button>

            {/* Nút Ba sọc Mobile */}
            <div 
              className="p-2 text-[#0b2a4a] cursor-pointer hover:bg-gray-100 rounded-lg transition"
              onClick={() => { setIsMobileMenuOpen(!isMobileMenuOpen); setIsSearchOpen(false); }}
            >
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path></svg>
            </div>

            <div className={`absolute right-0 top-full mt-0 w-64 bg-white rounded-bl-2xl rounded-br-2xl shadow-2xl transition-all duration-300 border-t border-gray-100 z-50 flex flex-col overflow-hidden ${isMobileMenuOpen ? 'opacity-100 visible translate-y-0' : 'opacity-0 invisible translate-y-2'}`}>
              <div className="p-4 bg-gray-50 border-b border-gray-100">
                <Link to="/booking" onClick={closeMobileMenu} className="bg-[#0b2a4a] text-white hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 w-full px-4 py-3 text-[14px] uppercase font-bold shadow-md rounded-md">
                  Đặt Lịch Ngay
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                </Link>
              </div>
              <Link to="/" onClick={closeMobileMenu} className="px-5 py-3.5 text-sm font-bold text-gray-800 border-b border-gray-50 hover:bg-blue-50/50 hover:text-[#0b2a4a] transition-colors">Trang Chủ</Link>
              <Link to="/services" onClick={closeMobileMenu} className="px-5 py-3.5 text-sm font-bold text-gray-800 border-b border-gray-50 hover:bg-blue-50/50 hover:text-[#0b2a4a] transition-colors">Dịch Vụ</Link>
              <Link to="/products" onClick={closeMobileMenu} className="px-5 py-3.5 text-sm font-bold text-gray-800 border-b border-gray-50 hover:bg-blue-50/50 hover:text-[#0b2a4a] transition-colors">Sản Phẩm</Link>
              <Link to="/cart" onClick={closeMobileMenu} className="px-5 py-3.5 text-sm font-bold text-gray-800 border-b border-gray-50 hover:bg-blue-50/50 hover:text-[#0b2a4a] transition-colors">Giỏ Hàng</Link>
              <Link to="/my-orders" onClick={closeMobileMenu} className="px-5 py-3.5 text-sm font-bold text-gray-800 border-b border-gray-50 hover:bg-blue-50/50 hover:text-[#0b2a4a] transition-colors">Đơn Hàng</Link>
              <Link to="/news" onClick={closeMobileMenu} className="px-5 py-3.5 text-sm font-bold text-gray-800 border-b border-gray-50 hover:bg-blue-50/50 hover:text-[#0b2a4a] transition-colors">Tin Tức</Link>
              <div className="bg-gray-50 pt-2 pb-4">
                {isAuthenticated ? (
                  <>
                    <div className="px-5 py-2 mb-1"><p className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Tài khoản</p><p className="text-sm font-black text-[#0b2a4a] truncate">{user?.name}</p></div>
                    <Link to="/profile" onClick={closeMobileMenu} className="flex items-center gap-2.5 px-5 py-2.5 text-sm font-semibold text-gray-600 hover:text-[#0b2a4a] transition-colors"><span className="text-base">👤</span> Thông cá nhân</Link>
                    <Link to="/my-bookings" onClick={closeMobileMenu} className="flex items-center gap-2.5 px-5 py-2.5 text-sm font-semibold text-gray-600 hover:text-[#0b2a4a] transition-colors"><span className="text-base">📅</span> Lịch sử đặt lịch</Link>
                    
                    {/* 📍 NÚT DÀNH CHO ADMIN (MOBILE) */}
                    {user?.role === 'admin' && (<Link to="/admin/dashboard" onClick={closeMobileMenu} className="flex items-center gap-2.5 px-5 py-2.5 text-sm font-black text-[#0b2a4a]"><span className="text-base">⚙️</span> Vào trang Quản trị</Link>)}
                    
                    {/* 📍 NÚT DÀNH CHO THỢ STYLIST (MOBILE) */}
                    {user?.role === 'stylist' && (<Link to="/stylist/dashboard" onClick={closeMobileMenu} className="flex items-center gap-2.5 px-5 py-2.5 text-sm font-black text-[#0b2a4a]"><span className="text-base">✂️</span> Lịch cắt của tôi</Link>)}

                    <div className="border-t border-gray-200 mt-2 pt-2 mx-5"><button onClick={handleLogout} className="flex items-center gap-2.5 w-full text-left py-2 text-sm font-bold text-red-500 hover:text-red-700 transition-colors"><span className="text-base">🚪</span> Đăng xuất</button></div>
                  </>
                ) : (
                  <>
                    <Link to="/login" onClick={closeMobileMenu} className="flex items-center gap-2.5 px-5 py-2.5 text-sm font-bold text-gray-700 hover:text-[#0b2a4a] transition-colors"><span className="text-base">🔑</span> Đăng nhập</Link>
                    <Link to="/register" onClick={closeMobileMenu} className="flex items-center gap-2.5 px-5 py-2.5 text-sm font-bold text-gray-700 hover:text-[#0b2a4a] transition-colors"><span className="text-base">📝</span> Đăng ký tài khoản</Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 📍 KHU VỰC NGĂN KÉO TÌM KIẾM (Thu nhỏ góc phải) */}
        {isSearchOpen && (
          <div 
            className="absolute top-full right-4 sm:right-6 lg:right-8 mt-2 w-[calc(100vw-2rem)] sm:w-[400px] bg-white shadow-[0_15px_40px_-10px_rgba(0,0,0,0.2)] rounded-2xl border border-gray-100 z-50 animate-slide-down origin-top-right overflow-hidden"
          >
            <div className="p-4">
              
              {/* Ô Nhập Liệu */}
              <form onSubmit={handleSearchSubmit} className="relative flex items-center mb-1">
                <svg className="absolute left-3.5 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                <input
                  autoFocus
                  type="text"
                  placeholder="Gõ tìm sản phẩm (Sáp, gôm...)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-10 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white text-[#0b2a4a] font-bold transition-all placeholder-gray-400 text-sm shadow-inner"
                />
                {searchQuery && (
                  <button type="button" onClick={() => setSearchQuery('')} className="absolute right-3 text-gray-300 hover:text-gray-500 font-bold p-1">
                    ✕
                  </button>
                )}
              </form>

              {/* Danh sách xổ xuống */}
              {searchQuery.trim() !== '' && (
                <div className="mt-3 max-h-[50vh] overflow-y-auto custom-scrollbar pr-1">
                  {searchResults.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-gray-500 font-semibold text-sm">Không tìm thấy "{searchQuery}"</p>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2">
                      {searchResults.map((item: any) => (
                        <Link
                          key={item._id}
                          to={`/products/${item._id}`}
                          onClick={handleProductClick}
                          className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-50 border border-transparent hover:border-gray-100 transition-all group"
                        >
                          <div className="w-12 h-12 bg-white rounded-lg overflow-hidden shrink-0 border border-gray-100">
                            <img src={item.image || 'https://via.placeholder.com/150'} alt={item.name} className="w-full h-full object-contain p-1 group-hover:scale-110 transition-transform duration-300"/>
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-bold text-[#0b2a4a] text-xs line-clamp-1 group-hover:text-blue-600 transition-colors">{item.name}</h4>
                            <p className="font-black text-red-600 mt-0.5 text-xs">{item.price?.toLocaleString()}đ</p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Hiệu ứng Load trang */}
      <PageLoader />

      {/* Main Content */}
      <main className="flex-grow w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet /> 
      </main>

      {/* Footer */}
      <footer className="bg-[#111827] text-gray-300 pt-16 pb-8 mt-auto border-t-[4px] border-[#0b2a4a]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8 text-sm">
            <div>
              <h3 className="text-white font-bold mb-5 uppercase tracking-wider text-[15px]">UTCSHOP BARBER</h3>
              <ul className="space-y-4">
                <li className="flex items-start gap-2 hover:text-blue-400 cursor-pointer transition-colors"><span className="text-gray-600 text-lg leading-none">•</span> Những câu hỏi thường gặp</li>
                <li className="flex items-start gap-2 hover:text-blue-400 cursor-pointer transition-colors"><span className="text-gray-600 text-lg leading-none">•</span> Chính sách bảo mật</li>
                <li className="flex items-start gap-2 hover:text-blue-400 cursor-pointer transition-colors"><span className="text-gray-600 text-lg leading-none">•</span> Chính sách bảo hành</li>
                <li className="flex items-start gap-2 hover:text-blue-400 cursor-pointer transition-colors"><span className="text-gray-600 text-lg leading-none">•</span> Chính sách mua hàng</li>
                <li className="flex items-start gap-2 hover:text-blue-400 cursor-pointer transition-colors"><span className="text-gray-600 text-lg leading-none">•</span> Chính sách người dùng</li>
                <li className="flex items-start gap-2 hover:text-blue-400 cursor-pointer transition-colors"><span className="text-gray-600 text-lg leading-none">•</span> Liên hệ</li>
              </ul>
            </div>
            <div>
              <h3 className="text-white font-bold mb-5 uppercase tracking-wider text-[15px]">Tổng Đài Hỗ Trợ</h3>
              <ul className="space-y-4">
                <li className="flex items-start gap-2 hover:text-blue-400 cursor-pointer transition-colors"><span className="text-gray-600 text-lg leading-none">•</span> Hotline: 0866.649.317</li>
                <li className="flex items-start gap-2 hover:text-blue-400 cursor-pointer transition-colors"><span className="text-gray-600 text-lg leading-none">•</span> Giờ mở cửa: 9h00 - 20h00</li>
                <li className="flex items-start gap-2 hover:text-blue-400 cursor-pointer transition-colors"><span className="text-gray-600 text-lg leading-none mt-1">•</span><span>Trụ sở văn phòng: Đại học Giao thông Vận tải, Số 3 P. Cầu Giấy, Láng Thượng, Đống Đa, Hà Nội</span></li>
              </ul>
            </div>
            <div>
              <h3 className="text-white font-bold mb-5 uppercase tracking-wider text-[15px]">Thống Kê Truy Cập</h3>
              <ul className="space-y-4">
                <li className="flex items-start gap-2"><span className="text-gray-600 text-lg leading-none">•</span> Online: 14</li>
                <li className="flex items-start gap-2"><span className="text-gray-600 text-lg leading-none">•</span> Truy cập tuần: 955</li>
                <li className="flex items-start gap-2"><span className="text-gray-600 text-lg leading-none">•</span> Truy cập tháng: 6222</li>
                <li className="flex items-start gap-2"><span className="text-gray-600 text-lg leading-none">•</span> Tổng truy cập: 770466</li>
              </ul>
            </div>
            <div>
              <h3 className="text-white font-bold mb-5 uppercase tracking-wider text-[15px]">Mạng Xã Hội</h3>
              <div className="grid grid-cols-2 gap-y-4 gap-x-2">
                <a href="#" className="flex items-center gap-2 group"><div className="w-8 h-8 rounded-full bg-[#1877F2] flex items-center justify-center text-white font-bold shadow-md group-hover:scale-110 transition-transform">f</div><span className="text-[11px] group-hover:text-white transition-colors">178K follow</span></a>
                <a href="#" className="flex items-center gap-2 group"><div className="w-8 h-8 rounded-full bg-[#0088FF] flex items-center justify-center text-white font-bold text-xs shadow-md group-hover:scale-110 transition-transform">Zalo</div><span className="text-[11px] group-hover:text-white transition-colors">140K follow</span></a>
              </div>
              <h3 className="text-white font-bold mb-4 mt-8 uppercase tracking-wider text-[15px]">Thanh Toán</h3>
              <div className="flex gap-2">
                <div className="bg-white rounded px-2 py-1 shadow flex items-center justify-center"><span className="text-[#1A1F71] font-black text-xs italic tracking-tighter">VISA</span></div>
                <div className="bg-white rounded px-2 py-1 shadow flex items-center justify-center"><div className="flex -space-x-1.5"><div className="w-4 h-4 rounded-full bg-red-500 opacity-80"></div><div className="w-4 h-4 rounded-full bg-yellow-500 opacity-80"></div></div></div>
                <div className="bg-white rounded px-2 py-1 shadow flex items-center justify-center"><span className="text-green-600 font-black text-xs tracking-tighter">JCB</span></div>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-12 pt-8 text-center text-[12px] sm:text-[13px] text-gray-500 space-y-2">
            <p className="mb-4 text-gray-400">Copyright © UTCSHOP. Designed by Ngô Đức Trường - Đại học Giao thông Vận tải.</p>
            <p className="uppercase text-gray-400 font-bold tracking-widest text-[11px]">HỆ THỐNG SALON LÀM TÓC NAM CAO CẤP UTCSHOP</p>
            <p>Giấy CNĐKDN số: 0318359961 - Ngày cấp: 20/03/2026 - Sửa đổi lần cuối ngày 24/06/2026</p>
            <p>Hotline: 0866.649.317 - Email: ngoductruong.utc@gmail.com</p>
          </div>
        </div>
      </footer>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideDown { from { opacity: 0; transform: translateY(-10px) scaleY(0.95); } to { opacity: 1; transform: translateY(0) scaleY(1); } }
        .animate-fade-in { animation: fadeIn 0.2s ease-out forwards; }
        .animate-slide-down { animation: slideDown 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        
        .custom-scrollbar::-webkit-scrollbar { width: 5px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 8px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
      `}</style>
    </div>
  );
}