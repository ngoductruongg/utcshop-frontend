import { useState } from 'react'; 
import Swal from 'sweetalert2';
import { useGetAllCommentsQuery, useDeleteCommentByAdminMutation } from '../../Api/commentApi';

// Hàm format ngày tháng chuẩn Việt Nam
const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('vi-VN', {
    hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric'
  });
};

export default function CommentManagement() {
  const { data: commentData, isLoading } = useGetAllCommentsQuery();
  const [deleteComment, { isLoading: isDeleting }] = useDeleteCommentByAdminMutation();

  const [searchTerm, setSearchTerm] = useState('');

  if (isLoading) return <div className="min-h-[50vh] flex items-center justify-center font-bold text-[#0b2a4a] animate-pulse uppercase tracking-widest text-sm sm:text-base">⏳ Đang tải dữ liệu bình luận...</div>;

  const comments = commentData?.data || [];

  // Lọc dữ liệu
  const filteredComments = comments.filter((comment: any) => {
    const keyword = searchTerm.toLowerCase().trim();
    if (!keyword) return true; 

    const contentText = comment.content?.toLowerCase() || '';
    const userName = comment.user?.name?.toLowerCase() || '';
    const productName = comment.product?.name?.toLowerCase() || '';

    return contentText.includes(keyword) || userName.includes(keyword) || productName.includes(keyword);
  });

  // XỬ LÝ XÓA VỚI SWEETALERT2
  const handleDelete = (id: string) => {
    Swal.fire({
      title: 'Xóa bình luận này?',
      text: "Bình luận sẽ bị xóa vĩnh viễn khỏi hệ thống!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#0b2a4a',
      confirmButtonText: 'Xóa vĩnh viễn',
      cancelButtonText: 'Hủy bỏ',
      customClass: { popup: 'rounded-2xl' }
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteComment(id).unwrap();
          Swal.fire({
            icon: 'success',
            title: 'Đã xóa!',
            text: 'Bình luận đã được xóa thành công.',
            timer: 1500,
            showConfirmButton: false,
            customClass: { popup: 'rounded-2xl' }
          });
        } catch (error) {
          Swal.fire({
            icon: 'error',
            title: 'Lỗi',
            text: 'Không thể xóa bình luận lúc này!',
            confirmButtonColor: '#0b2a4a',
            customClass: { popup: 'rounded-2xl' }
          });
        }
      }
    });
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      
      {/* TIÊU ĐỀ & THANH TÌM KIẾM */}
      <div className="mb-6 sm:mb-8 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#0b2a4a] uppercase tracking-widest border-l-4 border-[#926533] pl-3">
            Quản Lý Bình Luận
          </h1>
          <p className="text-gray-500 text-xs sm:text-sm mt-1.5 font-medium pl-1">Kiểm duyệt và hỗ trợ giải đáp khách hàng</p>
        </div>
        
        {/* Thanh tìm kiếm Xịn Xò */}
        <div className="relative w-full lg:w-96">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          </div>
          <input
            type="text"
            placeholder="Tìm theo nội dung, tên khách, sản phẩm..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-11 pr-10 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0b2a4a]/20 focus:border-[#0b2a4a] transition-all shadow-sm text-sm font-medium text-[#0b2a4a]"
          />
          {searchTerm && (
            <button 
              onClick={() => setSearchTerm('')}
              className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-red-500 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
          )}
        </div>
      </div>

      {/* BẢNG DỮ LIỆU */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden relative">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead>
              <tr className="bg-[#0b2a4a] text-white text-[10px] sm:text-xs uppercase tracking-widest">
                <th className="p-4 font-bold rounded-tl-2xl whitespace-nowrap min-w-[200px]">Khách hàng / Thời gian</th>
                <th className="p-4 font-bold whitespace-nowrap min-w-[250px]">Sản phẩm</th>
                <th className="p-4 font-bold w-1/2 min-w-[300px]">Nội dung bình luận</th>
                <th className="p-4 font-bold text-center rounded-tr-2xl whitespace-nowrap min-w-[100px]">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
              
              {filteredComments.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-16 text-center">
                    <p className="text-4xl mb-4 opacity-50">📭</p>
                    <p className="text-gray-500 font-bold text-sm">
                      {searchTerm ? `Không tìm thấy bình luận nào chứa từ khóa "${searchTerm}"` : 'Chưa có bình luận nào trong hệ thống!'}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredComments.map((comment: any) => (
                  <tr key={comment._id} className="hover:bg-gray-50 transition-colors">
                    
                    {/* Cột Khách Hàng */}
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-black flex-shrink-0 border border-blue-100">
                          {comment.user?.name?.charAt(0) || 'U'}
                        </div>
                        <div>
                          <p className="font-bold text-[#0b2a4a] text-xs sm:text-sm truncate max-w-[150px]">
                            {comment.user?.name || 'Tài khoản đã xóa'}
                          </p>
                          <p className="text-[10px] sm:text-xs text-gray-400 mt-0.5 font-medium whitespace-nowrap">
                            {formatDate(comment.createdAt)}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Cột Sản Phẩm */}
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <img 
                          src={comment.product?.image || 'https://via.placeholder.com/40'} 
                          alt="product" 
                          className="w-10 h-10 object-cover rounded-lg border border-gray-200 flex-shrink-0 shadow-sm"
                        />
                        <p className="font-bold text-[#926533] text-xs sm:text-sm line-clamp-2" title={comment.product?.name}>
                          {comment.product?.name || 'Sản phẩm đã bị xóa'}
                        </p>
                      </div>
                    </td>

                    {/* Cột Nội Dung */}
                    <td className="p-4">
                      <p className="text-gray-600 font-medium text-xs sm:text-sm bg-gray-50 p-3 rounded-xl border border-gray-100 italic relative">
                        <span className="absolute -top-2 -left-1 text-gray-300 text-xl font-serif">"</span>
                        {comment.content}
                        <span className="absolute -bottom-3 -right-1 text-gray-300 text-xl font-serif">"</span>
                      </p>
                    </td>

                    {/* Cột Hành Động */}
                    <td className="p-4 text-center">
                      <button 
                        onClick={() => handleDelete(comment._id)}
                        disabled={isDeleting}
                        title="Xóa bình luận này"
                        className="p-2.5 sm:p-2 bg-red-50 text-red-500 hover:bg-red-500 hover:text-white rounded-lg transition-colors border border-red-100 inline-flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                         <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                      </button>
                    </td>
                    
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* STYLE CSS CHO THANH CUỘN */}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { height: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #f1f5f9; border-radius: 8px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 8px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
      `}</style>
    </div>
  );
}