import { useState } from 'react'; 
import { useParams, Link } from 'react-router-dom';
import { useGetServiceByIdQuery } from '../../Api/serviceApi';
import BookingModal from './BookingModal'; 
import ServiceReviews from '../../components/ServiceReviews'; 

export default function ServiceDetail() {
  const { id } = useParams(); 
  const { data: service, isLoading, isError } = useGetServiceByIdQuery(id!);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);

  if (isLoading) {
    return <div className="min-h-[60vh] flex items-center justify-center text-[#926533] font-bold animate-pulse uppercase tracking-widest">⏳ Đang tải thông tin dịch vụ...</div>;
  }
  
  if (isError || !service) {
    return <div className="min-h-[60vh] flex items-center justify-center text-red-500 font-bold uppercase tracking-widest">❌ Không tìm thấy dịch vụ này!</div>;
  }

  return (
    <div className="bg-gray-50 min-h-screen py-10 sm:py-16">
      
      {/* 📍 KHỐI STYLE CHO HIỆU ỨNG */}
      <style>
        {`
          @keyframes shine-rtl {
            0% { transform: translateX(200%) skewX(-20deg); }
            100% { transform: translateX(-200%) skewX(-20deg); }
          }
          .animate-shine {
            animation: shine-rtl 2.5s infinite linear;
          }
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(15px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .animate-fade-in {
            animation: fadeIn 0.5s ease-out forwards;
          }
          .text-gold-gradient {
            background: linear-gradient(90deg, #926533 0%, #F5D580 50%, #926533 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
            display: inline-block;
          }
        `}
      </style>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 animate-fade-in">
        
        {/* NÚT QUAY LẠI */}
        <Link 
          to="/services" 
          className="inline-flex items-center gap-2 text-gray-400 hover:text-[#0b2a4a] font-black text-xs uppercase tracking-widest mb-8 sm:mb-12 transition-colors"
        >
          <span className="text-lg leading-none">←</span> Trở về Bảng Giá
        </Link>

        {/* ========================================= */}
        {/* CHI TIẾT DỊCH VỤ */}
        {/* ========================================= */}
        <div className="bg-white rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-100 p-6 sm:p-10 lg:p-12 mb-16 relative overflow-hidden">
          
          <div className="flex flex-col lg:flex-row gap-10 lg:gap-16 items-center relative z-10">
            
            {/* CỘT TRÁI: ẢNH DỊCH VỤ */}
            <div className="w-full lg:w-1/2 relative group">
              <div className="absolute inset-0 bg-[#0b2a4a] rounded-3xl transform translate-x-3 translate-y-3 sm:translate-x-4 sm:translate-y-4 opacity-10"></div>
              <div className="relative z-10 bg-white rounded-3xl p-2 sm:p-3 shadow-md border border-gray-100">
                <div className="aspect-[4/5] relative overflow-hidden rounded-2xl bg-gray-50">
                  <img 
                    src={service.image || 'https://via.placeholder.com/600x800?text=Barber+Service'} 
                    alt={service.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-in-out"
                  />
                </div>
              </div>
            </div>

            {/* CỘT PHẢI: THÔNG TIN DỊCH VỤ */}
            <div className="w-full lg:w-1/2 relative flex flex-col justify-center">
              
              <div className="w-12 h-1.5 bg-gradient-to-r from-[#926533] to-[#F5D580] mb-6 rounded-full"></div>
              
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-black text-[#0b2a4a] uppercase tracking-wide leading-tight mb-6">
                {service.name}
              </h1>
              
              <div className="flex flex-wrap items-center gap-4 mb-8 pb-8 border-b border-gray-100">
                <span className="text-3xl sm:text-4xl font-black text-red-600 drop-shadow-sm">
                  {service.price.toLocaleString()}đ
                </span>
                <span className="bg-[#0b2a4a] text-[#F5D580] text-xs font-black px-4 py-2 rounded-lg uppercase tracking-widest shadow-md">
                  ⏱ {service.duration} Phút
                </span>
              </div>

              <div className="text-gray-600 space-y-4 mb-10 leading-relaxed">
                <p className="font-black text-[#0b2a4a] uppercase tracking-widest text-sm flex items-center gap-2">
                  <span className="text-[#926533]">◆</span> Thông tin dịch vụ
                </p>
                <p className="text-justify font-medium text-[15px] bg-gray-50 p-5 rounded-2xl border border-gray-100">
                  {service.description || "Dịch vụ cắt tóc, tạo kiểu đẳng cấp mang lại cho bạn vẻ ngoài nam tính và lịch lãm nhất. Được thực hiện bởi các Stylist chuyên nghiệp hàng đầu, sử dụng mỹ phẩm cao cấp nhập khẩu."}
                </p>
              </div>

              {/* 📍 NÚT ĐẶT LỊCH VÀNG ĐỒNG - CÓ ÁNH SÁNG CHẠY (Giữ đúng chuẩn CTA chính) */}
              <button 
                onClick={() => setIsBookingModalOpen(true)}
                className="
                  relative overflow-hidden w-full sm:w-fit
                  inline-flex items-center justify-center
                  px-10 py-4.5 rounded-xl
                  bg-gradient-to-r from-[#926533] via-[#F5D580] to-[#926533]
                  background-size-200
                  text-[#2d1a04] font-black text-[15px] uppercase tracking-widest
                  shadow-lg shadow-[#926533]/30 hover:shadow-xl hover:-translate-y-1
                  transition-all duration-300
                "
                style={{ backgroundSize: '200% auto' }}
              >
                <span className="relative z-10 flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                  Đặt Lịch Ngay
                </span>
                {/* Vệt sáng */}
                <div className="absolute top-0 right-0 w-[60px] h-full bg-gradient-to-r from-transparent via-white/80 to-transparent pointer-events-none animate-shine"></div>
              </button>

            </div>
          </div>
        </div>

        {/* ========================================= */}
        {/* KHU VỰC ĐÁNH GIÁ (REVIEW) */}
        {/* ========================================= */}
        <div className="mt-12">
          <h2 className="text-2xl font-black text-[#0b2a4a] uppercase tracking-widest mb-6 flex items-center gap-3">
            <span className="text-[#926533]">★</span> Đánh giá từ khách hàng
          </h2>
          <ServiceReviews serviceId={service._id} />
        </div>

      </div>

      {/* COMPONENT MODAL */}
      {service && (
        <BookingModal 
          isOpen={isBookingModalOpen} 
          onClose={() => setIsBookingModalOpen(false)}
          serviceId={service._id}
          serviceName={service.name}
        />
      )}
    </div>
  );
}