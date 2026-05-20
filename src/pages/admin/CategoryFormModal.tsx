import { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import { useAddCategoryMutation, useUpdateCategoryMutation } from '../../Api/categoryApi';

export default function CategoryFormModal({ isOpen, onClose, initialData }: any) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  
  const [addCategory, { isLoading: isAdding }] = useAddCategoryMutation();
  const [updateCategory, { isLoading: isUpdating }] = useUpdateCategoryMutation();

  useEffect(() => {
    if (isOpen && initialData) {
      setName(initialData.name);
      setDescription(initialData.description || '');
    } else if (isOpen && !initialData) {
      setName(''); setDescription('');
    }
  }, [isOpen, initialData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const dataToSubmit = { name, description }; 

      if (initialData) {
        await updateCategory({ id: initialData._id, data: dataToSubmit }).unwrap();
        Swal.fire({
          toast: true, position: 'top-end', icon: 'success',
          title: 'Đã cập nhật danh mục!', showConfirmButton: false, timer: 1500
        });
      } else {
        await addCategory(dataToSubmit).unwrap();
        Swal.fire({
          toast: true, position: 'top-end', icon: 'success',
          title: 'Thêm danh mục thành công!', showConfirmButton: false, timer: 1500
        });
      }
      onClose();
    } catch (error) {
      Swal.fire({
        icon: 'error', title: 'Lỗi!', text: 'Xử lý thất bại (Có thể do trùng tên).',
        customClass: { popup: 'rounded-3xl' }, confirmButtonColor: '#0b2a4a'
      });
    }
  };

  const isLoading = isAdding || isUpdating;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-[#0b2a4a]/60 z-[60] flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl shadow-[#0b2a4a]/20 w-full max-w-md overflow-hidden border border-gray-100 flex flex-col relative">
        
        {/* HEADER */}
        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-white">
          <div>
            <h2 className="text-xl font-black text-[#0b2a4a] uppercase tracking-widest flex items-center gap-2 border-l-4 border-[#0b2a4a] pl-3">
              {initialData ? 'Sửa Danh Mục' : 'Thêm Danh Mục'}
            </h2>
            <p className="text-[11px] text-gray-500 font-medium mt-1 pl-4 uppercase tracking-wider">
              {initialData ? 'Chỉnh sửa thông tin phân loại' : 'Tạo mới một phân loại'}
            </p>
          </div>
          <button 
            onClick={onClose} 
            className="w-8 h-8 rounded-full bg-gray-50 text-gray-400 hover:text-red-500 hover:bg-red-50 flex items-center justify-center text-xl font-bold transition-colors"
          >
            &times;
          </button>
        </div>

        {/* BODY FORM */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
              Tên danh mục <span className="text-red-500">*</span>
            </label>
            <input 
              required 
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#0b2a4a]/20 focus:border-[#0b2a4a] transition-all text-sm font-bold text-[#0b2a4a] outline-none" 
              placeholder="VD: Sản phẩm Sáp vuốt..."
            />
          </div>
          
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
              Mô tả chi tiết
            </label>
            <textarea 
              value={description} 
              onChange={(e) => setDescription(e.target.value)} 
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#0b2a4a]/20 focus:border-[#0b2a4a] transition-all text-sm font-medium text-gray-700 outline-none resize-none custom-scrollbar" 
              rows={3}
              placeholder="Ghi chú thêm về danh mục này..."
            ></textarea>
          </div>
          
          {/* FOOTER */}
          <div className="flex justify-end gap-3 pt-4">
            <button 
              type="button" 
              onClick={onClose} 
              className="px-5 py-2.5 rounded-xl font-bold text-gray-500 bg-gray-50 hover:bg-gray-100 border border-gray-200 transition-colors uppercase tracking-wider text-[11px]"
            >
              Hủy
            </button>
            <button 
              type="submit" 
              disabled={isLoading} 
              className="px-6 py-2.5 rounded-xl font-black text-white bg-[#0b2a4a] hover:bg-[#081e36] disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md flex items-center justify-center gap-2 uppercase tracking-widest text-[11px]"
            >
              {isLoading ? '⏳ Đang lưu...' : '💾 Lưu'}
            </button>
          </div>
        </form>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.95) translateY(10px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        .animate-fade-in {
          animation: fadeIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 8px; }
      `}</style>
    </div>
  );
}