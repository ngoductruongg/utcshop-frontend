import { useGetServicesQuery } from '../../Api/serviceApi';
import { useGetProductsQuery } from '../../Api/productApi';
import { useGetNewsQuery } from '../../Api/newsApi'; 
import { useGetStylistsQuery } from '../../Api/stylistApi'; 
import { Link, useNavigate } from 'react-router-dom'; 
import HomeBanner from '../../components/HomeBanner';

// =================================================================
// DỮ LIỆU TĨNH & HÀM HỖ TRỢ
// =================================================================

const partnersData = [
  { name: 'OLAPLEX', logo: '/images/olaplex.jpg', desc: 'Olaplex là một trong những thương hiệu chăm sóc tóc lớn nhất trên thế giới với hơn...' },
  { name: 'Apestomen', logo: '/images/apestomen.jpg', desc: 'Apestomen là một thương hiệu chăm sóc tóc nổi tiếng toàn cầu và được các chuyên gia...' },
  { name: 'Reuzel', logo: '/images/reuzel.jpg', desc: 'Reuzel thương hiệu nổi tiếng hàng đầu tại Mỹ, lựa chọn của nhiều...' },
  { name: 'suavecito', logo: '/images/suavecito.jpg', desc: 'L\'Suavecito là thương hiệu mỹ phẩm hàng đầu thế giới, giúp mọi người có thể tiếp cận...' },
];

// 📍 HÀM MỚI: Xử lý triệt để mã HTML và ký tự đặc biệt (như &nbsp;)
const stripHtmlAndTruncate = (htmlString: string, maxLength: number) => {
  if (!htmlString) return '';
  // Dùng DOMParser để trình duyệt tự động dịch các mã HTML thành text thuần
  const doc = new DOMParser().parseFromString(htmlString, 'text/html');
  const plainText = doc.body.textContent || "";
  
  if (plainText.length <= maxLength) return plainText;
  return plainText.substring(0, maxLength) + '...';
};

export default function Home() {
  const { data: services, isLoading: loadingService } = useGetServicesQuery();
  const { data: products, isLoading: loadingProduct } = useGetProductsQuery();
  const { data: newsData, isLoading: loadingNews } = useGetNewsQuery();
  const { data: stylistData, isLoading: loadingStylist } = useGetStylistsQuery(); 
  
  const navigate = useNavigate();

  const displayProducts = products ? products.filter((item: any) => item.isActive === true).slice(0, 4) : [];
  
  const newsList = Array.isArray(newsData) ? newsData : (newsData?.data || []);
  const displayNews = newsList.filter((item: any) => item.isActive === true).slice(0, 3);

  const stylistList = Array.isArray(stylistData) ? stylistData : (stylistData?.data || []);
  const displayStylists = stylistList;

  if (loadingService || loadingProduct || loadingNews || loadingStylist) {
    return <p className="p-5 text-xl animate-pulse text-center mt-10">⏳ Đang tải dữ liệu Tiệm Tóc...</p>;
  }

  return (
    <main className="w-full bg-white pb-20 overflow-hidden">
      
      <HomeBanner />

      <style>
        {`
          @keyframes autoStar1 { 0%, 9.9% { color: #e5e7eb; } 10%, 84.9% { color: #facc15; } 85%, 100% { color: #e5e7eb; } }
          @keyframes autoStar2 { 0%, 24.9% { color: #e5e7eb; } 25%, 84.9% { color: #facc15; } 85%, 100% { color: #e5e7eb; } }
          @keyframes autoStar3 { 0%, 39.9% { color: #e5e7eb; } 40%, 84.9% { color: #facc15; } 85%, 100% { color: #e5e7eb; } }
          @keyframes autoStar4 { 0%, 54.9% { color: #e5e7eb; } 55%, 84.9% { color: #facc15; } 85%, 100% { color: #e5e7eb; } }
          @keyframes autoStar5 { 0%, 69.9% { color: #e5e7eb; } 70%, 84.9% { color: #facc15; } 85%, 100% { color: #e5e7eb; } }
          .auto-star-1 { animation: autoStar1 3s infinite; }
          .auto-star-2 { animation: autoStar2 3s infinite; }
          .auto-star-3 { animation: autoStar3 3s infinite; }
          .auto-star-4 { animation: autoStar4 3s infinite; }
          .auto-star-5 { animation: autoStar5 3s infinite; }

          @keyframes traky-gradient {
            0% { background-position: 0% 50%; }
            50% { background-position: 100% 50%; }
            100% { background-position: 0% 50%; }
          }
          
          .text-gold-gradient {
            background: linear-gradient(90deg, #926533 0%, #F5D580 50%, #926533 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
            display: inline-block;
          }

          .btn-gold-gradient {
            background: linear-gradient(90deg, #926533 0%, #F5D580 50%, #926533 100%);
            background-size: 400% 400%;
            animation: traky-gradient 8s ease infinite;
            color: #000 !important;
            transition: all 0.3s ease;
          }

          .btn-gold-gradient:hover {
            background: #000;
            color: #F5D580 !important;
            animation: none;
          }

          .btn-swipe-gold {
            position: relative;
            overflow: hidden;
            background-color: #000; 
            color: #F5D580 !important;
            z-index: 1;
            transition: color 0.4s ease-out;
          }

          .btn-swipe-gold::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            bottom: 0;
            width: 0%;
            background: linear-gradient(180deg, #926533 0%, #F5D580 50%, #926533 100%);
            z-index: -1;
            transition: width 0.4s ease-out;
          }

          .btn-swipe-gold:hover::before {
            width: 100%;
          }

          .btn-swipe-gold:hover {
            color: #000 !important; 
          }
        `}
      </style>

      {/* HỘP 1: Bọc Đặt lịch và Dịch vụ */}
      <div className="max-w-7xl mx-auto p-4 sm:p-8">
        
        {/* ĐẶT LỊCH + ĐÁNH GIÁ */}
        <div className="flex flex-col lg:flex-row max-w-6xl mx-auto gap-5 items-stretch my-8">
          <div className="w-full lg:w-[65%] bg-[#0b2a4a] rounded-xl shadow-md p-6 sm:p-8 flex flex-col justify-center items-start lg:items-start text-left">
            <h2 className="text-white font-black text-xl sm:text-2xl uppercase tracking-wide">Đặt lịch giữ chỗ chỉ 30 giây</h2>
            <p className="text-blue-100 text-sm sm:text-base mt-2">Cắt xong trả tiền, hủy lịch không sao</p>
            <div className="mt-6">
              <Link 
                to="/booking" 
                className="btn-gold-gradient inline-flex items-center justify-center px-8 py-3 rounded-full text-xs sm:text-sm uppercase font-bold tracking-widest shadow-lg whitespace-nowrap hover:-translate-y-1 transition-transform"
              >
                Đặt Lịch Ngay
              </Link>
            </div>
          </div>

          <div className="w-full lg:w-[35%] bg-white p-6 sm:p-8 rounded-xl border border-gray-200 shadow-md flex flex-col justify-center hover:shadow-lg transition-shadow group">
            <Link to="/my-bookings" className="block w-full h-full">
              <h2 className="text-[#0b2a4a] font-black text-lg sm:text-xl uppercase mb-2">Mời anh đánh giá</h2>
              <p className="text-[#557193] text-sm sm:text-base mb-4 font-medium leading-relaxed pr-4">Phản hồi của anh sẽ giúp chúng em cải thiện chất lượng dịch vụ tốt hơn</p>
              <div className="flex justify-start gap-2 text-3xl sm:text-4xl">
                <span className="auto-star-1 drop-shadow-sm text-gray-200">★</span>
                <span className="auto-star-2 drop-shadow-sm text-gray-200">★</span>
                <span className="auto-star-3 drop-shadow-sm text-gray-200">★</span>
                <span className="auto-star-4 drop-shadow-sm text-gray-200">★</span>
                <span className="auto-star-5 drop-shadow-sm text-gray-200">★</span>
              </div>
            </Link>
          </div>
        </div>

        {/* KHU VỰC 1: DỊCH VỤ CẮT TÓC */}
        <section className="mb-20 max-w-6xl mx-auto border-t border-gray-200 pt-12">
          <div className="flex flex-col lg:flex-row gap-10 lg:gap-16">
            <div className="lg:w-1/3 flex flex-col justify-center relative py-10">
              <div className="absolute top-1/2 -translate-y-1/2 left-0 text-[200px] sm:text-[350px] font-serif text-gray-100 leading-none z-0 select-none pointer-events-none">D</div>
              <div className="relative z-10 pl-4 lg:pl-10">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-1.5 h-8 bg-[#926533]"></div>
                  <h2 className="text-3xl lg:text-4xl font-serif font-black uppercase tracking-widest text-gold-gradient">
                    Dịch Vụ Tóc
                  </h2>
                </div>
                <p className="text-gray-600 mb-8 leading-relaxed font-medium">Một số dịch vụ làm tóc bên salon chúng tôi hiện nay mà bạn quan tâm.</p>
                
                <Link 
                  to="/services" 
                  className="btn-swipe-gold px-8 sm:px-10 py-3.5 font-bold text-xs uppercase tracking-widest inline-block shadow-md text-center"
                >
                  Xem Tất Cả
                </Link>
              </div>
            </div>

            <div className="lg:w-2/3 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-12">
              {services?.slice(0, 4).map((item: any) => (
                <div key={item._id} className="flex flex-col group">
                  <Link to={`/services/${item._id}`} className="block relative bg-white border-[6px] border-[#0b2a4a] p-1.5 mb-5 shadow-lg">
                    <div className="relative overflow-hidden aspect-[3/4]">
                      <img src={item.image || 'https://via.placeholder.com/400x500?text=Service'} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                    </div>
                  </Link>

                  <div className="flex justify-between items-end px-1">
                    <div className="pr-2 flex-1">
                      <Link to={`/services/${item._id}`}>
                        <h3 className="text-base sm:text-[17px] font-black text-gray-900 uppercase mb-1.5 hover:text-[#926533] transition-colors line-clamp-1">{item.name}</h3>
                      </Link>
                      <p className="text-[13px] text-gray-500">Giá từ: <span className="font-bold text-black text-sm">{item.price.toLocaleString()}vnđ</span></p>
                    </div>
                    <div className="flex flex-col items-end shrink-0 pl-2">
                      <Link 
                        to={`/services/${item._id}`} 
                        className="btn-gold-gradient inline-flex items-center justify-center px-4 sm:px-5 py-2 rounded-full text-[10px] sm:text-[11px] uppercase font-bold tracking-widest shadow-md whitespace-nowrap"
                      >
                        Đặt Lịch Ngay
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div> 

      {/* ============================================== */}
      {/* KHU VỰC 2: SẢN PHẨM CHĂM SÓC */}
      {/* ============================================== */}
      <section className="w-full bg-gray-100 py-16 px-4 sm:px-8 border-y border-gray-100 shadow-sm my-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-4 mb-10">
            <div className="w-1.5 h-8 bg-[#926533]"></div>
            <h2 className="text-2xl lg:text-3xl font-serif font-black uppercase tracking-widest text-gold-gradient">
              Sản Phẩm Chăm Sóc Tóc
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="flex items-center gap-4 group cursor-pointer bg-white p-4 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <div className="relative w-14 h-14 shrink-0 flex items-center justify-center">
                <div className="absolute inset-0 border-[1.5px] border-dashed border-gray-400 rounded-full transition-transform duration-1000 group-hover:rotate-[360deg]"></div>
                <div className="text-gray-700 transition-transform duration-500 group-hover:[transform:rotateX(360deg)]">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16,8 20,8 23,11 23,16 16,16 16,8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg>
                </div>
              </div>
              <div><h4 className="text-sm font-bold text-gray-900">Giao Hàng Hỏa Tốc</h4><p className="text-[11px] text-gray-500 mt-0.5 leading-relaxed">Nhận hàng nhanh chóng.</p></div>
            </div>
            <div className="flex items-center gap-4 group cursor-pointer bg-white p-4 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <div className="relative w-14 h-14 shrink-0 flex items-center justify-center">
                <div className="absolute inset-0 border-[1.5px] border-dashed border-gray-400 rounded-full transition-transform duration-1000 group-hover:rotate-[360deg]"></div>
                <div className="text-gray-700 transition-transform duration-500 group-hover:[transform:rotateX(360deg)]">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
                </div>
              </div>
              <div><h4 className="text-sm font-bold text-gray-900">Hoàn Tiền 100%</h4><p className="text-[11px] text-gray-500 mt-0.5 leading-relaxed">Nếu không đạt yêu cầu.</p></div>
            </div>
            <div className="flex items-center gap-4 group cursor-pointer bg-white p-4 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <div className="relative w-14 h-14 shrink-0 flex items-center justify-center">
                <div className="absolute inset-0 border-[1.5px] border-dashed border-gray-400 rounded-full transition-transform duration-1000 group-hover:rotate-[360deg]"></div>
                <div className="text-gray-700 transition-transform duration-500 group-hover:[transform:rotateX(360deg)]">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="16,3 21,3 21,8"></polyline><line x1="4" y1="14" x2="21" y2="3"></line><polyline points="8,21 3,21 3,16"></polyline><line x1="20" y1="10" x2="3" y2="21"></line></svg>
                </div>
              </div>
              <div><h4 className="text-sm font-bold text-gray-900">Chính Sách Đổi Trả</h4><p className="text-[11px] text-gray-500 mt-0.5 leading-relaxed">Đổi trả dễ dàng, nhanh chóng.</p></div>
            </div>
            <div className="flex items-center gap-4 group cursor-pointer bg-white p-4 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <div className="relative w-14 h-14 shrink-0 flex items-center justify-center">
                <div className="absolute inset-0 border-[1.5px] border-dashed border-gray-400 rounded-full transition-transform duration-1000 group-hover:rotate-[360deg]"></div>
                <div className="text-gray-700 transition-transform duration-500 group-hover:[transform:rotateX(360deg)]">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
                </div>
              </div>
              <div><h4 className="text-sm font-bold text-gray-900">Cam Kết Chính Hãng</h4><p className="text-[11px] text-gray-500 mt-0.5 leading-relaxed">100% chính hãng, rõ nguồn gốc.</p></div>
            </div>
          </div>

          <p className="text-sm text-gray-800 mb-10 pb-6 border-b border-red-300">
            Chúng tôi cam kết đảm bảo sức khỏe và vẻ đẹp tự nhiên của tóc bạn thông qua những sản phẩm chăm sóc tóc chất lượng cao và tiên tiến.
          </p>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {displayProducts.length > 0 ? (
              displayProducts.map((item: any) => (
                <Link key={item._id} to={`/products/${item._id}`} className="group flex flex-col bg-white border border-gray-100 p-4 sm:p-5 hover:shadow-xl transition-shadow duration-300 rounded-none">
                  <div className="aspect-square mb-4 sm:mb-6 flex items-center justify-center overflow-hidden bg-white p-2 sm:p-4 rounded-none">
                    <img src={item.image || 'https://via.placeholder.com/400x400?text=Product'} alt={item.name} className="w-[90%] h-[90%] object-contain group-hover:scale-105 transition-transform duration-500 mix-blend-multiply" />
                  </div>
                  <div className="flex flex-col flex-1">
                    <h3 className="text-xs sm:text-[13px] font-bold text-gray-800 leading-snug mb-2 sm:mb-3 group-hover:text-[#926533] transition-colors line-clamp-3">{item.name}</h3>
                    <p className="text-[13px] sm:text-[14px] font-bold text-[#926533] mt-auto tracking-wide">{item.price.toLocaleString()}vnđ</p>
                  </div>
                </Link>
              ))
            ) : (
              <div className="col-span-full text-center py-10 text-gray-500 font-medium bg-white border border-gray-100 rounded-none">Chưa có sản phẩm nào nổi bật.</div>
            )}
          </div>
        </div>
      </section>

      {/* HỘP 2: Bọc Stylist, Tin tức, Đối tác */}
      <div className="max-w-7xl mx-auto p-4 sm:p-8">
        
        {/* KHU VỰC 3: ĐỘI NGŨ STYLIST */}
        <section className="mb-24 max-w-6xl mx-auto border-t border-gray-200 pt-16">
          <div className="flex flex-col lg:flex-row gap-10 lg:gap-20 items-center">
            
            <div className="lg:w-1/2 grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 w-full">
              {displayStylists.length > 0 ? (
                displayStylists.map((item: any) => {
                  
                  const displayName = 
                    item.name || 
                    item.fullName || 
                    item.username || 
                    item.user?.username || 
                    item.user?.name || 
                    item.user?.fullName || 
                    item.userId?.username || 
                    item.userId?.fullName || 
                    'Stylist';

                  let avatarUrl = item.avatar || item.image || item.photo || item.imageUrl || item.thumbnail || item.user?.avatar || item.userId?.avatar;
                  if (avatarUrl && typeof avatarUrl === 'string') {
                    avatarUrl = avatarUrl.replace(/\\/g, '/');
                    if (!avatarUrl.startsWith('http') && !avatarUrl.startsWith('data:image')) {
                      const prefix = avatarUrl.startsWith('/') ? '' : '/';
                      avatarUrl = `http://localhost:5000${prefix}${avatarUrl}`;
                    }
                  }

                  return (
                    <div key={item._id} className="flex flex-col items-center group transition-transform duration-500 hover:-translate-y-2">
                      <div className="w-full aspect-[3/4] overflow-hidden bg-gray-100 mb-4 sm:mb-5 shadow-lg border-2 border-transparent group-hover:border-[#926533] transition-colors duration-300">
                        <img 
                          src={avatarUrl || 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&q=80&w=400'} 
                          alt={displayName} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                          onError={(e) => { e.currentTarget.src = 'https://placehold.co/400x500/f8fafc/64748b?text=No+Photo&font=Montserrat'; }}
                        />
                      </div>
                      <h3 className="font-bold text-[14px] sm:text-[17px] text-gray-900 mb-3 uppercase tracking-wide text-center px-1">{displayName}</h3>
                      
                      <Link 
                        to="/booking" 
                        className="btn-gold-gradient inline-flex items-center justify-center px-4 sm:px-5 py-2 rounded-full text-[10px] sm:text-[11px] uppercase font-bold tracking-widest shadow-md whitespace-nowrap"
                      >
                        Đặt lịch ngay
                      </Link>
                    </div>
                  );
                })
              ) : (
                <div className="col-span-full text-center py-10 text-gray-500 font-medium bg-gray-50 rounded-xl">Chưa có Stylist nào.</div>
              )}
            </div>

            <div className="lg:w-1/2 relative py-10 pl-4 lg:pl-10 text-center lg:text-left mt-6 lg:mt-0">
              <div className="absolute top-1/2 -translate-y-1/2 left-1/2 lg:left-0 -translate-x-1/2 lg:translate-x-0 text-[200px] sm:text-[250px] lg:text-[350px] font-serif text-gray-100/80 leading-none z-0 select-none pointer-events-none">S</div>
              <div className="relative z-10">
                <div className="flex items-center justify-center lg:justify-start gap-4 mb-6">
                  <div className="hidden lg:block w-1.5 h-8 bg-[#926533]"></div>
                  <h2 className="text-3xl lg:text-4xl font-serif font-black uppercase tracking-widest text-gold-gradient">
                    Stylist Của Chúng Tôi
                  </h2>
                </div>
                <p className="text-gray-600 mb-8 leading-relaxed font-medium text-justify lg:text-left">
                  Chúng tôi tự hào sở hữu một đội ngũ nghệ sĩ tóc tài năng và có kinh nghiệm. Với sự đam mê sáng tạo và kiến thức chuyên sâu về xu hướng làm đẹp, họ không chỉ biến ý tưởng của bạn thành hiện thực mà còn mang lại sự tự tin và phong cách mới cho vẻ ngoài của bạn.
                </p>

                <Link 
                  to="/stylists" 
                  className="btn-swipe-gold px-8 sm:px-10 py-3.5 font-bold text-xs uppercase tracking-widest inline-block shadow-md text-center"
                >
                  Xem Tất Cả
                </Link>
              </div>
            </div>

          </div>
        </section>

        {/* KHU VỰC 4: TIN TỨC & XU HƯỚNG TÓC */}
        <section className="mb-20 max-w-6xl mx-auto border-t border-gray-200 pt-16">
          <div className="flex flex-col sm:flex-row justify-between items-center sm:items-end mb-8 border-b-2 border-gray-100 pb-4">
            <div className="flex items-center gap-4">
              <div className="w-1.5 h-8 bg-[#926533] hidden sm:block"></div>
              <h1 className="text-2xl lg:text-3xl font-serif font-black uppercase tracking-widest text-gold-gradient">
                Tin Tức & Xu Hướng
              </h1>
            </div>
            <Link to="/news" className="text-sm font-bold text-[#557193] hover:text-[#0b2a4a] hover:underline mt-4 sm:mt-0">Xem tất cả bài viết ➔</Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {displayNews.length > 0 ? (
              displayNews.map((item: any) => {
                // 📍 ĐÃ SỬA: Sử dụng hàm mới để lấy đoạn trích dẫn sạch sẽ (cắt ở 100 ký tự)
                const excerpt = item.shortDescription || stripHtmlAndTruncate(item.content, 100);

                let thumbnail = item.image || item.imageUrl || item.thumbnail || item.thumb || item.picture || item.cover; 
                if (!thumbnail && item.content) {
                  const imgMatch = item.content.match(/<img[^>]+src=["']([^"']+)["']/i);
                  if (imgMatch && imgMatch[1]) thumbnail = imgMatch[1]; 
                }
                if (thumbnail && typeof thumbnail === 'string') {
                  thumbnail = thumbnail.replace(/\\/g, '/');
                  if (!thumbnail.startsWith('http') && !thumbnail.startsWith('data:image')) {
                    const prefix = thumbnail.startsWith('/') ? '' : '/';
                    thumbnail = `http://localhost:5000${prefix}${thumbnail}`;
                  }
                }
                if (!thumbnail || thumbnail === 'undefined' || thumbnail === 'null' || thumbnail.trim() === '') {
                  thumbnail = 'https://placehold.co/600x400/f8fafc/64748b?text=Chua+Co+Anh+Bia&font=Montserrat';
                }

                return (
                  <div key={item._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col group hover:shadow-lg transition-all duration-300">
                    <Link to={`/news/${item._id}`} className="block h-48 sm:h-52 overflow-hidden relative bg-gray-50 border-b border-gray-100">
                      <img src={thumbnail} alt={item.title || item.name || 'Tin tức'} onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = 'https://placehold.co/600x400/fee2e2/ef4444?text=Loi+Link+Anh&font=Montserrat'; }} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      <div className="absolute top-3 left-3 bg-[#926533] text-black text-[10px] font-bold px-3 py-1.5 rounded uppercase tracking-widest shadow-md">{item.category?.name || 'TIN TỨC'}</div>
                    </Link>
                    <div className="p-5 sm:p-6 flex flex-col flex-1">
                      <span className="text-xs text-gray-400 font-bold tracking-wider mb-2">{new Date(item.createdAt || Date.now()).toLocaleDateString('vi-VN')}</span>
                      <Link to={`/news/${item._id}`}>
                        <h3 className="text-base sm:text-lg font-black text-[#0b2a4a] mb-3 line-clamp-2 group-hover:text-[#926533] transition-colors">{item.title || item.name}</h3>
                      </Link>
                      
                      {/* 📍 ĐÃ SỬA: Hiển thị mô tả sạch mã HTML */}
                      <p className="text-[13px] sm:text-sm text-gray-500 line-clamp-3 mb-4">{excerpt}</p>
                      
                      <Link to={`/news/${item._id}`} className="mt-auto text-sm font-bold text-[#926533] hover:text-[#000] flex items-center gap-1 w-fit group/btn">Đọc tiếp <span className="group-hover/btn:translate-x-1 transition-transform">➔</span></Link>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="col-span-full text-center py-10 text-gray-500 font-medium bg-gray-50 rounded-xl border border-gray-200">Chưa có bài viết nào được đăng tải.</div>
            )}
          </div>
        </section>

        {/* KHU VỰC 5: ĐỐI TÁC */}
        <section className="mb-20 max-w-6xl mx-auto border-t border-gray-200 pt-16">
          <div className="flex flex-col mb-8 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-4 mb-4">
              <div className="w-1.5 h-8 bg-[#926533] hidden sm:block"></div>
              <h2 className="text-2xl lg:text-3xl font-serif font-black uppercase tracking-widest text-gold-gradient">
                Đối Tác
              </h2>
            </div>
            <p className="text-[13px] sm:text-sm text-gray-600 border-b border-gray-200 pb-6 leading-relaxed">
              Kết hợp với các đối tác lớn, uy tín, bao gồm các nhãn sản phẩm chất lượng được sử dụng trong quy trình các dịch vụ đang vận hành tại hệ thống salon.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
            {partnersData.map((partner, idx) => (
              <div key={idx} className="flex flex-col bg-white border border-gray-200 rounded-xl p-4 sm:p-6 hover:shadow-lg transition-shadow duration-300 group">
                <div className="aspect-[4/3] flex items-center justify-center mb-4 sm:mb-6 px-2 sm:px-4">
                  <img 
                    src={partner.logo} 
                    alt={partner.name} 
                    className="max-w-full max-h-[60px] sm:max-h-[80px] object-contain group-hover:scale-110 transition-transform duration-500"
                    onError={(e) => { e.currentTarget.src = 'https://placehold.co/200x100?text=No+Image'; }} 
                  />
                </div>
                <h4 className="font-bold text-[12px] sm:text-[13px] text-gray-900 uppercase tracking-widest mb-1.5 sm:mb-2 text-center">{partner.name}</h4>
                <p className="text-[10px] sm:text-[11px] text-gray-500 text-center leading-relaxed line-clamp-3">
                  {partner.desc}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}