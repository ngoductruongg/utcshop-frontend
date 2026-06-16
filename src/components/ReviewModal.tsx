import { useState, useEffect } from 'react';

export default function ReviewModal({ 
  isOpen, 
  onClose, 
  onSubmit, 
  stylistName, 
  isSubmitting, 
  initialData // Nhận dữ liệu đánh giá cũ từ MyBookings truyền sang
}: any) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  // 📍 TỰ ĐỘNG ĐIỀN DỮ LIỆU CŨ KHI MỞ FORM SỬA
  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        // Đang ở chế độ Sửa -> Đổ sao và comment cũ vào
        setRating(initialData.rating);
        setComment(initialData.comment);
      } else {
        // Chế độ Thêm mới -> Xóa trắng form
        setRating(5);
        setComment('');
      }
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ rating, comment });
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden relative transform transition-all scale-100 opacity-100">
        
        {/* HEADER POPUP */}
        <div className="bg-[#0b2a4a] p-6 text-center relative overflow-hidden">
          {/* Nút X đóng popup */}
          <button 
            onClick={onClose} 
            className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-white/10 text-white/70 hover:bg-red-500 hover:text-white transition-colors"
          >
            ✕
          </button>
          
          <div className="w-12 h-12 bg-[#F5D580] rounded-full flex items-center justify-center text-2xl mx-auto mb-3 shadow-lg">
            {initialData ? '✏️' : '⭐'}
          </div>
          
          <h3 className="text-xl font-black text-[#F5D580] uppercase tracking-wider">
            {initialData ? 'Sửa Đánh Giá' : 'Đánh Giá Dịch Vụ'}
          </h3>
          <p className="text-white/80 text-sm mt-1.5 font-medium">
            Stylist thực hiện: <span className="font-bold text-white">{stylistName || 'Thợ của tiệm'}</span>
          </p>
        </div>

        {/* BODY POPUP */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8">
          
          {/* Chọn số sao */}
          <div className="mb-6 text-center">
            <p className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">
              Mức độ hài lòng của bạn
            </p>
            <div className="flex justify-center gap-2 sm:gap-3">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  onClick={() => setRating(star)}
                  className={`text-4xl sm:text-5xl transition-transform duration-200 hover:scale-110 active:scale-95 ${
                    star <= rating 
                      ? 'text-yellow-400 drop-shadow-[0_2px_4px_rgba(250,204,21,0.4)]' 
                      : 'text-gray-200 hover:text-yellow-200'
                  }`}
                >
                  ★
                </button>
              ))}
            </div>
            <p className="text-xs font-bold text-yellow-600 mt-3 bg-yellow-50 inline-block px-3 py-1 rounded-full border border-yellow-100">
              {rating === 1 && 'Rất tệ 😞'}
              {rating === 2 && 'Tệ 😕'}
              {rating === 3 && 'Bình thường 😐'}
              {rating === 4 && 'Tốt 🙂'}
              {rating === 5 && 'Tuyệt vời 😍'}
            </p>
          </div>

          {/* Ô nhập bình luận */}
          <div className="mb-8">
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
              Chia sẻ trải nghiệm (Tùy chọn)
            </label>
            <div className="relative">
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Dịch vụ làm bạn hài lòng chứ?..."
                rows={4}
                className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-4 outline-none transition-all focus:bg-white focus:border-[#0b2a4a] focus:ring-2 focus:ring-[#0b2a4a]/20 resize-none text-gray-700 font-medium text-sm"
              ></textarea>
            </div>
          </div>

          {/* 2 Nút bấm */}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3.5 rounded-xl font-black text-gray-500 bg-gray-100 hover:bg-gray-200 transition-colors uppercase tracking-widest text-xs"
            >
              HỦY BỎ
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 py-3.5 rounded-xl font-black text-[#0b2a4a] bg-[#F5D580] hover:bg-[#e5c570] transition-colors disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center gap-2 uppercase tracking-widest text-xs shadow-md"
            >
              {isSubmitting ? (
                <span className="animate-pulse">ĐANG LƯU...</span>
              ) : (
                initialData ? 'CẬP NHẬT' : 'GỬI ĐÁNH GIÁ'
              )}
            </button>
          </div>
        </form>
        
      </div>
    </div>
  );
}