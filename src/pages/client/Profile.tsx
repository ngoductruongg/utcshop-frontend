import { useState, useEffect } from 'react';
import { useGetProfileQuery, useUpdateProfileMutation, useChangePasswordMutation } from '../../Api/userApi';

export default function Profile() {
  const { data: user, isLoading } = useGetProfileQuery();
  const [updateProfile, { isLoading: isUpdating }] = useUpdateProfileMutation();
  const [changePassword, { isLoading: isChanging }] = useChangePasswordMutation();

  // State cho phần Sửa thông tin
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  // State cho phần Đổi mật khẩu
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  // Cập nhật state khi dữ liệu từ API trả về
  useEffect(() => {
    if (user) {
      setName(user.name);
      setPhone(user.phone || '');
    }
  }, [user]);

  // Hàm xử lý Lưu Thông Tin
  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateProfile({ name, phone }).unwrap();
      alert('✅ Cập nhật thông tin thành công!');
      setIsEditing(false);
    } catch (error) {
      alert('❌ Cập nhật thất bại. Vui lòng thử lại!');
    }
  };

  // Hàm xử lý Đổi Mật Khẩu
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await changePassword({ oldPassword, newPassword }).unwrap();
      alert(res.message || '✅ Đổi mật khẩu thành công!');
      setIsChangingPassword(false);
      setOldPassword(''); 
      setNewPassword('');
    } catch (error: any) {
      alert(error.data?.message || '❌ Mật khẩu cũ không đúng!');
    }
  };

  if (isLoading) {
    return <div className="min-h-[60vh] flex items-center justify-center text-[#926533] font-bold animate-pulse">ĐANG TẢI HỒ SƠ...</div>;
  }

  return (
    <div className="bg-gray-50 min-h-screen py-10 sm:py-16">
      
      {/* 📍 CSS TOÀN CỤC CHO TRANG NÀY */}
      <style>{`
        @keyframes traky-gradient {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .text-gold-gradient {
          background: linear-gradient(90deg, #926533 0%, #F5D580 50%, #926533 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          display: inline-block;
        }
        .btn-gold-gradient {
          background: linear-gradient(90deg, #926533 0%, #F5D580 50%, #926533 100%);
          background-size: 400% 400%;
          animation: traky-gradient 8s ease infinite;
          color: #000 !important;
          transition: all 0.3s ease;
        }
        .btn-gold-gradient:hover { background: #000; color: #F5D580 !important; animation: none; }
        
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fadeIn 0.4s ease-out forwards;
        }
      `}</style>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="mb-8 border-b-2 border-gray-200 pb-4">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-black uppercase tracking-widest text-gold-gradient">
            Hồ Sơ Của Tôi
          </h1>
        </div>

        <div className="bg-white rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-100 overflow-hidden relative">
          
          {/* COVER TÀI KHOẢN (Nền Xanh Navy) */}
          <div className="bg-[#0b2a4a] h-32 sm:h-40 relative overflow-hidden">
            {/* Họa tiết chìm cho xịn */}
            <div className="absolute inset-0 opacity-10">
               <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="a" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M0 40L40 0H20L0 20M40 40V20L20 40" stroke="#ffffff" strokeWidth="2" fill="none"/></pattern></defs><rect width="100%" height="100%" fill="url(#a)"/></svg>
            </div>
          </div>

          {/* AVATAR TRÒN LỒNG LÊN COVER */}
          <div className="absolute top-20 sm:top-28 left-6 sm:left-10 w-24 h-24 sm:w-28 sm:h-28 bg-gradient-to-tr from-[#926533] to-[#F5D580] rounded-full border-4 border-white shadow-md flex items-center justify-center text-4xl font-black text-[#0b2a4a] uppercase z-10">
            {user?.name?.charAt(0) || 'U'}
          </div>

          {/* PHẦN NỘI DUNG CHÍNH */}
          <div className="pt-16 sm:pt-20 p-6 sm:p-10">
            
            {!isEditing && !isChangingPassword ? (
              // ==========================================
              // 1. CHẾ ĐỘ HIỂN THỊ THÔNG TIN
              // ==========================================
              <div className="space-y-8 animate-fade-in">
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8 bg-gray-50 p-6 sm:p-8 rounded-2xl border border-gray-100">
                  <div>
                    <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">Họ và tên</label>
                    <p className="text-lg font-black text-[#0b2a4a]">{user?.name}</p>
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">Email</label>
                    <p className="text-lg font-black text-[#0b2a4a] break-all">{user?.email}</p>
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">Số điện thoại</label>
                    <p className="text-lg font-black text-[#0b2a4a]">{user?.phone || 'Chưa cập nhật'}</p>
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">Vai trò</label>
                    {user?.role === 'admin' ? (
                      <span className="inline-flex items-center gap-1.5 bg-[#F5D580]/20 text-[#926533] px-3 py-1 rounded-md text-sm font-black uppercase tracking-wider border border-[#926533]/30">
                        <span>⭐</span> Quản trị viên
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-600 px-3 py-1 rounded-md text-sm font-black uppercase tracking-wider border border-blue-100">
                        Khách hàng
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <button 
                    onClick={() => setIsEditing(true)}
                    className="flex-1 bg-white border-2 border-[#0b2a4a] hover:bg-[#0b2a4a] hover:text-white text-[#0b2a4a] font-black uppercase tracking-widest text-xs py-3.5 rounded-xl transition-all duration-300"
                  >
                    ✏️ Cập Nhật Thông Tin
                  </button>
                  <button 
                    onClick={() => setIsChangingPassword(true)}
                    className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-900 font-black uppercase tracking-widest text-xs py-3.5 rounded-xl transition-all duration-300"
                  >
                    🔑 Đổi Mật Khẩu
                  </button>
                </div>
              </div>

            ) : isEditing ? (
              // ==========================================
              // 2. CHẾ ĐỘ CHỈNH SỬA THÔNG TIN
              // ==========================================
              <form onSubmit={handleUpdate} className="space-y-6 animate-fade-in bg-white p-2">
                <div className="flex items-center gap-3 mb-2">
                  <span className="bg-[#0b2a4a] text-white w-8 h-8 rounded-lg flex items-center justify-center">✏️</span>
                  <h2 className="text-xl font-black text-[#0b2a4a] uppercase tracking-wider">Sửa Thông Tin</h2>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Họ và tên <span className="text-red-500">*</span></label>
                    <input 
                      type="text" 
                      value={name} 
                      onChange={(e) => setName(e.target.value)}
                      className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[#926533] focus:ring-2 focus:ring-[#926533]/20 outline-none transition-all font-medium text-[#0b2a4a]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Số điện thoại</label>
                    <input 
                      type="text" 
                      value={phone} 
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[#926533] focus:ring-2 focus:ring-[#926533]/20 outline-none transition-all font-medium text-[#0b2a4a]"
                      placeholder="VD: 0866.649.xxx"
                    />
                  </div>
                </div>
                
                <div className="flex flex-col-reverse sm:flex-row gap-3 pt-4">
                  <button 
                    type="button" 
                    onClick={() => setIsEditing(false)}
                    className="flex-1 bg-gray-100 py-3.5 rounded-xl font-black uppercase tracking-widest text-xs text-gray-600 hover:bg-gray-200 transition-colors"
                  >
                    Hủy bỏ
                  </button>
                  <button 
                    type="submit" 
                    disabled={isUpdating}
                    className="flex-1 btn-gold-gradient py-3.5 rounded-xl font-black uppercase tracking-widest text-xs shadow-md disabled:opacity-70 flex justify-center items-center gap-2"
                  >
                    {isUpdating ? <span className="animate-pulse">ĐANG LƯU...</span> : '💾 LƯU THAY ĐỔI'}
                  </button>
                </div>
              </form>

            ) : (
              // ==========================================
              // 3. CHẾ ĐỘ ĐỔI MẬT KHẨU
              // ==========================================
              <form onSubmit={handleChangePassword} className="space-y-6 animate-fade-in bg-white p-2">
                <div className="flex items-center gap-3 mb-2">
                  <span className="bg-red-50 text-red-600 w-8 h-8 rounded-lg flex items-center justify-center">🔑</span>
                  <h2 className="text-xl font-black text-[#0b2a4a] uppercase tracking-wider">Đổi Mật Khẩu</h2>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Mật khẩu hiện tại <span className="text-red-500">*</span></label>
                    <input 
                      type="password" 
                      required
                      value={oldPassword} 
                      onChange={(e) => setOldPassword(e.target.value)}
                      className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-red-400 focus:ring-2 focus:ring-red-100 outline-none transition-all font-medium text-[#0b2a4a]"
                      placeholder="••••••••"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Mật khẩu mới <span className="text-red-500">*</span></label>
                    <input 
                      type="password" 
                      required 
                      minLength={6}
                      value={newPassword} 
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-red-400 focus:ring-2 focus:ring-red-100 outline-none transition-all font-medium text-[#0b2a4a]"
                      placeholder="Ít nhất 6 ký tự"
                    />
                  </div>
                </div>

                <div className="flex flex-col-reverse sm:flex-row gap-3 pt-4">
                  <button 
                    type="button" 
                    onClick={() => {
                      setIsChangingPassword(false);
                      setOldPassword('');
                      setNewPassword('');
                    }} 
                    className="flex-1 bg-gray-100 py-3.5 rounded-xl font-black uppercase tracking-widest text-xs text-gray-600 hover:bg-gray-200 transition-colors"
                  >
                    Hủy bỏ
                  </button>
                  <button 
                    type="submit" 
                    disabled={isChanging} 
                    className="flex-1 bg-[#0b2a4a] hover:bg-black text-white py-3.5 rounded-xl font-black uppercase tracking-widest text-xs shadow-md transition-all duration-300 disabled:opacity-70 flex justify-center items-center gap-2"
                  >
                    {isChanging ? <span className="animate-pulse">ĐANG LƯU...</span> : '💾 LƯU MẬT KHẨU'}
                  </button>
                </div>
              </form>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}