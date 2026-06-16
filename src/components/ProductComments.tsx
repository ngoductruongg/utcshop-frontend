
import { useState } from 'react';
import { useSelector } from 'react-redux';
import Swal from 'sweetalert2'; // 📍 BỔ SUNG: Import SweetAlert2
import { 
  useGetCommentsQuery, 
  useAddCommentMutation,
  useEditCommentMutation,
  useDeleteMyCommentMutation
} from '../Api/commentApi';
import type { RootState } from '../App/store'; 

export default function ProductComments({ productId }: { productId: string }) {
  const { data: commentData, isLoading } = useGetCommentsQuery(productId);
  const [addComment, { isLoading: isSubmitting }] = useAddCommentMutation();
  const [editComment] = useEditCommentMutation();
  const [deleteMyComment] = useDeleteMyCommentMutation();
  
  // Lấy trạng thái đăng nhập và thông tin User hiện tại
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);
  const currentUser = useSelector((state: RootState) => state.auth.user); 

  const [content, setContent] = useState('');
  
  // States dùng cho chức năng Sửa bình luận
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');

  const comments = commentData?.data || [];

  // ==========================================
  // Hàm Gửi bình luận mới
  // ==========================================
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) {
      // 📍 SỬA: Thay alert bằng Swal cho cảnh báo nhập rỗng
      Swal.fire({
        icon: 'warning',
        title: 'Cảnh báo',
        text: 'Vui lòng nhập nội dung bình luận!',
        confirmButtonColor: '#2563eb'
      });
      return;
    }

    try {
      await addComment({ productId, content }).unwrap();
      setContent('');
      // Thêm thông báo thành công cho mượt mà
      Swal.fire({ icon: 'success', title: 'Thành công', text: 'Bình luận của bạn đã được đăng!', timer: 1500, showConfirmButton: false });
    } catch (error: any) {
      // 📍 SỬA: Thay alert báo lỗi bằng Swal
      Swal.fire({
        icon: 'error',
        title: 'Thất bại',
        text: `❌ ${error?.data?.message || 'Lỗi khi gửi bình luận!'}`,
        confirmButtonColor: '#2563eb'
      });
    }
  };

  // ==========================================
  // Hàm Lưu bình luận đã sửa
  // ==========================================
  const handleSaveEdit = async (commentId: string) => {
    // 📍 SỬA: Bắt lỗi nếu nội dung sửa bị để trống
    if (!editContent.trim()) {
      Swal.fire({
        icon: 'warning',
        title: 'Không thể lưu',
        text: 'Nội dung bình luận không được để trống!',
        confirmButtonColor: '#2563eb'
      });
      return;
    }

    try {
      await editComment({ id: commentId, content: editContent }).unwrap();
      setEditingId(null); // Tắt chế độ sửa
      Swal.fire({ icon: 'success', title: 'Thành công', text: 'Đã cập nhật bình luận!', timer: 1500, showConfirmButton: false });
    } catch (error: any) {
      Swal.fire({
        icon: 'error',
        title: 'Thất bại',
        text: `❌ ${error?.data?.message || 'Lỗi khi sửa bình luận!'}`,
        confirmButtonColor: '#2563eb'
      });
    }
  };

  // ==========================================
  // Hàm Xóa bình luận
  // ==========================================
  const handleDelete = async (commentId: string) => {
    // 📍 SỬA: Thay window.confirm bằng Swal
    const confirm = await Swal.fire({
      title: 'Xóa bình luận?',
      text: 'Bạn có chắc chắn muốn xóa bình luận này không?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#9ca3af',
      confirmButtonText: 'Có, xóa ngay',
      cancelButtonText: 'Hủy',
      customClass: { popup: 'rounded-2xl' }
    });

    if (confirm.isConfirmed) {
      try {
        await deleteMyComment(commentId).unwrap();
        Swal.fire({ icon: 'success', title: 'Đã xóa!', text: 'Bình luận đã được xóa bỏ.', timer: 1500, showConfirmButton: false });
      } catch (error: any) {
        Swal.fire({
          icon: 'error',
          title: 'Lỗi',
          text: `❌ ${error?.data?.message || 'Lỗi khi xóa bình luận!'}`,
          confirmButtonColor: '#2563eb'
        });
      }
    }
  };

  if (isLoading) return <p className="text-gray-500 animate-pulse mt-8">Đang tải bình luận...</p>;

  return (
    <div className="mt-12 pt-8 border-t-2 border-gray-100">
      <h2 className="text-2xl font-black text-gray-800 mb-8">💬 Bình luận sản phẩm ({comments.length})</h2>

      {isAuthenticated ? (
        <form onSubmit={handleSubmit} className="mb-8 flex gap-4 items-start">
          <div className="w-12 h-12 bg-gray-200 rounded-full flex-shrink-0 flex items-center justify-center text-gray-500 font-bold text-xl uppercase">
             {currentUser?.name?.charAt(0) || 'U'}
          </div>
          <div className="flex-1">
            <textarea
              rows={2}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Nhập bình luận của bạn về sản phẩm này..."
              className="w-full p-4 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
            <div className="flex justify-end mt-2">
              <button 
                type="submit" 
                disabled={isSubmitting}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg transition disabled:bg-gray-400"
              >
                {isSubmitting ? 'Đang gửi...' : 'Gửi bình luận'}
              </button>
            </div>
          </div>
        </form>
      ) : (
        <div className="bg-blue-50 text-blue-800 p-4 rounded-xl mb-8 border border-blue-200 text-center font-medium">
          Vui lòng <a href="/login" className="underline font-bold">Đăng nhập</a> để tham gia bình luận!
        </div>
      )}

      <div className="space-y-6">
        {comments.length === 0 ? (
          <p className="text-gray-500 italic text-center py-6 bg-gray-50 rounded-xl">Chưa có bình luận nào.</p>
        ) : (
          comments.map((comment: any) => {
            const myId = currentUser?._id || currentUser?.id || currentUser?.userId;
            const authorId = comment.user?._id || comment.user?.id || comment.user;
            const isOwner = myId && authorId && (String(myId) === String(authorId));

            return (
              <div key={comment._id} className="flex gap-4">
                <div className="w-10 h-10 bg-gradient-to-tr from-blue-400 to-purple-500 rounded-full flex-shrink-0 flex items-center justify-center text-white font-bold shadow-sm uppercase">
                  {comment.user?.name?.charAt(0) || 'U'}
                </div>
                
                <div className="flex-1 bg-gray-50 p-4 rounded-2xl rounded-tl-none border border-gray-100">
                  <div className="flex justify-between items-baseline mb-1">
                    <p className="font-bold text-gray-800">{comment.user?.name || 'Khách'}</p>
                    <p className="text-xs text-gray-400">{new Date(comment.createdAt).toLocaleString('vi-VN')}</p>
                  </div>

                  {/* Nếu đang bật chế độ SỬA cho bình luận này */}
                  {editingId === comment._id ? (
                    <div className="mt-2">
                      <textarea
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        className="w-full p-3 rounded-lg border border-blue-300 outline-none focus:ring-1 focus:ring-blue-500 resize-none text-sm"
                        rows={2}
                      />
                      <div className="flex justify-end gap-2 mt-2">
                        <button onClick={() => setEditingId(null)} className="text-xs font-bold text-gray-500 hover:text-gray-800 px-3 py-1.5 bg-gray-200 rounded-md">Hủy</button>
                        <button onClick={() => handleSaveEdit(comment._id)} className="text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 px-3 py-1.5 rounded-md">Lưu</button>
                      </div>
                    </div>
                  ) : (
                    <>
                      {/* Hiển thị nội dung bình thường */}
                      <p className="text-gray-700 whitespace-pre-wrap">{comment.content}</p>
                      
                      {/* Hiển thị nút Sửa/Xóa nếu là chủ nhân */}
                      {isOwner && (
                        <div className="flex gap-3 justify-end mt-2 text-xs font-bold">
                          <button 
                            onClick={() => {
                              setEditingId(comment._id);
                              setEditContent(comment.content);
                            }} 
                            className="text-blue-500 hover:underline"
                          >
                            Chỉnh sửa
                          </button>
                          <button 
                            onClick={() => handleDelete(comment._id)} 
                            className="text-red-500 hover:underline"
                          >
                            Xóa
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