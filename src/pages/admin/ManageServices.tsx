import { useState } from 'react';
import Swal from 'sweetalert2';
import { useGetServicesQuery, useDeleteServiceMutation } from '../../Api/serviceApi';
import ServiceFormModal from './ServiceFormModal'; 

export default function ManageServices() {
  const { data: services, isLoading } = useGetServicesQuery();
  const [deleteService] = useDeleteServiceMutation();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredServices = services?.filter((s: any) => 
    s.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = async (id: string, name: string) => {
    Swal.fire({
      title: `Xóa dịch vụ "${name}"?`, text: "Dịch vụ này sẽ bị xóa vĩnh viễn!", icon: 'warning', showCancelButton: true, confirmButtonColor: '#d33', cancelButtonColor: '#0b2a4a', confirmButtonText: 'Xóa vĩnh viễn', cancelButtonText: 'Hủy bỏ', customClass: { popup: 'rounded-2xl' }
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteService(id).unwrap();
          Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'Đã xóa dịch vụ thành công!', showConfirmButton: false, timer: 2000 });
        } catch (error: any) {
          // 📍 ĐÃ SỬA CHỖ NÀY: Bắt thông báo lỗi chi tiết từ Backend
          Swal.fire({ 
            icon: 'error', 
            title: 'Không thể xóa', 
            text: error?.data?.message || 'Xóa thất bại. Vui lòng thử lại!', 
            confirmButtonColor: '#0b2a4a', 
            customClass: { popup: 'rounded-2xl' } 
          });
        }
      }
    });
  };

  const handleAddNew = () => { setEditingService(null); setIsModalOpen(true); };
  const handleEdit = (service: any) => { setEditingService(service); setIsModalOpen(true); };

  if (isLoading) return <div className="min-h-[50vh] flex items-center justify-center font-bold text-[#0b2a4a] animate-pulse uppercase tracking-widest">⏳ Đang tải...</div>;

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#0b2a4a] uppercase tracking-widest border-l-4 border-[#926533] pl-3">Quản Lý Dịch Vụ</h1>
          <p className="text-gray-500 text-xs sm:text-sm mt-1.5 font-medium pl-1">Thêm, sửa, xóa các gói dịch vụ làm đẹp</p>
        </div>
        
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="flex items-center bg-white px-4 py-2.5 rounded-xl border border-gray-200 shadow-sm focus-within:ring-2 focus-within:ring-[#0b2a4a]/20 w-full sm:w-48">
            <span className="text-gray-400 mr-2">🔍</span>
            <input type="text" placeholder="Tìm dịch vụ..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full bg-transparent outline-none text-sm font-medium text-[#0b2a4a]" />
          </div>

          <button onClick={handleAddNew} className="w-full sm:w-auto bg-[#0b2a4a] hover:bg-black text-[#F5D580] font-black py-3 px-6 rounded-xl uppercase text-sm whitespace-nowrap">
            + Thêm Mới
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden relative">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="bg-[#0b2a4a] text-white text-[10px] sm:text-xs uppercase tracking-widest">
                <th className="p-4 font-bold rounded-tl-2xl w-24">Ảnh</th>
                <th className="p-4 font-bold min-w-[200px]">Tên dịch vụ</th>
                <th className="p-4 font-bold whitespace-nowrap">Giá tiền</th>
                <th className="p-4 font-bold text-center rounded-tr-2xl w-32">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
              {!filteredServices || filteredServices.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-16 text-center"><p className="text-4xl mb-4 opacity-50">✂️</p><p className="text-gray-500 font-bold text-sm">Không có dịch vụ nào!</p></td>
                </tr>
              ) : (
                filteredServices.map((item: any) => (
                  <tr key={item._id} className="hover:bg-gray-50 transition-colors">
                    <td className="p-4">
                      {item.image ? (
                        <div className="w-14 h-14 rounded-xl overflow-hidden border border-gray-200 shadow-sm"><img src={item.image} alt={item.name} className="w-full h-full object-cover" /></div>
                      ) : (
                        <div className="w-14 h-14 rounded-xl bg-gray-50 flex items-center justify-center text-[10px] text-gray-400 border border-dashed">No img</div>
                      )}
                    </td>
                    <td className="p-4">
                      <p className="font-bold text-[#0b2a4a] text-sm uppercase tracking-tight">{item.name}</p>
                      <p className="text-xs text-gray-500 font-medium mt-1">⏱ {item.duration || 30} Phút</p>
                    </td>
                    <td className="p-4"><span className="font-black text-red-600 text-sm">{item.price.toLocaleString()}đ</span></td>
                    <td className="p-4">
                      <div className="flex items-center justify-center gap-2">
                        <button onClick={() => handleEdit(item)} className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 border border-blue-100">✏️</button>
                        <button onClick={() => handleDelete(item._id, item.name)} className="w-8 h-8 rounded-lg bg-red-50 text-red-500 border border-red-100">🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      <ServiceFormModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} initialData={editingService} />
      <style>{`.custom-scrollbar::-webkit-scrollbar { height: 6px; } .custom-scrollbar::-webkit-scrollbar-track { background: #f1f5f9; } .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 8px; }`}</style>
    </div>
  );
}