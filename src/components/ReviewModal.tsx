import { useState, useEffect } from 'react';

interface ReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { rating: number; comment: string }) => void;
  stylistName: string;
  isSubmitting: boolean;
}

export default function ReviewModal({ isOpen, onClose, onSubmit, stylistName, isSubmitting }: ReviewModalProps) {
  const [rating, setRating] = useState(5); // Mặc định 5 sao
  const [hover, setHover] = useState(0);   // Trạng thái khi di chuột qua sao
  const [comment, setComment] = useState('');

  // Reset form mỗi khi mở lại Modal
  useEffect(() => {
    if (isOpen) {
      setRating(5);
      setHover(0);
      setComment('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 z-[999] flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl animate-scale-in">
        
        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-yellow-100 text-yellow-600 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">
            ⭐
          </div>
          <h2 className="text-2xl font-black text-gray-800">Đánh giá dịch vụ</h2>
          <p className="text-gray-500 text-sm mt-1">
            Bạn thấy tay nghề của <span className="font-bold text-blue-600">{stylistName}</span> hôm nay thế nào?
          </p>
        </div>

        {/* 📍 KHU VỰC CHỌN SAO (Interactive Stars) */}
        <div className="flex justify-center gap-3 mb-8">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              className={`text-5xl transition-all duration-200 transform ${
                star <= (hover || rating) ? 'text-yellow-400 scale-110' : 'text-gray-200'
              } hover:scale-125`}
              onClick={() => setRating(star)}
              onMouseEnter={() => setHover(star)}
              onMouseLeave={() => setHover(0)}
            >
              ★
            </button>
          ))}
        </div>

        {/* Ô nhập bình luận */}
        <div className="mb-6">
          <label className="block text-sm font-bold text-gray-700 mb-2">Cảm nhận của bạn</label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Ví dụ: Thợ cắt rất tỉ mỉ, tư vấn nhiệt tình, không gian sạch sẽ..."
            className="w-full border-2 border-gray-100 rounded-2xl p-4 outline-none focus:border-yellow-400 focus:ring-0 transition-all min-h-[120px] text-sm bg-gray-50"
          />
        </div>

        {/* Nút thao tác */}
        <div className="flex gap-4">
          <button
            onClick={onClose}
            className="flex-1 py-3.5 font-bold text-gray-500 bg-gray-100 rounded-2xl hover:bg-gray-200 transition-colors"
            disabled={isSubmitting}
          >
            Để sau
          </button>
          <button
            onClick={() => onSubmit({ rating, comment })}
            disabled={isSubmitting}
            className="flex-1 py-3.5 font-black text-white bg-blue-600 rounded-2xl shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all disabled:bg-blue-300"
          >
            {isSubmitting ? 'ĐANG GỬI...' : 'GỬI ĐÁNH GIÁ'}
          </button>
        </div>
      </div>
    </div>
  );
}