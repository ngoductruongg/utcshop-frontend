import { useState } from 'react';
import Swal from 'sweetalert2'; 
import { useGetProductsQuery, useDeleteProductMutation, useUpdateProductMutation } from '../../Api/productApi';
import { useGetCategoriesQuery } from '../../Api/categoryApi'; 
import ProductFormModal from './ProductFormModal'; 

export default function ManageProducts() {
  const { data: products, isLoading } = useGetProductsQuery();
  const { data: categories } = useGetCategoriesQuery(); 
  const [deleteProduct] = useDeleteProductMutation();
  const [updateProduct] = useUpdateProductMutation();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState(''); 

  const filteredProducts = products?.filter((item: any) => {
    const matchCategory = selectedCategory === 'all' || (item.category?._id || item.category) === selectedCategory;
    const matchSearch = item.name?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchCategory && matchSearch;
  });

  const handleDelete = async (id: string, name: string) => {
    Swal.fire({
      title: 'Xóa sản phẩm?', html: `Bạn có chắc chắn muốn xóa <b>${name}</b> không?`, icon: 'warning', showCancelButton: true, confirmButtonColor: '#d33', cancelButtonColor: '#0b2a4a', confirmButtonText: 'Đồng ý xóa', cancelButtonText: 'Hủy bỏ', customClass: { popup: 'rounded-2xl' }
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteProduct(id).unwrap();
          Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'Đã xóa thành công!', showConfirmButton: false, timer: 1500 });
        } catch (error) {
          Swal.fire({ icon: 'error', title: 'Lỗi', text: 'Xóa thất bại. Vui lòng thử lại!', confirmButtonColor: '#0b2a4a', customClass: { popup: 'rounded-2xl' } });
        }
      }
    });
  };

  const handleToggleActive = async (product: any) => {
    try {
      const formData = new FormData();
      formData.append('isActive', (!product.isActive).toString()); 
      await updateProduct({ id: product._id, data: formData }).unwrap();
      Swal.fire({ toast: true, position: 'bottom-end', icon: 'success', title: product.isActive ? 'Đã ẩn sản phẩm' : 'Đã hiện sản phẩm', showConfirmButton: false, timer: 1500 });
    } catch (error) {
      Swal.fire({ toast: true, position: 'bottom-end', icon: 'error', title: 'Cập nhật thất bại!', showConfirmButton: false, timer: 1500 });
    }
  };

  const handleAddNew = () => { setEditingProduct(null); setIsModalOpen(true); };
  const handleEdit = (product: any) => { setEditingProduct(product); setIsModalOpen(true); };

  if (isLoading) return <div className="min-h-[50vh] flex items-center justify-center font-bold text-[#0b2a4a] animate-pulse uppercase tracking-widest text-sm sm:text-base">⏳ Đang tải danh sách sản phẩm...</div>;

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#0b2a4a] uppercase tracking-widest border-l-4 border-[#926533] pl-3">Quản Lý Sản Phẩm</h1>
          <p className="text-gray-500 text-xs sm:text-sm mt-1.5 font-medium pl-1">Kiểm soát danh mục và hàng hóa</p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
          <div className="flex items-center bg-white px-4 py-2 rounded-xl border border-gray-200 shadow-sm focus-within:ring-2 focus-within:ring-[#0b2a4a]/20 w-full sm:w-48">
            <span className="text-gray-400 mr-2">🔍</span>
            <input type="text" placeholder="Tên sản phẩm..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full bg-transparent outline-none text-sm font-medium text-[#0b2a4a]" />
          </div>

          <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-xl border border-gray-100 shadow-sm">
            <span className="font-bold text-[#0b2a4a] text-xs uppercase tracking-wider">Lọc:</span>
            <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)} className="font-bold text-sm bg-gray-50 border border-gray-200 text-[#0b2a4a] rounded-lg px-2 py-1 outline-none">
              <option value="all">Tất cả</option>
              {categories?.map((cat: any) => <option key={cat._id} value={cat._id}>{cat.name}</option>)}
            </select>
          </div>
          
          <button onClick={handleAddNew} className="bg-[#0b2a4a] hover:bg-[#081e36] text-white font-black py-2.5 px-4 rounded-xl shadow-md flex gap-2 text-xs uppercase whitespace-nowrap justify-center">
            <span>+</span> Thêm Mới
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden relative">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead>
              <tr className="bg-[#0b2a4a] text-white text-[10px] sm:text-xs uppercase tracking-widest">
                <th className="p-4 font-bold rounded-tl-2xl whitespace-nowrap w-24 text-center">Hình ảnh</th>
                <th className="p-4 font-bold min-w-[250px]">Thông tin sản phẩm</th>
                <th className="p-4 font-bold whitespace-nowrap text-center">Giá bán</th>
                <th className="p-4 font-bold whitespace-nowrap text-center">Tồn kho</th>
                <th className="p-4 font-bold whitespace-nowrap text-center">Trạng thái</th>
                <th className="p-4 font-bold rounded-tr-2xl text-center whitespace-nowrap w-32">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
              {filteredProducts?.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center"><p className="text-4xl mb-4 opacity-50">📦</p><p className="text-gray-500 font-bold text-sm">Không có sản phẩm nào phù hợp.</p></td>
                </tr>
              ) : (
                filteredProducts?.map((item: any) => (
                  <tr key={item._id} className="hover:bg-gray-50 transition-colors">
                    <td className="p-4 text-center">
                      <div className="w-14 h-14 bg-gradient-to-tr from-gray-100 to-white rounded-xl border border-gray-200 flex items-center justify-center overflow-hidden mx-auto">
                        {item.image ? <img src={item.image} alt={item.name} className="w-full h-full object-contain p-1" /> : <span className="text-[10px] text-gray-400 font-bold uppercase">No Img</span>}
                      </div>
                    </td>
                    <td className="p-4">
                      <p className="font-bold text-[#0b2a4a] text-sm line-clamp-2 leading-tight">{item.name}</p>
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">{item.category?.name || 'Sản phẩm khác'}</p>
                    </td>
                    <td className="p-4 whitespace-nowrap text-center font-black text-red-600">{item.price.toLocaleString()} đ</td>
                    <td className="p-4 text-center whitespace-nowrap">
                      <span className={`px-3 py-1.5 rounded-lg text-[11px] font-black uppercase tracking-widest border ${item.stock > 0 ? 'bg-blue-50 text-blue-600 border-blue-200' : 'bg-red-50 text-red-600 border-red-200'}`}>
                        {item.stock > 0 ? `${item.stock} Sản phẩm` : 'Hết hàng'}
                      </span>
                    </td>
                    <td className="p-4 text-center whitespace-nowrap">
                      <button onClick={() => handleToggleActive(item)} className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-colors w-24 border ${item.isActive ? 'bg-green-50 text-green-700 border-green-200' : 'bg-gray-100 text-gray-500 border-gray-200'}`}>
                        {item.isActive ? '👁️ HIỂN THỊ' : '🙈 ĐANG ẨN'}
                      </button>
                    </td>
                    <td className="p-4 text-center">
                      <div className="flex justify-center gap-2">
                        <button onClick={() => handleEdit(item)} className="w-8 h-8 flex items-center justify-center bg-blue-50 text-blue-600 border border-blue-200 rounded-lg">✏️</button>
                        <button onClick={() => handleDelete(item._id, item.name)} className="w-8 h-8 flex items-center justify-center bg-red-50 text-red-600 border border-red-200 rounded-lg">🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      <ProductFormModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} initialData={editingProduct} />
      <style>{`.custom-scrollbar::-webkit-scrollbar { height: 6px; } .custom-scrollbar::-webkit-scrollbar-track { background: transparent; } .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 8px; }`}</style>
    </div>
  );
}