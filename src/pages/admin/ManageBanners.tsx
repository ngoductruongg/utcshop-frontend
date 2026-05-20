import React, { useState } from 'react';
import Swal from 'sweetalert2';
import { 
  useGetBannersQuery, 
  useCreateBannerMutation, 
  useToggleBannerStatusMutation, 
  useDeleteBannerMutation,
  useUpdateBannerMutation 
} from '../../Api/bannerApi';

export default function ManageBanners() {
  const { data, isLoading } = useGetBannersQuery();
  const [createBanner, { isLoading: isCreating }] = useCreateBannerMutation();
  const [updateBanner, { isLoading: isUpdating }] = useUpdateBannerMutation();
  const [toggleStatus] = useToggleBannerStatusMutation();
  const [deleteBanner] = useDeleteBannerMutation();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null); 
  const [searchTerm, setSearchTerm] = useState(''); 

  const banners = data?.data || [];
  const BACKEND_URL = 'http://localhost:5000'; 

  const filteredBanners = banners.filter((b: any) => 
    b.title?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const resetForm = () => {
    setTitle('');
    setSelectedFile(null);
    setEditingId(null);
    const fileInput = document.getElementById('fileInput') as HTMLInputElement;
    if(fileInput) fileInput.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId && !selectedFile) {
      return Swal.fire({ icon: 'warning', title: 'Thiếu thông tin', text: 'Vui lòng chọn file ảnh banner!', customClass: { popup: 'rounded-2xl' }});
    }

    const formData = new FormData();
    formData.append('title', title);
    if (selectedFile) formData.append('image', selectedFile);

    try {
      if (editingId) {
        await updateBanner({ id: editingId, data: formData }).unwrap();
        Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'Cập nhật thành công!', showConfirmButton: false, timer: 2000 });
      } else {
        await createBanner(formData).unwrap();
        Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'Tải banner lên thành công!', showConfirmButton: false, timer: 2000 });
      }
      resetForm();
    } catch (error) {
      Swal.fire({ icon: 'error', title: 'Lỗi', text: 'Có lỗi xảy ra. Vui lòng thử lại!', customClass: { popup: 'rounded-2xl' } });
    }
  };

  const handleEdit = (item: any) => {
    setEditingId(item._id);
    setTitle(item.title || '');
    setSelectedFile(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (id: string) => {
    Swal.fire({
      title: 'Xóa banner này?', text: "Hình ảnh này sẽ bị xóa vĩnh viễn!", icon: 'warning', showCancelButton: true, confirmButtonColor: '#d33', cancelButtonColor: '#0b2a4a', confirmButtonText: 'Xóa vĩnh viễn', cancelButtonText: 'Hủy bỏ', customClass: { popup: 'rounded-2xl' }
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteBanner(id).unwrap();
          Swal.fire({ icon: 'success', title: 'Đã xóa!', showConfirmButton: false, timer: 1500, customClass: { popup: 'rounded-2xl' } });
        } catch (error) {
          Swal.fire({ icon: 'error', title: 'Lỗi!', text: 'Không thể xóa banner lúc này.' });
        }
      }
    });
  };

  const handleToggle = async (id: string, currentStatus: boolean) => {
    try {
      await toggleStatus(id).unwrap();
      Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: currentStatus ? 'Đã ẩn banner!' : 'Đã bật banner!', showConfirmButton: false, timer: 1500 });
    } catch (error) {
      Swal.fire({ toast: true, position: 'top-end', icon: 'error', title: 'Lỗi hệ thống!', showConfirmButton: false, timer: 1500 });
    }
  };

  const isBusy = isCreating || isUpdating;

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#0b2a4a] uppercase tracking-widest border-l-4 border-[#926533] pl-3">Quản Lý Banner</h1>
          <p className="text-gray-500 text-xs sm:text-sm mt-1.5 font-medium pl-1">Thêm và tùy chỉnh banner trang chủ</p>
        </div>
        <div className="flex items-center bg-white px-4 py-2.5 rounded-xl border border-gray-200 shadow-sm focus-within:ring-2 focus-within:ring-[#0b2a4a]/20 w-full sm:w-64">
          <span className="text-gray-400 mr-2">🔍</span>
          <input type="text" placeholder="Tìm theo tên banner..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full bg-transparent outline-none text-sm font-medium text-[#0b2a4a]" />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-5 sm:p-6 rounded-2xl shadow-sm border border-gray-100 mb-8 relative transition-all">
        {editingId && <div className="absolute top-0 left-0 w-full h-1 bg-yellow-400 rounded-t-2xl"></div>}
        <h2 className="text-sm font-black text-[#0b2a4a] uppercase tracking-wider mb-4">
          {editingId ? '✏️ Cập Nhật Banner' : '✨ Thêm Banner Mới'}
        </h2>
        <div className="flex flex-col md:flex-row gap-4 items-end">
          <div className="w-full md:flex-1">
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Tên/Tiêu đề <span className="text-red-500">*</span></label>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="VD: Khuyến mãi Tết 2026..." className="w-full border border-gray-200 bg-gray-50 p-3 rounded-xl outline-none focus:bg-white focus:ring-2 focus:ring-[#0b2a4a]/20 transition-all text-sm font-medium text-[#0b2a4a]" required />
          </div>
          <div className="w-full md:flex-1">
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Ảnh bìa {editingId && <span className="font-normal normal-case">- Bỏ qua nếu giữ ảnh cũ</span>}</label>
            <input id="fileInput" type="file" accept="image/*" onChange={handleFileChange} className="w-full border border-gray-200 p-2 rounded-xl bg-gray-50 text-sm font-medium text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-black file:uppercase file:bg-[#0b2a4a] file:text-white hover:file:cursor-pointer transition-all" />
          </div>
          <div className="flex gap-2 w-full md:w-auto">
            <button type="submit" disabled={isBusy} className={`flex-1 md:w-auto text-white font-black py-3.5 px-8 rounded-xl disabled:opacity-50 transition-all shadow-md uppercase tracking-widest text-sm flex items-center justify-center gap-2 ${editingId ? 'bg-yellow-500 hover:bg-yellow-600' : 'bg-[#0b2a4a] hover:bg-black'}`}>
              {isBusy ? '⏳ Đang lưu...' : (editingId ? '💾 Lưu Lại' : '⬆️ Tải Lên')}
            </button>
            {editingId && (
              <button type="button" onClick={resetForm} className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold px-6 rounded-xl uppercase text-sm">Hủy</button>
            )}
          </div>
        </div>
      </form>

      {isLoading && <div className="text-center font-bold text-[#0b2a4a] animate-pulse uppercase tracking-widest py-10">⏳ Đang tải...</div>}

      {!isLoading && filteredBanners.length === 0 && (
        <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
          <p className="text-4xl mb-4 opacity-50">{searchTerm ? '🔍' : '🖼️'}</p>
          <p className="text-gray-500 font-bold">{searchTerm ? 'Không tìm thấy kết quả nào!' : 'Chưa có banner nào!'}</p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredBanners.map((item: any) => (
          <div key={item._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden group hover:shadow-lg transition-all duration-300 flex flex-col">
            <div className="aspect-video w-full bg-gray-100 relative overflow-hidden">
              <img src={`${BACKEND_URL}${item.imageUrl}`} alt={item.title} className={`w-full h-full object-cover transition-all duration-500 group-hover:scale-105 ${!item.isActive && 'opacity-40 grayscale blur-[1px]'}`} />
              <div className="absolute top-3 right-3 z-10">
                {item.isActive ? <span className="bg-[#F5D580] text-[#0b2a4a] px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-widest shadow-sm">Đang Hiện</span> : <span className="bg-gray-800 text-white px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-widest shadow-sm">Đã Ẩn</span>}
              </div>
            </div>
            <div className="p-4 flex flex-col justify-between flex-1">
              <p className="font-bold text-[#0b2a4a] line-clamp-2 text-sm mb-4" title={item.title}>{item.title || 'Banner không tên'}</p>
              <div className="flex gap-2 mt-auto">
                <button onClick={() => handleToggle(item._id, item.isActive)} className={`flex-1 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors border ${item.isActive ? 'bg-gray-50 text-gray-600 hover:bg-gray-100' : 'bg-[#0b2a4a]/10 text-[#0b2a4a] border-transparent hover:bg-[#0b2a4a]/20'}`}>
                  {item.isActive ? '👁️ Ẩn' : '✨ Hiện'}
                </button>
                <button onClick={() => handleEdit(item)} className="px-3 py-2 bg-blue-50 text-blue-500 hover:bg-blue-500 hover:text-white rounded-lg transition-colors">✏️</button>
                <button onClick={() => handleDelete(item._id)} className="px-3 py-2 bg-red-50 text-red-500 hover:bg-red-500 hover:text-white rounded-lg transition-colors">🗑️</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}