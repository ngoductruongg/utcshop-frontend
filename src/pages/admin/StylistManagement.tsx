import { useState } from 'react';
import Swal from 'sweetalert2';
import { 
  useGetStylistsQuery, 
  useAddStylistMutation, 
  useUpdateStylistMutation, 
  useDeleteStylistMutation 
} from '../../Api/stylistApi';

// Hàm hỗ trợ hiển thị ảnh
const getImageUrl = (url: string) => {
  if (!url) return '';
  if (url.startsWith('blob:') || url.startsWith('http')) return url;
  return `http://localhost:5000${url}`; 
};

export default function StylistManagement() {
  const { data: stylistData, isLoading } = useGetStylistsQuery();
  const [addStylist, { isLoading: isAdding }] = useAddStylistMutation();
  const [updateStylist, { isLoading: isUpdating }] = useUpdateStylistMutation();
  const [deleteStylist] = useDeleteStylistMutation();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '', email: '', password: '', phone: '', bio: '', specialty: '', isAvailable: true
  });

  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');

  const stylists = stylistData?.data || [];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      setPreviewUrl(URL.createObjectURL(file)); 
    }
  };

  const handleAddNew = () => {
    setEditingId(null);
    setFormData({ name: '', email: '', password: '', phone: '', bio: '', specialty: '', isAvailable: true });
    setAvatarFile(null);
    setPreviewUrl('');
    setIsFormOpen(true);
  };

  const handleEdit = (profile: any) => {
    setEditingId(profile._id);
    setFormData({
      name: profile.user?.name || '',
      email: profile.user?.email || '', 
      password: '', 
      phone: profile.user?.phone || '',
      bio: profile.bio || '',
      specialty: profile.specialty?.join(', ') || '', 
      isAvailable: profile.isAvailable
    });
    setAvatarFile(null);
    setPreviewUrl(profile.avatar || ''); 
    setIsFormOpen(true);
  };

  // 📍 XỬ LÝ LƯU (THÊM / SỬA) VỚI SWEETALERT2
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const dataToSend = new FormData();
    dataToSend.append('name', formData.name);
    dataToSend.append('phone', formData.phone);
    dataToSend.append('description', formData.bio); 
    
    const specialtyArray = formData.specialty.split(',').map(s => s.trim()).filter(s => s);
    specialtyArray.forEach(s => dataToSend.append('specialty', s));

    if (avatarFile) dataToSend.append('avatar', avatarFile);

    try {
      if (editingId) {
        dataToSend.append('isAvailable', String(formData.isAvailable));
        await updateStylist({ id: editingId, data: dataToSend }).unwrap();
        Swal.fire({
          toast: true, position: 'top-end', icon: 'success',
          title: 'Cập nhật hồ sơ thành công!', showConfirmButton: false, timer: 1500
        });
      } else {
        if (!formData.email || !formData.password) {
          return Swal.fire({
            icon: 'warning', title: 'Thiếu thông tin!', text: 'Email và Mật khẩu là bắt buộc khi thêm mới.',
            customClass: { popup: 'rounded-2xl' }, confirmButtonColor: '#0b2a4a'
          });
        }
        dataToSend.append('email', formData.email);
        dataToSend.append('password', formData.password);

        await addStylist(dataToSend).unwrap();
        Swal.fire({
          toast: true, position: 'top-end', icon: 'success',
          title: 'Đã thêm Stylist mới!', showConfirmButton: false, timer: 1500
        });
      }
      setIsFormOpen(false);
    } catch (error: any) {
      Swal.fire({
        icon: 'error', title: 'Lỗi lưu trữ', text: error?.data?.message || 'Có lỗi xảy ra khi lưu!',
        customClass: { popup: 'rounded-2xl' }, confirmButtonColor: '#0b2a4a'
      });
    }
  };

  // 📍 XÓA (VÔ HIỆU HÓA) VỚI SWEETALERT2
  const handleDelete = (id: string, name: string) => {
    Swal.fire({
      title: `Vô hiệu hóa "${name}"?`,
      text: "Stylist sẽ không thể nhận lịch đặt mới!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#0b2a4a',
      confirmButtonText: 'Vô hiệu hóa',
      cancelButtonText: 'Hủy bỏ',
      customClass: { popup: 'rounded-2xl' }
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteStylist(id).unwrap();
          Swal.fire({
            toast: true, position: 'top-end', icon: 'success',
            title: 'Đã vô hiệu hóa thành công!', showConfirmButton: false, timer: 1500
          });
        } catch (error) {
          Swal.fire({ icon: 'error', title: 'Lỗi', text: 'Vô hiệu hóa thất bại!', confirmButtonColor: '#0b2a4a' });
        }
      }
    });
  };

  if (isLoading) return <div className="min-h-[50vh] flex items-center justify-center font-bold text-[#0b2a4a] animate-pulse uppercase tracking-widest text-sm sm:text-base">⏳ Đang tải dữ liệu nhân sự...</div>;

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      
      {/* TIÊU ĐỀ & NÚT THÊM */}
      <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#0b2a4a] uppercase tracking-widest border-l-4 border-[#926533] pl-3">
            Quản Lý Stylist
          </h1>
          <p className="text-gray-500 text-xs sm:text-sm mt-1.5 font-medium pl-1">Thêm, sửa và quản lý đội ngũ thợ cắt tóc chuyên nghiệp</p>
        </div>
        
        {!isFormOpen && (
          <button 
            onClick={handleAddNew}
            className="w-full sm:w-auto bg-[#0b2a4a] hover:bg-[#081e36] text-white font-black py-3 px-6 rounded-xl transition-all shadow-md uppercase tracking-wider text-sm flex items-center justify-center gap-2 transform hover:-translate-y-0.5"
          >
            <span className="text-lg leading-none">+</span> Thêm Stylist Mới
          </button>
        )}
      </div>

      {/* FORM NHẬP LIỆU (Ẩn/Hiện mượt mà) */}
      {isFormOpen && (
        <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-lg border border-gray-100 mb-8 animate-fade-in relative overflow-hidden">
          {/* Decor background */}
          <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-[#0b2a4a] to-[#926533]"></div>
          
          <h2 className="text-xl font-black text-[#0b2a4a] mb-6 uppercase tracking-wider flex items-center gap-2">
            {editingId ? '✏️ Sửa hồ sơ Stylist' : '✨ Tạo hồ sơ Stylist mới'}
          </h2>
          
          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* Cột 1: Tài khoản */}
            <div className="space-y-5 bg-gray-50 p-5 sm:p-6 rounded-2xl border border-gray-100">
              <h3 className="font-black text-gray-500 text-xs uppercase tracking-widest border-b border-gray-200 pb-3">Tài khoản & Liên hệ</h3>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">Tên Stylist <span className="text-red-500">*</span></label>
                <input type="text" name="name" value={formData.name} onChange={handleChange} required className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#0b2a4a]/20 outline-none text-sm font-bold text-[#0b2a4a]" placeholder="Nguyễn Văn A" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">Số điện thoại</label>
                <input type="text" name="phone" value={formData.phone} onChange={handleChange} className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#0b2a4a]/20 outline-none text-sm font-bold text-[#0b2a4a]" placeholder="0987..." />
              </div>
              
              {!editingId && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">Email đăng nhập <span className="text-red-500">*</span></label>
                    <input type="email" name="email" value={formData.email} onChange={handleChange} required className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#0b2a4a]/20 outline-none text-sm font-bold text-[#0b2a4a]" placeholder="stylist@utcshop.com" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">Mật khẩu cấp tạm <span className="text-red-500">*</span></label>
                    <input type="password" name="password" value={formData.password} onChange={handleChange} required className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#0b2a4a]/20 outline-none text-sm font-bold text-[#0b2a4a]" placeholder="Tối thiểu 6 ký tự" />
                  </div>
                </>
              )}
            </div>

            {/* Cột 2: Chuyên môn */}
            <div className="space-y-5 bg-gray-50 p-5 sm:p-6 rounded-2xl border border-gray-100">
              <h3 className="font-black text-gray-500 text-xs uppercase tracking-widest border-b border-gray-200 pb-3">Hồ sơ chuyên môn</h3>
              
              {/* Chọn Ảnh Nâng Cấp */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-3 uppercase tracking-wider">Ảnh Đại Diện</label>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 border-2 border-dashed border-gray-300 rounded-2xl flex items-center justify-center overflow-hidden shrink-0 bg-white shadow-sm relative group cursor-pointer hover:border-[#0b2a4a] transition-colors" onClick={() => document.getElementById('avatarInput')?.click()}>
                    {previewUrl ? (
                      <img src={getImageUrl(previewUrl)} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-2xl opacity-50">📷</span>
                    )}
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="text-white text-[10px] font-bold uppercase tracking-wider">Đổi ảnh</span>
                    </div>
                  </div>
                  <div className="flex-1">
                    <input id="avatarInput" type="file" accept="image/*" onChange={handleImageChange} className="w-full text-xs text-gray-500 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-[#0b2a4a] file:text-white hover:file:bg-[#081e36] cursor-pointer" />
                    <p className="text-[10px] text-gray-400 font-medium mt-2 ml-1">Kích thước chuẩn vuông 1:1</p>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">Thế mạnh (Cách nhau dấu phẩy)</label>
                <input type="text" name="specialty" value={formData.specialty} onChange={handleChange} placeholder="Cắt Layer, Nhuộm, Fade..." className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#0b2a4a]/20 outline-none text-sm font-medium" />
              </div>
              
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">Câu giới thiệu</label>
                <textarea name="bio" value={formData.bio} onChange={handleChange} rows={2} className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#0b2a4a]/20 outline-none text-sm font-medium resize-none custom-scrollbar" placeholder="Kinh nghiệm 5 năm..."></textarea>
              </div>
              
              {editingId && (
                <div className="pt-2">
                  <label className="block text-xs font-bold text-gray-700 mb-2 uppercase tracking-wider">Trạng thái làm việc</label>
                  <select name="isAvailable" value={formData.isAvailable.toString()} onChange={(e) => setFormData({...formData, isAvailable: e.target.value === 'true'})} className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#0b2a4a]/20 outline-none text-sm font-bold text-[#0b2a4a] cursor-pointer shadow-sm">
                    <option value="true">🟢 Đang hoạt động (Nhận khách)</option>
                    <option value="false">🔴 Tạm nghỉ / Nghỉ việc</option>
                  </select>
                </div>
              )}
            </div>

            {/* Chân Form */}
            <div className="lg:col-span-2 flex justify-end gap-3 pt-4 border-t border-gray-100">
              <button type="button" onClick={() => setIsFormOpen(false)} className="px-6 py-3 bg-gray-100 text-gray-600 font-bold rounded-xl hover:bg-gray-200 transition text-sm uppercase tracking-wider">Hủy bỏ</button>
              <button type="submit" disabled={isAdding || isUpdating} className="px-8 py-3 bg-[#0b2a4a] text-white font-black rounded-xl hover:bg-[#081e36] transition shadow-md disabled:opacity-50 text-sm uppercase tracking-widest flex items-center gap-2">
                {isAdding || isUpdating ? '⏳ Đang lưu...' : '💾 Lưu Hồ Sơ'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* DANH SÁCH STYLISTS (Dạng Card) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {stylists.length === 0 && !isFormOpen ? (
           <div className="col-span-full text-center py-20 bg-white rounded-2xl border border-gray-100">
             <p className="text-4xl mb-4 opacity-50">💇‍♂️</p>
             <p className="text-gray-500 font-bold">Chưa có Stylist nào trong hệ thống!</p>
           </div>
        ) : (
          stylists.map((profile: any) => (
            <div key={profile._id} className={`bg-white rounded-3xl border ${profile.isAvailable ? 'border-gray-100 shadow-sm hover:shadow-xl' : 'border-red-100 bg-red-50/30 opacity-80'} overflow-hidden transition-all duration-300 group flex flex-col`}>
              
              <div className="p-6 flex flex-col items-center text-center relative flex-1">
                {/* Trạng thái Online/Offline góc phải */}
                <div className="absolute top-4 right-4">
                  {profile.isAvailable ? (
                    <span className="flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500 shadow-sm"></span>
                    </span>
                  ) : (
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-red-400 shadow-sm" title="Tạm nghỉ"></span>
                  )}
                </div>

                <div className="w-24 h-24 mb-4 rounded-full overflow-hidden border-4 border-white shadow-md bg-gray-50 flex items-center justify-center shrink-0">
                  <img 
                    src={getImageUrl(profile.avatar) || 'https://ui-avatars.com/api/?background=0b2a4a&color=fff&name=' + profile.user?.name} 
                    alt="avatar" 
                    className={`w-full h-full object-cover ${!profile.isAvailable && 'grayscale opacity-70'}`}
                  />
                </div>

                <h3 className="font-black text-lg text-[#0b2a4a] mb-1">{profile.user?.name || 'Vô danh'}</h3>
                <p className="text-xs font-bold text-gray-400 mb-4">{profile.user?.phone || 'Chưa cập nhật SĐT'}</p>

                {/* Tags Thế Mạnh */}
                <div className="flex flex-wrap justify-center gap-1.5 mb-2 mt-auto">
                  {profile.specialty?.slice(0, 3).map((spec: string, idx: number) => (
                    <span key={idx} className="px-2.5 py-1 bg-gray-100 text-[#0b2a4a] text-[9px] font-black uppercase tracking-wider rounded-md border border-gray-200">
                      {spec}
                    </span>
                  ))}
                  {profile.specialty?.length > 3 && (
                     <span className="px-2 py-1 bg-gray-50 text-gray-400 text-[9px] font-black rounded-md">+{profile.specialty.length - 3}</span>
                  )}
                </div>
              </div>
              
              {/* Footer của Card (Chứa Rating và Nút Action) */}
              <div className="bg-gray-50 px-5 py-4 border-t border-gray-100 flex justify-between items-center transition-colors">
                <div className="text-sm font-black text-[#cca352] flex items-center gap-1">
                  ⭐ <span className="text-[#0b2a4a]">{profile.rating || '5.0'}</span>
                </div>
                
                <div className="flex gap-2">
                  <button 
                    onClick={() => handleEdit(profile)} 
                    className="px-4 py-1.5 bg-white border border-gray-200 hover:border-[#0b2a4a] text-[#0b2a4a] rounded-lg text-xs font-bold transition-all shadow-sm"
                  >
                    Sửa
                  </button>
                  {profile.isAvailable && (
                    <button 
                      onClick={() => handleDelete(profile._id, profile.user?.name)} 
                      className="px-3 py-1.5 bg-white border border-red-100 hover:border-red-500 hover:bg-red-50 text-red-500 rounded-lg text-xs font-bold transition-all shadow-sm"
                    >
                      Tắt
                    </button>
                  )}
                </div>
              </div>

            </div>
          ))
        )}
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fadeIn 0.3s ease-out forwards;
        }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 8px; }
      `}</style>
    </div>
  );
}