import { useState } from 'react';
import Swal from 'sweetalert2';
import { useGetAllReviewsQuery, useDeleteReviewMutation } from '../../Api/reviewApi';

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' });
};

export default function ReviewManagement() {
  const { data: reviewData, isLoading, refetch } = useGetAllReviewsQuery();
  const [deleteReview] = useDeleteReviewMutation();
  const [searchTerm, setSearchTerm] = useState('');

  const reviews = reviewData?.data || reviewData || [];

  const filteredReviews = reviews.filter((r: any) =>
    (r.user?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (r.comment || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center text-[#926533] justify-center sm:justify-start">
        {[...Array(5)].map((_, index) => (
          <span key={index} className={index < rating ? "text-[#F5D580] text-base sm:text-lg" : "text-gray-200 text-base sm:text-lg"}>★</span>
        ))}
      </div>
    );
  };

  const handleDelete = (id: string) => {
    Swal.fire({
      title: 'Xóa đánh giá này?', text: "Đánh giá vi phạm sẽ bị xóa vĩnh viễn!", icon: 'warning', showCancelButton: true, confirmButtonColor: '#d33', cancelButtonColor: '#0b2a4a', confirmButtonText: 'Xóa', cancelButtonText: 'Hủy bỏ', customClass: { popup: 'rounded-2xl' }
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteReview(id).unwrap();
          refetch();
          Swal.fire({ icon: 'success', title: 'Đã xóa!', showConfirmButton: false, timer: 1500, customClass: { popup: 'rounded-2xl' } });
        } catch (error) {
          Swal.fire({ icon: 'error', title: 'Lỗi', text: 'Không thể xóa đánh giá lúc này!', confirmButtonColor: '#0b2a4a', customClass: { popup: 'rounded-2xl' } });
        }
      }
    });
  };

  if (isLoading) return <div className="min-h-[50vh] flex items-center justify-center font-bold text-[#0b2a4a] animate-pulse uppercase tracking-widest text-sm sm:text-base">⏳ Đang tải...</div>;

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#0b2a4a] uppercase tracking-widest border-l-4 border-[#926533] pl-3">Quản Lý Đánh Giá</h1>
        </div>
        <div className="flex items-center bg-white px-4 py-2.5 rounded-xl border border-gray-200 shadow-sm w-full sm:w-64">
          <span className="text-gray-400 mr-2">🔍</span>
          <input type="text" placeholder="Tìm theo tên KH, nội dung..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full bg-transparent outline-none text-sm font-medium text-[#0b2a4a]" />
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden relative">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-[#0b2a4a] text-white text-[10px] sm:text-xs uppercase tracking-widest">
                <th className="p-4 font-bold rounded-tl-2xl whitespace-nowrap min-w-[150px]">Khách Hàng</th>
                <th className="p-4 font-bold whitespace-nowrap min-w-[180px]">Dịch Vụ & Stylist</th>
                <th className="p-4 font-bold text-center whitespace-nowrap min-w-[120px]">Đánh Giá</th>
                <th className="p-4 font-bold w-1/3 min-w-[250px]">Nội Dung Bình Luận</th>
                <th className="p-4 font-bold whitespace-nowrap min-w-[120px]">Thời Gian</th>
                <th className="p-4 font-bold text-center rounded-tr-2xl whitespace-nowrap min-w-[100px]">Hành Động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
              {filteredReviews.length === 0 ? (
                <tr><td colSpan={6} className="p-10 text-center font-bold text-gray-400 text-sm">Chưa có đánh giá nào.</td></tr>
              ) : (
                filteredReviews.map((item: any) => (
                  <tr key={item._id} className="hover:bg-gray-50 transition-colors">
                    <td className="p-4 font-bold text-[#0b2a4a]">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-black border border-blue-100">{item.user?.name?.charAt(0) || 'U'}</div>
                        <span className="truncate max-w-[130px] block text-xs sm:text-sm">{item.user?.name || 'Khách ẩn danh'}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex flex-col gap-1.5">
                        <span className="bg-gray-100 text-[#0b2a4a] px-2.5 py-1 rounded-md text-[10px] sm:text-[11px] font-black uppercase tracking-wider border w-fit">{item.service?.name || 'Sản phẩm / Khác'}</span>
                        {item.stylist?.name && <span className="text-[11px] sm:text-xs text-[#926533] font-bold">✂️ Thợ: {item.stylist.name}</span>}
                      </div>
                    </td>
                    <td className="p-4">{renderStars(item.rating)}</td>
                    <td className="p-4"><p className="line-clamp-2 text-gray-600 font-medium text-xs sm:text-sm" title={item.comment}>{item.comment}</p></td>
                    <td className="p-4 text-[11px] sm:text-xs text-gray-500 font-medium whitespace-nowrap">{formatDate(item.createdAt)}</td>
                    <td className="p-4 text-center">
                      <button onClick={() => handleDelete(item._id)} className="p-2.5 sm:p-2 bg-red-50 text-red-500 hover:bg-red-500 hover:text-white rounded-lg border border-red-100">🗑️</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      <style>{`.custom-scrollbar::-webkit-scrollbar { height: 6px; } .custom-scrollbar::-webkit-scrollbar-track { background: #f1f5f9; border-radius: 8px; } .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 8px; }`}</style>
    </div>
  );
}