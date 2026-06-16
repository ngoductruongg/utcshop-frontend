import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import Swal from 'sweetalert2'; 
import { 
  useGetMyBookingsQuery, 
  useCancelBookingMutation,
  useCreateReviewMutation // API thêm mới từ Booking
} from '../../Api/bookingApi';
import {
  useEditServiceReviewMutation,
  useDeleteMyServiceReviewMutation // API sửa/xóa chuẩn theo file ServiceReviews của bạn
} from '../../Api/serviceReviewApi';
import type { RootState } from '../../App/store';
import ReviewModal from '../../components/ReviewModal';

const formatDateTime = (isoString: string) => {
  if (!isoString) return { date: '', time: '', timestamp: 0 };
  const dateObj = new Date(isoString);
  const time = dateObj.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  const date = dateObj.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  return { time, date, timestamp: dateObj.getTime() };
};

// 📍 HÀM THẦN THÁNH: Tự động dò tìm ID bài đánh giá
const getReviewId = (item: any) => {
  if (!item) return null;
  if (item.review?._id) return item.review._id; // Nếu Backend populate review
  if (typeof item.review === 'string') return item.review; // Nếu review chỉ là chuỗi ID
  if (item.reviewId) return item.reviewId; // Nếu Backend đặt tên là reviewId
  return null;
};

export default function MyBookings() {
  const { user } = useSelector((state: RootState) => state.auth);
  const userId = (user as any)?.id || (user as any)?._id;

  const { data, isLoading } = useGetMyBookingsQuery(userId, { skip: !userId });
  const [cancelBooking, { isLoading: isCanceling }] = useCancelBookingMutation();
  
  const [createReview, { isLoading: isCreatingReview }] = useCreateReviewMutation();
  const [editServiceReview, { isLoading: isUpdatingReview }] = useEditServiceReviewMutation();
  const [deleteMyServiceReview] = useDeleteMyServiceReviewMutation();

  const myBookings = data?.data || [];

  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [reviewMode, setReviewMode] = useState<'create' | 'edit'>('create');
  const [existingReviewData, setExistingReviewData] = useState<{ rating: number, comment: string } | null>(null);

  const isSubmittingReview = isCreatingReview || isUpdatingReview;

  const handleCancel = async (bookingId: string) => {
    const confirm = await Swal.fire({
      title: 'Hủy lịch hẹn?',
      text: 'Bạn có chắc chắn muốn hủy lịch hẹn này không?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#9ca3af',
      confirmButtonText: 'Có, hủy lịch',
      cancelButtonText: 'Đóng',
      customClass: { popup: 'rounded-3xl' }
    });

    if (!confirm.isConfirmed) return;

    try {
      await cancelBooking(bookingId).unwrap();
      Swal.fire({ icon: 'success', title: 'Thành công!', text: '✅ Hủy lịch thành công!', timer: 2000, showConfirmButton: false });
    } catch (error) {
      Swal.fire({ icon: 'error', title: 'Thất bại', text: '❌ Lỗi không thể hủy lịch. Vui lòng liên hệ Hotline.', confirmButtonColor: '#0b2a4a' });
    }
  };

  const openReviewModal = (item: any) => {
    setSelectedItem(item);
    setReviewMode('create');
    setExistingReviewData(null);
    setIsReviewModalOpen(true);
  };

  const openEditReviewModal = (item: any) => {
    setSelectedItem(item);
    setReviewMode('edit');
    setExistingReviewData({ 
      rating: item.review?.rating || 5, 
      comment: item.review?.comment || '' 
    });
    setIsReviewModalOpen(true);
  };

  const handleDeleteReview = async (item: any) => {
    // Lấy chuẩn Review ID
    const reviewId = getReviewId(item);

    if (!reviewId) {
      Swal.fire({ icon: 'error', title: 'Lỗi Backend', text: 'Không tìm thấy ID bài đánh giá. Vui lòng kiểm tra lại API getMyBookings xem đã gửi kèm review ID chưa!' });
      return;
    }

    const confirm = await Swal.fire({
      title: 'Xóa đánh giá?',
      text: 'Hành động này không thể hoàn tác!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#9ca3af',
      confirmButtonText: 'Xóa ngay',
      cancelButtonText: 'Hủy',
      customClass: { popup: 'rounded-3xl' }
    });

    if (!confirm.isConfirmed) return;

    try {
      await deleteMyServiceReview(reviewId).unwrap();
      Swal.fire({ icon: 'success', title: 'Đã xóa!', text: 'Đánh giá của bạn đã được xóa bỏ.', timer: 1500, showConfirmButton: false });
    } catch (error: any) {
      Swal.fire({ icon: 'error', title: 'Lỗi', text: `❌ ${error?.data?.message || 'Không thể xóa đánh giá!'}`, confirmButtonColor: '#0b2a4a' });
    }
  };

  const handleReviewSubmit = async (reviewData: { rating: number; comment: string }) => {
    if (!selectedItem) return;

    try {
      if (reviewMode === 'create') {
        await createReview({
          bookingId: selectedItem._id,
          userId: userId,
          rating: reviewData.rating,
          comment: reviewData.comment
        }).unwrap();
        Swal.fire({ icon: 'success', title: 'Cảm ơn bạn!', text: '🎉 Hệ thống đã ghi nhận đánh giá.', timer: 2000, showConfirmButton: false });
      
      } else {
        // Lấy chuẩn Review ID
        const reviewId = getReviewId(selectedItem);
        
        if (!reviewId) {
          Swal.fire({ icon: 'error', title: 'Lỗi Backend', text: 'Không tìm thấy ID bài đánh giá. Vui lòng kiểm tra API getMyBookings!' });
          return;
        }

        await editServiceReview({
          id: reviewId,
          rating: reviewData.rating,
          comment: reviewData.comment
        }).unwrap();
        Swal.fire({ icon: 'success', title: 'Thành công!', text: '✏️ Đánh giá của bạn đã được cập nhật.', timer: 2000, showConfirmButton: false });
      }
      
      setIsReviewModalOpen(false); 
      setSelectedItem(null);
    } catch (error: any) {
      Swal.fire({ icon: 'error', title: 'Thất bại', text: `❌ ${error?.message || error?.data?.message || 'Lỗi khi gửi đánh giá!'}`, confirmButtonColor: '#0b2a4a' });
    }
  };

  if (isLoading) return <div className="min-h-[60vh] flex items-center justify-center text-[#926533] font-bold animate-pulse uppercase tracking-widest">⏳ Đang tải lịch sử đặt chỗ...</div>;

  return (
    <div className="bg-gray-50 min-h-screen py-10 sm:py-16">
      
      <style>{`
        @keyframes traky-gradient { 0% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } 100% { background-position: 0% 50%; } }
        .text-gold-gradient { background: linear-gradient(90deg, #926533 0%, #F5D580 50%, #926533 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; display: inline-block; }
        .btn-gold-gradient { background: linear-gradient(90deg, #926533 0%, #F5D580 50%, #926533 100%); background-size: 400% 400%; animation: traky-gradient 8s ease infinite; color: #000 !important; transition: all 0.3s ease; }
        .btn-gold-gradient:hover { background: #000; color: #F5D580 !important; animation: none; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(15px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fade-in { animation: fadeIn 0.5s ease-out forwards; }
      `}</style>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="mb-8 sm:mb-12 border-b-2 border-gray-200 pb-4 flex items-center gap-3">
          <span className="text-3xl sm:text-4xl">📜</span>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-black uppercase tracking-widest text-gold-gradient mt-1">Lịch Sử Đặt Chỗ</h1>
        </div>

        {myBookings.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center shadow-sm border border-gray-100 animate-fade-in">
            <p className="text-[#0b2a4a] font-black text-xl mb-2">Bạn chưa có lịch hẹn nào!</p>
          </div>
        ) : (
          <div className="grid gap-6">
            {myBookings.map((item: any, index: number) => {
              const { time, date, timestamp } = formatDateTime(item.startTime);
              const now = new Date().getTime();
              
              const isFuture = timestamp > now;
              const canCancel = (item.status === 'pending' || item.status === 'confirmed') && isFuture;
              const isCompleted = item.status === 'completed';
              const hasReviewed = item.isReviewed === true;

              const [dayStr, monthStr] = date ? date.split('/') : ['--', '--', '----'];

              return (
                <div key={item._id} className="bg-white rounded-3xl shadow-sm hover:shadow-lg hover:border-gray-300 border border-gray-100 p-4 sm:p-6 flex flex-col sm:flex-row gap-5 sm:gap-8 justify-between items-start sm:items-center transition-all duration-300 animate-fade-in group" style={{ animationDelay: `${index * 0.1}s` }}>
                  
                  <div className="flex gap-5 items-center w-full sm:w-auto">
                    <div className="w-20 h-24 sm:w-24 sm:h-28 rounded-2xl bg-gradient-to-b from-[#0b2a4a] to-blue-900 border-2 border-white shadow-md flex flex-col items-center justify-center text-white shrink-0 overflow-hidden relative">
                      <div className="absolute top-0 inset-x-0 h-6 sm:h-8 bg-black/20 flex items-center justify-center">
                        <span className="text-[10px] sm:text-xs font-bold text-[#F5D580] tracking-widest">{time}</span>
                      </div>
                      <span className="font-black text-2xl sm:text-3xl mt-4 sm:mt-6 leading-none drop-shadow-md">{dayStr}</span>
                      <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest opacity-80 mt-1">Tháng {monthStr}</span>
                    </div>

                    <div className="flex-1">
                      <h3 className="font-black text-[#0b2a4a] text-lg sm:text-xl group-hover:text-[#926533] transition-colors line-clamp-2 leading-snug">{item.service?.name || 'Dịch vụ Barber'}</h3>
                      <p className="text-xs sm:text-sm font-medium text-gray-500 mt-2">Stylist: <span className="text-[#0b2a4a] font-bold">{item.stylist?.name || 'Chưa phân công'}</span></p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:items-end gap-3 w-full sm:w-auto border-t sm:border-t-0 pt-4 sm:pt-0 border-gray-100 mt-1 sm:mt-0">
                    
                    <span className="px-4 py-1.5 rounded-lg text-[11px] sm:text-xs font-black uppercase tracking-widest w-fit border bg-gray-100 text-gray-800">
                      {item.status}
                    </span>

                    {canCancel && (
                      <button onClick={() => handleCancel(item._id)} disabled={isCanceling} className="text-[11px] sm:text-xs font-black uppercase tracking-widest text-red-500 hover:text-white hover:bg-red-500 px-4 py-2 rounded-xl border border-red-200">
                        {isCanceling ? 'ĐANG XỬ LÝ...' : 'HỦY LỊCH HẸN'}
                      </button>
                    )}

                    {isCompleted && !hasReviewed && (
                      <button onClick={() => openReviewModal(item)} className="btn-gold-gradient px-5 py-2.5 rounded-xl font-black uppercase tracking-widest text-[11px] sm:text-xs shadow-md">
                        ⭐ Đánh Giá Ngay
                      </button>
                    )}

                    {isCompleted && hasReviewed && (
                      <div className="flex flex-col gap-2 w-full sm:w-auto">
                        <span className="text-[11px] sm:text-xs font-black text-green-600 flex items-center justify-center gap-1.5 bg-green-50 px-3 py-1.5 rounded-lg border border-green-200 w-full sm:min-w-[140px]">
                          <span className="text-sm">✔️</span> Đã nhận xét
                        </span>
                        
                        <div className="flex gap-2 w-full mt-1">
                          <button onClick={() => openEditReviewModal(item)} className="flex-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-3 py-2 rounded-lg text-center shadow-sm">
                            Sửa
                          </button>
                          <button onClick={() => handleDeleteReview(item)} className="flex-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 px-3 py-2 rounded-lg text-center shadow-sm">
                            Xóa
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <ReviewModal 
          isOpen={isReviewModalOpen}
          onClose={() => setIsReviewModalOpen(false)}
          onSubmit={handleReviewSubmit}
          stylistName={selectedItem?.stylist?.name || ''}
          isSubmitting={isSubmittingReview}
          initialData={existingReviewData} 
        />

      </div>
    </div>
  );
}