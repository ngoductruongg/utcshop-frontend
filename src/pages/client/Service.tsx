import { Link } from 'react-router-dom';
import { useGetServicesQuery } from '../../Api/serviceApi';

export default function Services() {
  const { data: services, isLoading } = useGetServicesQuery();

  if (isLoading) {
    return <div className="py-20 text-center font-bold text-gray-500 animate-pulse">ĐANG TẢI DANH SÁCH DỊCH VỤ...</div>;
  }

  return (
    <div className="py-16 bg-[#fcfaf8] min-h-screen">
      
      {/* 📍 KHỐI STYLE: HIỆU ỨNG ÁNH SÁNG CHẠY CHO NÚT */}
      <style>
        {`
          @keyframes shine-rtl {
            0% { transform: translateX(200%) skewX(-20deg); }
            100% { transform: translateX(-200%) skewX(-20deg); }
          }
          .animate-shine {
            animation: shine-rtl 2.5s infinite linear;
          }
        `}
      </style>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* HEADER TRANG MANG PHONG CÁCH TẠP CHÍ */}
        <div className="flex flex-col items-center justify-center text-center mb-16 relative">
          {/* Chữ S in chìm siêu to đằng sau */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[150px] sm:text-[250px] font-serif text-gray-200/40 leading-none z-0 select-none pointer-events-none">
            S
          </div>
          
          <div className="relative z-10 flex flex-col items-center">
            <div className="w-1 h-12 bg-[#cca352] mb-4"></div>
            <h1 className="text-4xl sm:text-5xl font-serif font-black text-[#0b2a4a] uppercase tracking-widest drop-shadow-sm mb-4">
              Bảng Giá Dịch Vụ
            </h1>
            <p className="text-gray-600 font-medium max-w-2xl mx-auto text-sm sm:text-base">
              Trải nghiệm quy trình chăm sóc nam giới đẳng cấp với các sản phẩm cao cấp và đội ngũ Stylist chuyên nghiệp.
            </p>
          </div>
        </div>

        {/* DANH SÁCH DỊCH VỤ (GRID 3 CỘT CHO MÀN HÌNH LỚN) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-14">
          {services?.map((item: any) => (
            <div key={item._id} className="flex flex-col group">
              
              {/* ẢNH DỊCH VỤ: VIỀN ĐỎ ĐÔ ĐẶC TRƯNG */}
              <Link to={`/services/${item._id}`} className="block relative bg-white border-[6px] border-[#721515] p-1.5 mb-5 shadow-lg">
                <div className="relative overflow-hidden aspect-[3/4]">
                  <img 
                    src={item.image || 'https://via.placeholder.com/400x500?text=Barber+Service'} 
                    alt={item.name} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-in-out"
                  />
                  {/* Tag Thời gian nổi góc dưới */}
                  <div className="absolute bottom-6 right-0 bg-black/80 text-white text-xs px-3 py-1.5 uppercase font-bold tracking-widest">
                    ⏱ {item.duration || 45} Phút
                  </div>
                </div>
              </Link>

              {/* NỘI DUNG & NÚT ĐẶT LỊCH */}
              <div className="flex justify-between items-end px-1">
                <div className="flex-1 pr-2">
                  <Link to={`/services/${item._id}`}>
                    <h3 className="text-[17px] font-black text-gray-900 uppercase mb-1.5 hover:text-[#cca352] transition-colors line-clamp-2 leading-tight">
                      {item.name}
                    </h3>
                  </Link>
                  <p className="text-[13px] text-gray-500 mb-1 line-clamp-1">
                    {item.description || 'Quy trình phục vụ chuẩn mực.'}
                  </p>
                  <p className="text-[13px] text-gray-500">Giá từ: <span className="font-bold text-[#721515] text-[17px] ml-1">{item.price?.toLocaleString()}đ</span></p>
                </div>

                <div className="flex flex-col items-end shrink-0">
                  {/* 📍 NÚT VÀNG ĐỒNG ÁNH SÁNG CHẠY */}
                  <Link 
                    to={`/services/${item._id}`}
                    className="
                      relative overflow-hidden
                      inline-flex items-center justify-center
                      px-5 py-2.5 rounded-full
                      bg-gradient-to-r from-[#ebd197] via-[#d4af37] to-[#b38b22]
                      text-[#2d1a04] font-black text-[11px] uppercase tracking-wider
                      shadow-md hover:shadow-lg hover:-translate-y-0.5
                      transition-transform duration-300 whitespace-nowrap
                    "
                  >
                    <span className="relative z-10">Đặt Lịch Ngay</span>
                    <div className="absolute top-0 right-0 w-[40px] h-full bg-gradient-to-r from-transparent via-white/70 to-transparent pointer-events-none animate-shine"></div>
                  </Link>
                </div>
              </div>

            </div>
          ))}
        </div>

      </div>
    </div>
  );
}