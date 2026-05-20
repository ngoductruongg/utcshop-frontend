import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { 
  useGetMyBookingsQuery, 
  useCancelBookingMutation,
  useCreateReviewMutation 
} from '../../Api/bookingApi';
import type { RootState } from '../../App/store';
import ReviewModal from '../../components/ReviewModal';

const formatDateTime = (isoString: string) => {
  if (!isoString) return { date: '', time: '', timestamp: 0 };
  const dateObj = new Date(isoString);
  const time = dateObj.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  const date = dateObj.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  return { time, date, timestamp: dateObj.getTime() };
};

export default function MyBookings() {
  const { user } = useSelector((state: RootState) => state.auth);
  const userId = (user as any)?.id || (user as any)?._id;

  const { data, isLoading } = useGetMyBookingsQuery(userId, { skip: !userId });
  const [cancelBooking, { isLoading: isCanceling }] = useCancelBookingMutation();
  const [createReview, { isLoading: isSubmittingReview }] = useCreateReviewMutation();

  const myBookings = data?.data || [];

  // STATE QUẢN LÝ POPUP ĐÁNH GIÁ
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<{ id: string, stylistName: string } | null>(null);

  const handleCancel = async (bookingId: string) => {
    if (!window.confirm('Bạn có chắc chắn muốn hủy lịch hẹn này không?')) return;
    try {
      await cancelBooking(bookingId).unwrap();
      alert('✅ Hủy lịch thành công!');
    } catch (error) {
      alert('❌ Lỗi không thể hủy lịch. Vui lòng liên hệ Hotline.');
    }
  };

  // HÀM MỞ POPUP
  const openReviewModal = (bookingId: string, stylistName: string) => {
    setSelectedBooking({ id: bookingId, stylistName });
    setIsReviewModalOpen(true);
  };

  // HÀM SUBMIT DATA TỪ POPUP LÊN SERVER
  const handleReviewSubmit = async (reviewData: { rating: number; comment: string }) => {
    if (!selectedBooking || !userId) return;

    try {
      await createReview({
        bookingId: selectedBooking.id,
        userId: userId,
        rating: reviewData.rating,
        comment: reviewData.comment
      }).unwrap();
      
      alert('🎉 Cảm ơn bạn đã đánh giá! Hệ thống đã ghi nhận.');
      setIsReviewModalOpen(false); 
      setSelectedBooking(null);
    } catch (error: any) {
      alert(`❌ ${error?.data?.message || 'Lỗi khi gửi đánh giá!'}`);
    }
  };

  if (isLoading) {
    return <div className="min-h-[60vh] flex items-center justify-center text-[#926533] font-bold animate-pulse uppercase tracking-widest">⏳ Đang tải lịch sử đặt chỗ...</div>;
  }

  return (
    <div className="bg-gray-50 min-h-screen py-10 sm:py-16">
      
      {/* 📍 CSS TOÀN CỤC CHO TRANG NÀY */}
      <style>{`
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
        .btn-gold-gradient:hover { background: #000; color: #F5D580 !important; animation: none; }
        
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(15px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fadeIn 0.5s ease-out forwards;
        }
      `}</style>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* TIÊU ĐỀ TRANG */}
        <div className="mb-8 sm:mb-12 border-b-2 border-gray-200 pb-4 flex items-center gap-3">
          <span className="text-3xl sm:text-4xl">📜</span>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-black uppercase tracking-widest text-gold-gradient mt-1">
            Lịch Sử Đặt Chỗ
          </h1>
        </div>

        {myBookings.length === 0 ? (
          // ==========================================
          // TRẠNG THÁI: CHƯA CÓ LỊCH HẸN
          // ==========================================
          <div className="bg-white rounded-3xl p-12 text-center shadow-sm border border-gray-100 animate-fade-in">
            <div className="w-32 h-32 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="text-6xl opacity-50">✂️</span>
            </div>
            <p className="text-[#0b2a4a] font-black text-xl mb-2 uppercase tracking-wide">Bạn chưa có lịch hẹn nào!</p>
            <p className="text-gray-500 font-medium text-sm mb-8">Hãy đặt lịch ngay để trải nghiệm dịch vụ chăm sóc tóc đẳng cấp.</p>
            <Link to="/booking" className="btn-gold-gradient px-8 py-3.5 rounded-xl font-black uppercase tracking-widest text-xs inline-block shadow-md">
              Đặt Lịch Ngay
            </Link>
          </div>
        ) : (
          // ==========================================
          // TRẠNG THÁI: DANH SÁCH LỊCH HẸN
          // ==========================================
          <div className="grid gap-6">
            {myBookings.map((item: any, index: number) => {
              const { time, date, timestamp } = formatDateTime(item.startTime);
              const now = new Date().getTime();
              
              const isFuture = timestamp > now;
              const canCancel = (item.status === 'pending' || item.status === 'confirmed') && isFuture;
              const isCompleted = item.status === 'completed';
              const hasReviewed = item.isReviewed === true;

              // Tách ngày/tháng/năm để làm UI block Lịch lốc
              const [dayStr, monthStr, yearStr] = date ? date.split('/') : ['--', '--', '----'];

              return (
                <div 
                  key={item._id} 
                  className="bg-white rounded-3xl shadow-sm hover:shadow-lg hover:border-gray-300 border border-gray-100 p-4 sm:p-6 flex flex-col sm:flex-row gap-5 sm:gap-8 justify-between items-start sm:items-center transition-all duration-300 animate-fade-in group"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  
                  {/* CỘT TRÁI: THỜI GIAN + THÔNG TIN DỊCH VỤ */}
                  <div className="flex gap-5 items-center w-full sm:w-auto">
                    
                    {/* Block Lịch Lốc xịn xò */}
                    <div className="w-20 h-24 sm:w-24 sm:h-28 rounded-2xl bg-gradient-to-b from-[#0b2a4a] to-blue-900 border-2 border-white shadow-md flex flex-col items-center justify-center text-white shrink-0 overflow-hidden relative">
                      <div className="absolute top-0 inset-x-0 h-6 sm:h-8 bg-black/20 flex items-center justify-center">
                        <span className="text-[10px] sm:text-xs font-bold text-[#F5D580] tracking-widest">{time}</span>
                      </div>
                      <span className="font-black text-2xl sm:text-3xl mt-4 sm:mt-6 leading-none drop-shadow-md">{dayStr}</span>
                      <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest opacity-80 mt-1">Tháng {monthStr}</span>
                    </div>

                    {/* Chi tiết dịch vụ */}
                    <div className="flex-1">
                      <h3 className="font-black text-[#0b2a4a] text-lg sm:text-xl group-hover:text-[#926533] transition-colors line-clamp-2 leading-snug">
                        {item.service?.name || 'Dịch vụ Barber'}
                      </h3>
                      <div className="mt-3 flex items-center gap-2.5">
                        <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-gradient-to-tr from-gray-200 to-gray-300 flex items-center justify-center text-[10px] sm:text-[11px] text-[#0b2a4a] font-black uppercase shadow-sm border border-white">
                          {item.stylist?.name?.charAt(0) || 'S'}
                        </div>
                        <p className="text-xs sm:text-sm font-medium text-gray-500">
                          Stylist: <span className="text-[#0b2a4a] font-bold">{item.stylist?.name || 'Chưa phân công'}</span>
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* CỘT PHẢI: TRẠNG THÁI & HÀNH ĐỘNG */}
                  <div className="flex flex-col sm:items-end gap-3 w-full sm:w-auto border-t sm:border-t-0 pt-4 sm:pt-0 border-gray-100 mt-1 sm:mt-0">
                    
                    {/* Badge Trạng Thái */}
                    <span className={`px-4 py-1.5 rounded-lg text-[11px] sm:text-xs font-black uppercase tracking-widest w-fit border ${
                      item.status === 'pending' ? 'bg-yellow-50 text-yellow-600 border-yellow-200' :
                      item.status === 'confirmed' ? 'bg-blue-50 text-blue-600 border-blue-200' :
                      item.status === 'completed' ? 'bg-green-50 text-green-600 border-green-200' :
                      item.status === 'no-show' ? 'bg-gray-100 text-gray-600 border-gray-300' :
                      'bg-red-50 text-red-600 border-red-200' 
                    }`}>
                      {item.status === 'pending' ? '⏳ Đang chờ duyệt' :
                       item.status === 'confirmed' ? '✅ Đã xác nhận' :
                       item.status === 'completed' ? '🎉 Hoàn thành' :
                       item.status === 'no-show' ? '⚠️ Không đến' :
                       '❌ Đã hủy'}
                    </span>

                    {/* Nút Hủy (Chỉ hiện khi tương lai & chưa xong) */}
                    {canCancel && (
                      <button 
                        onClick={() => handleCancel(item._id)}
                        disabled={isCanceling}
                        className="text-[11px] sm:text-xs font-black uppercase tracking-widest text-red-500 hover:text-white hover:bg-red-500 px-4 py-2 rounded-xl transition-colors border border-red-200 hover:border-red-500 disabled:opacity-50 flex items-center justify-center gap-1 w-full sm:w-auto"
                      >
                        {isCanceling ? <span className="animate-pulse">ĐANG XỬ LÝ...</span> : 'HỦY LỊCH HẸN'}
                      </button>
                    )}

                    {/* Nút Đánh Giá (Chỉ hiện khi hoàn thành & chưa đánh giá) */}
                    {isCompleted && !hasReviewed && (
                      <button 
                        onClick={() => openReviewModal(item._id, item.stylist?.name || 'Thợ')}
                        className="btn-gold-gradient px-5 py-2.5 rounded-xl font-black uppercase tracking-widest text-[11px] sm:text-xs shadow-md transition-transform active:scale-95 w-full sm:w-auto flex items-center justify-center gap-1.5"
                      >
                        <span className="text-sm">⭐</span> Đánh Giá Ngay
                      </button>
                    )}

                    {/* Text Đã Đánh Giá */}
                    {isCompleted && hasReviewed && (
                      <span className="text-[11px] sm:text-xs font-black text-green-600 flex items-center gap-1.5 bg-green-50 px-3 py-1.5 rounded-lg border border-green-200">
                        <span className="text-sm">✔️</span> Đã nhận xét
                      </span>
                    )}
                  </div>
                  
                </div>
              );
            })}
          </div>
        )}

        {/* NHÚNG POPUP VÀO CUỐI TRANG */}
        <ReviewModal 
          isOpen={isReviewModalOpen}
          onClose={() => setIsReviewModalOpen(false)}
          onSubmit={handleReviewSubmit}
          stylistName={selectedBooking?.stylistName || ''}
          isSubmitting={isSubmittingReview}
        />

      </div>
    </div>
  );
}