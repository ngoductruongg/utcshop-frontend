import { useState } from 'react';
import Swal from 'sweetalert2';
import { useGetCategoriesQuery, useDeleteCategoryMutation } from '../../Api/categoryApi';
import CategoryFormModal from './CategoryFormModal';

export default function ManageCategories() {
  const { data: categories, isLoading } = useGetCategoriesQuery();
  const [deleteCategory] = useDeleteCategoryMutation();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredCategories = categories?.filter((cat: any) => 
    cat.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = async (id: string, name: string) => {
    Swal.fire({
      title: `Xóa danh mục "${name}"?`, text: "Hành động này không thể hoàn tác!", icon: 'warning', showCancelButton: true, confirmButtonColor: '#d33', cancelButtonColor: '#0b2a4a', confirmButtonText: 'Xóa vĩnh viễn', cancelButtonText: 'Hủy bỏ', customClass: { popup: 'rounded-2xl' }
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteCategory(id).unwrap();
          Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'Đã xóa danh mục!', showConfirmButton: false, timer: 1500 });
        } catch (error) {
          Swal.fire({ icon: 'error', title: 'Lỗi', text: 'Xóa thất bại. Vui lòng thử lại!', confirmButtonColor: '#0b2a4a', customClass: { popup: 'rounded-2xl' } });
        }
      }
    });
  };

  if (isLoading) return <div className="min-h-[50vh] flex items-center justify-center font-bold text-[#0b2a4a] animate-pulse uppercase tracking-widest text-sm sm:text-base">⏳ Đang tải danh mục...</div>;

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#0b2a4a] uppercase tracking-widest border-l-4 border-[#926533] pl-3">Quản Lý Danh Mục</h1>
          <p className="text-gray-500 text-xs sm:text-sm mt-1.5 font-medium pl-1">Phân loại sản phẩm để khách hàng dễ dàng tìm kiếm</p>
        </div>
        
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="flex items-center bg-white px-4 py-2.5 rounded-xl border border-gray-200 shadow-sm focus-within:ring-2 focus-within:ring-[#0b2a4a]/20 w-full sm:w-48">
            <span className="text-gray-400 mr-2">🔍</span>
            <input type="text" placeholder="Tìm tên..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full bg-transparent outline-none text-sm font-medium text-[#0b2a4a]" />
          </div>
          
          <button onClick={() => { setEditingCat(null); setIsModalOpen(true); }} className="w-full sm:w-auto bg-[#0b2a4a] hover:bg-[#081e36] text-white font-black py-3 px-6 rounded-xl shadow-md uppercase tracking-wider text-sm flex items-center justify-center gap-2 whitespace-nowrap">
            <span className="text-lg leading-none">+</span> Thêm Mới
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden relative">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse min-w-[500px]">
            <thead>
              <tr className="bg-[#0b2a4a] text-white text-[10px] sm:text-xs uppercase tracking-widest">
                <th className="p-4 font-bold rounded-tl-2xl whitespace-nowrap min-w-[200px]">Tên Danh Mục</th>
                <th className="p-4 font-bold w-full">Mô tả</th>
                <th className="p-4 font-bold text-center rounded-tr-2xl w-32 whitespace-nowrap">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
              {!filteredCategories || filteredCategories.length === 0 ? (
                <tr>
                  <td colSpan={3} className="py-16 text-center">
                    <p className="text-4xl mb-4 opacity-50">📁</p>
                    <p className="text-gray-500 font-bold text-sm">Không tìm thấy danh mục nào!</p>
                  </td>
                </tr>
              ) : (
                filteredCategories.map((cat: any) => (
                  <tr key={cat._id} className="hover:bg-gray-50 transition-colors">
                    <td className="p-4"><p className="font-bold text-[#0b2a4a] text-sm sm:text-base uppercase tracking-tight">{cat.name}</p></td>
                    <td className="p-4"><p className="text-gray-600 font-medium text-xs sm:text-sm line-clamp-2">{cat.description || 'Không có mô tả chi tiết'}</p></td>
                    <td className="p-4">
                      <div className="flex items-center justify-center gap-2">
                        <button onClick={() => { setEditingCat(cat); setIsModalOpen(true); }} className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white flex items-center justify-center border border-blue-100">✏️</button>
                        <button onClick={() => handleDelete(cat._id, cat.name)} className="w-8 h-8 rounded-lg bg-red-50 text-red-500 hover:bg-red-500 hover:text-white flex items-center justify-center border border-red-100">🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <CategoryFormModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} initialData={editingCat} />

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { height: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #f1f5f9; border-radius: 8px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 8px; }
      `}</style>
    </div>
  );
}