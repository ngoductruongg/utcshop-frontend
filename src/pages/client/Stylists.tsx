import { useGetStylistsQuery } from '../../Api/stylistApi'; 
import { Link } from 'react-router-dom'; 

export default function Stylists() {
  // Kéo toàn bộ dữ liệu Stylist từ DB
  const { data: stylistData, isLoading } = useGetStylistsQuery(); 

  // Xử lý mảng dữ liệu trả về an toàn
  const stylistList = Array.isArray(stylistData) ? stylistData : (stylistData?.data || []);

  if (isLoading) {
    return (
      <div className="w-full h-[50vh] flex items-center justify-center">
        <p className="p-5 text-xl animate-pulse text-[#926533] font-bold tracking-widest uppercase">
          ⏳ Đang tải đội ngũ Stylist...
        </p>
      </div>
    );
  }

  return (
    <main className="w-full bg-gray-50 pb-24 min-h-screen">
      
      {/* 📍 KHỐI STYLE: Bê nguyên class nút bấm chảy vàng sang đây để chắc chắn nó hoạt động */}
      <style>
        {`
          @keyframes traky-gradient {
            0% { background-position: 0% 50%; }
            50% { background-position: 100% 50%; }
            100% { background-position: 0% 50%; }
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
        `}
      </style>

      

      {/* KHU VỰC GRID HIỂN THỊ STYLIST */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 mt-12">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-8">
          
          {stylistList.length > 0 ? (
            stylistList.map((item: any) => {
              
              // Xử lý tên cho an toàn với nhiều cấu trúc DB khác nhau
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

              // Xử lý Link ảnh cho an toàn
              let avatarUrl = item.avatar || item.image || item.photo || item.imageUrl || item.thumbnail || item.user?.avatar || item.userId?.avatar;
              if (avatarUrl && typeof avatarUrl === 'string') {
                avatarUrl = avatarUrl.replace(/\\/g, '/');
                if (!avatarUrl.startsWith('http') && !avatarUrl.startsWith('data:image')) {
                  const prefix = avatarUrl.startsWith('/') ? '' : '/';
                  avatarUrl = `http://localhost:5000${prefix}${avatarUrl}`;
                }
              }

              return (
                <div key={item._id} className="flex flex-col items-center group transition-transform duration-500 hover:-translate-y-2 bg-white p-3 sm:p-5 rounded-2xl shadow-sm border border-gray-100 hover:shadow-xl">
                  
                  {/* Khung chứa ảnh */}
                  <div className="w-full aspect-[3/4] overflow-hidden bg-gray-100 mb-4 sm:mb-5 shadow-inner border-2 border-transparent group-hover:border-[#926533] transition-colors duration-300">
                    <img 
                      src={avatarUrl || 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&q=80&w=400'} 
                      alt={displayName} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      onError={(e) => { e.currentTarget.src = 'https://placehold.co/400x500/f8fafc/64748b?text=No+Photo&font=Montserrat'; }}
                    />
                  </div>

                  {/* Tên Stylist */}
                  <h3 className="font-black text-[15px] sm:text-[18px] text-gray-900 mb-3 uppercase tracking-wider text-center px-1 line-clamp-1 group-hover:text-[#926533] transition-colors">
                    {displayName}
                  </h3>
                  
                  {/* 📍 NÚT ĐẶT LỊCH: Form dáng và hiệu ứng y hệt trang Home */}
                  <Link 
                    to="/booking" 
                    className="btn-gold-gradient mt-auto w-full sm:w-auto inline-flex items-center justify-center px-6 py-2.5 rounded-full text-[11px] sm:text-[12px] uppercase font-bold tracking-widest shadow-md whitespace-nowrap"
                  >
                    Đặt lịch ngay
                  </Link>
                  
                </div>
              );
            })
          ) : (
            <div className="col-span-full flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-dashed border-gray-300">
              <span className="text-4xl mb-4">✂️</span>
              <h3 className="text-xl font-bold text-gray-800 mb-2">Chưa có dữ liệu</h3>
              <p className="text-gray-500">Danh sách Stylist đang được hệ thống cập nhật.</p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}