import { useState } from 'react';
import { useSelector } from 'react-redux';
import { 
  useGetServiceReviewsQuery, 
  useEditServiceReviewMutation,
  useDeleteMyServiceReviewMutation
} from '../Api/serviceReviewApi';
import type { RootState } from '../App/store'; 

export default function ServiceReviews({ serviceId }: { serviceId: string }) {
  const { data: reviewData, isLoading } = useGetServiceReviewsQuery(serviceId);
  // Đã xóa Hook addReview vì giờ khách sẽ thêm ở trang Lịch sử (My Bookings)
  const [editReview] = useEditServiceReviewMutation();
  const [deleteMyReview] = useDeleteMyServiceReviewMutation();
  
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);
  const currentUser = useSelector((state: RootState) => state.auth.user); 
  
  // States cho Sửa
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState('');

  const reviews = reviewData?.data || [];

  const handleSaveEdit = async (reviewId: string) => {
    if (!editComment.trim()) return;
    try {
      await editReview({ id: reviewId, rating: editRating, comment: editComment }).unwrap();
      setEditingId(null);
    } catch (error: any) {
      alert(`❌ ${error?.data?.message || 'Lỗi khi lưu thay đổi!'}`);
    }
  };

  const handleDelete = async (reviewId: string) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa đánh giá này?')) {
      try {
        await deleteMyReview(reviewId).unwrap();
      } catch (error: any) {
        alert(`❌ ${error?.data?.message || 'Lỗi khi xóa đánh giá!'}`);
      }
    }
  };

  if (isLoading) return <p className="text-gray-500 animate-pulse mt-8">Đang tải đánh giá...</p>;

  const averageRating = reviews.length > 0 
    ? (reviews.reduce((sum: number, r: any) => sum + r.rating, 0) / reviews.length).toFixed(1) 
    : 0;

  return (
    <div className="mt-12 pt-8 border-t-2 border-gray-100">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-black text-gray-800">⭐ Đánh giá dịch vụ ({reviews.length})</h2>
        {reviews.length > 0 && (
          <div className="text-xl font-bold text-yellow-500 bg-yellow-50 px-4 py-2 rounded-xl border border-yellow-200 shadow-sm">
            {averageRating} / 5.0 ★
          </div>
        )}
      </div>

      {/* 📍 THÔNG BÁO THAY THẾ CHO FORM THÊM MỚI CŨ */}
      <div className="bg-blue-50 border border-blue-200 text-blue-800 p-5 rounded-2xl mb-8 flex items-start gap-3 shadow-sm">
        <span className="text-2xl">💡</span>
        <div>
          <p className="font-bold">Bạn muốn để lại đánh giá?</p>
          <p className="text-sm mt-1">Hệ thống của chúng tôi ghi nhận đánh giá gắn liền với từng Stylist để đảm bảo tính chân thực. Vui lòng trải nghiệm dịch vụ, sau đó truy cập phần <a href="/my-bookings" className="font-bold underline hover:text-blue-600">Lịch sử đặt lịch</a> để đánh giá tay nghề thợ nhé!</p>
        </div>
      </div>

      {/* BẢNG DANH SÁCH ĐÁNH GIÁ */}
      <div className="space-y-6">
        {reviews.length === 0 ? (
          <p className="text-gray-500 italic text-center py-8 bg-gray-50 rounded-xl border border-dashed border-gray-300">Chưa có đánh giá nào. Hãy trải nghiệm và chia sẻ nhé!</p>
        ) : (
          reviews.map((review: any) => {
            const myId = currentUser?._id || currentUser?.id || currentUser?.userId;
            const authorId = review.user?._id || review.user?.id || review.user;
            const isOwner = myId && authorId && (String(myId) === String(authorId));

            return (
              <div key={review._id} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex gap-4 hover:shadow-md transition-shadow">
                
                {/* Avatar người dùng */}
                <div className="w-12 h-12 bg-gradient-to-tr from-yellow-400 to-orange-500 rounded-full flex-shrink-0 flex items-center justify-center text-white font-bold shadow-sm uppercase text-xl">
                  {review.user?.name?.charAt(0) || 'U'}
                </div>
                
                <div className="flex-1">
                  <div className="flex flex-col sm:flex-row justify-between sm:items-start mb-2 gap-2">
                    <div>
                      <p className="font-bold text-gray-800">{review.user?.name || 'Khách'}</p>
                      
                      {/* 📍 MỚI: HIỂN THỊ TÊN THỢ (STYLIST) ĐƯỢC ĐÁNH GIÁ */}
                      {review.stylist && (
                        <p className="text-xs font-semibold text-blue-600 mt-0.5 bg-blue-50 w-fit px-2 py-0.5 rounded-md">
                          ✂️ Thực hiện bởi: {review.stylist.name}
                        </p>
                      )}
                      
                      <p className="text-[10px] text-gray-400 mt-1">{new Date(review.createdAt).toLocaleDateString('vi-VN')}</p>
                    </div>
                    
                    <div className="flex text-yellow-400 text-lg">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <span key={star} className={star <= review.rating ? "text-yellow-400" : "text-gray-200"}>★</span>
                      ))}
                    </div>
                  </div>

                  {editingId === review._id ? (
                    <div className="mt-3 bg-gray-50 p-4 rounded-xl border border-gray-200">
                      <div className="flex gap-1 mb-3">
                        <span className="text-sm font-medium text-gray-600 mr-2 self-center">Đổi số sao:</span>
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            type="button"
                            key={star}
                            onClick={() => setEditRating(star)}
                            className={`text-xl ${star <= editRating ? 'text-yellow-400' : 'text-gray-300'}`}
                          >★</button>
                        ))}
                      </div>
                      <textarea
                        value={editComment}
                        onChange={(e) => setEditComment(e.target.value)}
                        className="w-full p-3 rounded-lg border border-yellow-300 outline-none focus:ring-1 focus:ring-yellow-500 resize-none text-sm mb-3"
                        rows={2}
                      />
                      <div className="flex justify-end gap-2">
                        <button onClick={() => setEditingId(null)} className="text-xs font-bold text-gray-500 hover:text-gray-800 px-4 py-2 bg-gray-200 rounded-lg">Hủy</button>
                        <button onClick={() => handleSaveEdit(review._id)} className="text-xs font-bold text-white bg-yellow-500 hover:bg-yellow-600 px-4 py-2 rounded-lg">Lưu lại</button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="text-gray-700 text-sm leading-relaxed mt-2 bg-gray-50 p-3 rounded-xl">{review.comment}</p>
                      
                      {isOwner && (
                        <div className="flex gap-4 mt-3 text-xs font-bold">
                          <button 
                            onClick={() => {
                              setEditingId(review._id);
                              setEditRating(review.rating);
                              setEditComment(review.comment);
                            }} 
                            className="text-blue-500 hover:text-blue-700 flex items-center gap-1"
                          >
                            ✏️ Sửa
                          </button>
                          <button 
                            onClick={() => handleDelete(review._id)} 
                            className="text-red-500 hover:text-red-700 flex items-center gap-1"
                          >
                            🗑️ Xóa
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}