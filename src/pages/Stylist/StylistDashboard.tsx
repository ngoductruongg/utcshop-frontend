import { useState, useRef } from 'react';
import Swal from 'sweetalert2';
import { useGetStylistScheduleQuery, useUpdateBookingStatusMutation, useGetStylistStatsQuery } from '../../Api/bookingApi';
import { useGetMyReviewsQuery, useGetMyProfileQuery, useUpdateMyProfileMutation } from '../../Api/stylistApi';

export default function StylistDashboard() {
  const [activeTab, setActiveTab] = useState<'schedule' | 'reviews' | 'profile'>('schedule');
  const todayStr = new Date().toLocaleDateString('en-CA'); // Trả về định dạng 'YYYY-MM-DD'
  const [selectedDate, setSelectedDate] = useState(todayStr);
  // API Đặt lịch & KPI
  const { data: scheduleData, isLoading: load1 } = useGetStylistScheduleQuery(selectedDate);
  const schedules = scheduleData?.data || [];
  const [updateStatus] = useUpdateBookingStatusMutation();
  const { data: statsData } = useGetStylistStatsQuery();

  // API Đánh giá & Profile
  const { data: reviewsData, isLoading: load2 } = useGetMyReviewsQuery();
  const reviews = reviewsData?.data || [];
  const { data: profileData, isLoading: load3 } = useGetMyProfileQuery();
  const profile = profileData?.data;
  const [updateProfile, { isLoading: isUpdating }] = useUpdateMyProfileMutation();

  // State cho Profile Form
  const [bio, setBio] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Đổ dữ liệu vào form khi bấm tab Profile
  const handleOpenProfile = () => {
    setActiveTab('profile');
    if (profile) {
      setBio(profile.bio || '');
      setSpecialty(profile.specialty?.join(',') || '');
    }
  };

  // Cập nhật trạng thái cắt tóc
  const handleUpdate = async (id: string, status: string, statusText: string) => {
    const result = await Swal.fire({
      title: `Xác nhận ${statusText}?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#0b2a4a',
      confirmButtonText: 'Đồng ý'
    });

    if (result.isConfirmed) {
      try {
        await updateStatus({ id, status }).unwrap();
        Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'Đã cập nhật!', showConfirmButton: false, timer: 1500 });
      } catch (error) {
        Swal.fire('Lỗi', 'Không thể cập nhật', 'error');
      }
    }
  };

  // Nộp form Cập nhật Profile
  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('bio', bio);
    formData.append('specialty', specialty);
    if (imageFile) formData.append('avatar', imageFile);

    try {
      await updateProfile(formData).unwrap();
      Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'Cập nhật hồ sơ thành công!', showConfirmButton: false, timer: 1500 });
    } catch (error) {
      Swal.fire('Lỗi', 'Không thể cập nhật', 'error');
    }
  };

  if (load1 || load2 || load3) return <div className="p-8 text-center font-bold">⏳ Đang tải dữ liệu...</div>;

  return (
    <div className="p-4 sm:p-8 bg-[#f8f9fa] min-h-screen max-w-6xl mx-auto">
      
      {/* 📍 KHU VỰC 1: THỐNG KÊ KPI (Phong cách tối giản, sang trọng) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] font-bold tracking-widest text-gray-400 uppercase">Khách hôm nay</p>
              <p className="text-3xl font-black text-[#0b2a4a] mt-2">{statsData?.todayCount || 0}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 text-lg">👤</div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] font-bold tracking-widest text-gray-400 uppercase">Hoa hồng (H.nay)</p>
              <p className="text-2xl font-black text-emerald-600 mt-2">{(statsData?.todayCommission || 0).toLocaleString()}đ</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 text-lg">💰</div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] font-bold tracking-widest text-gray-400 uppercase">Khách tháng này</p>
              <p className="text-3xl font-black text-[#0b2a4a] mt-2">{statsData?.monthCount || 0}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 text-lg">📅</div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] font-bold tracking-widest text-gray-400 uppercase">Tổng Hoa hồng</p>
              <p className="text-2xl font-black text-emerald-600 mt-2">{(statsData?.monthCommission || 0).toLocaleString()}đ</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 text-lg">💎</div>
          </div>
        </div>
      </div>

      {/* 📍 KHU VỰC 2: THANH CHUYỂN TAB */}
      <div className="flex gap-3 mb-8 border-b border-gray-200 pb-4 overflow-x-auto">
        <button onClick={() => setActiveTab('schedule')} className={`px-6 py-2.5 rounded-full font-bold text-sm transition-all whitespace-nowrap ${activeTab === 'schedule' ? 'bg-[#0b2a4a] text-white shadow-md' : 'text-gray-500 hover:bg-gray-100'}`}>Lịch Cắt Tóc</button>
        <button onClick={() => setActiveTab('reviews')} className={`px-6 py-2.5 rounded-full font-bold text-sm transition-all whitespace-nowrap ${activeTab === 'reviews' ? 'bg-[#0b2a4a] text-white shadow-md' : 'text-gray-500 hover:bg-gray-100'}`}>Đánh Giá ({reviews.length})</button>
        <button onClick={handleOpenProfile} className={`px-6 py-2.5 rounded-full font-bold text-sm transition-all whitespace-nowrap ${activeTab === 'profile' ? 'bg-[#0b2a4a] text-white shadow-md' : 'text-gray-500 hover:bg-gray-100'}`}>Hồ Sơ Của Tôi</button>
      </div>

      {/* 📍 TAB 1: LỊCH CẮT */}
      {activeTab === 'schedule' && (
        <div className="animate-fade-in">
          {/* Thanh chọn ngày tinh tế */}
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-black text-xl text-[#0b2a4a]">Danh sách đặt lịch</h3>
            <div className="bg-white px-4 py-2 rounded-xl shadow-sm border border-gray-200 flex items-center gap-2">
              <span className="text-gray-400">📅</span>
              <input 
                type="date" 
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="text-sm font-bold text-[#0b2a4a] outline-none bg-transparent cursor-pointer"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {schedules.length === 0 ? (
              <div className="col-span-full bg-white p-10 rounded-2xl border border-gray-100 text-center">
                <p className="text-gray-400 font-medium">Không có lịch hẹn nào trong ngày này.</p>
              </div>
            ) : schedules.map((item: any) => (
              <div key={item._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow flex flex-col">
                {/* Header thẻ: Dùng màu Navy chủ đạo nếu đã chốt, xám nhẹ nếu trạng thái khác */}
                <div className={`p-4 ${item.status === 'confirmed' ? 'bg-[#0b2a4a]' : 'bg-gray-100'} flex justify-between items-center`}>
                  <span className={`font-black text-xl ${item.status === 'confirmed' ? 'text-white' : 'text-gray-600'}`}>
                    {new Date(item.startTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                  </span>
                  <span className={`text-[10px] uppercase font-bold px-2.5 py-1 rounded-full ${item.status === 'confirmed' ? 'bg-white/20 text-white' : 'bg-gray-200 text-gray-500'}`}>
                    {item.status}
                  </span>
                </div>
                
                {/* Nội dung thẻ */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-[11px] text-gray-400 font-bold uppercase tracking-wider mb-1">Khách hàng</p>
                    <p className="text-[#0b2a4a] font-bold text-sm mb-4">{item.user?.name} <span className="text-gray-500 font-medium">({item.user?.phone})</span></p>
                    
                    <p className="text-[11px] text-gray-400 font-bold uppercase tracking-wider mb-1">Dịch vụ</p>
                    <p className="text-gray-800 font-medium text-sm">{item.service?.name}</p>
                  </div>

                  {item.status === 'confirmed' && (
                    <div className="flex gap-3 mt-6 pt-4 border-t border-gray-100">
                      <button onClick={() => handleUpdate(item._id, 'completed', 'Hoàn thành')} className="flex-1 bg-[#0b2a4a] hover:bg-[#081e36] text-white font-bold py-2.5 rounded-xl text-xs uppercase transition-colors">
                        Hoàn thành
                      </button>
                      <button onClick={() => handleUpdate(item._id, 'no-show', 'Khách vắng mặt')} className="flex-1 bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold py-2.5 rounded-xl text-xs uppercase transition-colors">
                        Vắng mặt
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 📍 TAB 2: ĐÁNH GIÁ */}
      {activeTab === 'reviews' && (
        <div className="bg-white p-2 sm:p-6 rounded-2xl shadow-sm border border-gray-100 animate-fade-in">
          {reviews.length === 0 ? <p className="text-gray-500 text-center p-6">Chưa có đánh giá nào.</p> : (
            <div className="space-y-6">
              {reviews.map((rev: any) => (
                <div key={rev._id} className="border-b border-gray-100 pb-5 last:border-0">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-bold text-[#0b2a4a] text-lg">{rev.user?.name || 'Khách ẩn danh'}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <p className="text-xs text-gray-400 font-medium">{new Date(rev.createdAt).toLocaleDateString('vi-VN')}</p>
                        {rev.service?.name && (
                          <>
                            <span className="text-gray-300 text-xs">•</span>
                            <span className="text-[10px] font-bold uppercase px-2 py-0.5 bg-gray-100 text-gray-600 rounded">
                              {rev.service.name}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="text-yellow-400 text-sm tracking-widest">{'⭐'.repeat(rev.rating)}</div>
                  </div>
                  <p className="text-gray-600 text-sm italic mt-3 bg-gray-50 p-4 rounded-xl border border-gray-100">"{rev.comment}"</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 📍 TAB 3: SỬA HỒ SƠ */}
      {activeTab === 'profile' && (
        <form onSubmit={handleProfileSubmit} className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-gray-100 max-w-2xl animate-fade-in">
          <div className="flex items-center gap-6 mb-8">
            <div className="w-24 h-24 rounded-full bg-gray-100 overflow-hidden border-4 border-white shadow-md shrink-0">
              <img src={imageFile ? URL.createObjectURL(imageFile) : (profile?.avatar || 'https://via.placeholder.com/150')} alt="Avatar" className="w-full h-full object-cover"/>
            </div>
            <div>
              <p className="font-black text-2xl text-[#0b2a4a]">{profile?.user?.name}</p>
              <button type="button" onClick={() => fileInputRef.current?.click()} className="mt-3 text-xs font-bold border border-gray-200 text-gray-600 px-4 py-2 rounded-full hover:bg-gray-50 transition-colors">Thay đổi ảnh đại diện</button>
              <input type="file" ref={fileInputRef} onChange={(e) => setImageFile(e.target.files?.[0] || null)} hidden accept="image/*" />
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-[#0b2a4a] uppercase mb-2">Giới thiệu bản thân (Bio)</label>
              <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={3} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#0b2a4a]/20 focus:border-[#0b2a4a] outline-none text-sm" placeholder="VD: Đam mê tạo kiểu..." />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#0b2a4a] uppercase mb-2">Sở trường (Cách nhau dấu phẩy)</label>
              <input type="text" value={specialty} onChange={(e) => setSpecialty(e.target.value)} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#0b2a4a]/20 focus:border-[#0b2a4a] outline-none text-sm" placeholder="VD: Fade, Uốn, Nhuộm..." />
            </div>
            <button type="submit" disabled={isUpdating} className="w-full sm:w-auto bg-[#0b2a4a] text-white font-bold uppercase text-sm px-8 py-3.5 rounded-xl hover:bg-[#081e36] transition-colors shadow-md mt-4">
              {isUpdating ? 'Đang lưu...' : 'Lưu thay đổi'}
            </button>
          </div>
        </form>
      )}
    </div>
  );

}