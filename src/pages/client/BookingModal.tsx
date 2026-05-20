import { useState, useEffect } from 'react';
import { useCreateBookingMutation, useGetBusyTimesQuery } from '../../Api/bookingApi'; 
import { useGetStylistsQuery } from '../../Api/stylistApi'; 
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import type { RootState } from '../../App/store';
import Swal from 'sweetalert2';

// --- BIẾN CẤU HÌNH SERVER ---
const BACKEND_URL = 'http://localhost:5000'; 

// 1. Hàm tạo danh sách 7 ngày tới
const getNext7Days = () => {
  const days = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const dateString = d.toISOString().split('T')[0]; 
    const displayDay = i === 0 ? 'Hôm nay' : i === 1 ? 'Ngày mai' : `Thứ ${d.getDay() === 0 ? 'CN' : d.getDay() + 1}`;
    const displayDate = `${d.getDate()}/${d.getMonth() + 1}`;
    days.push({ dateString, displayDay, displayDate });
  }
  return days;
};

// 2. Hàm tạo khung giờ (08:00 -> 20:30)
const generateTimeSlots = () => {
  const slots = [];
  for (let h = 8; h <= 20; h++) {
    const hour = h.toString().padStart(2, '0');
    slots.push(`${hour}:00`);
    slots.push(`${hour}:30`);
  }
  return slots;
};

export default function BookingModal({ isOpen, onClose, serviceId, serviceName }: any) {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);
  
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [selectedStylist, setSelectedStylist] = useState('');
  const [note, setNote] = useState('');

  const days = getNext7Days();
  const timeSlots = generateTimeSlots();

  // API Hooks
  const [createBooking, { isLoading }] = useCreateBookingMutation();
  const { data: stylistData, isLoading: isLoadingStylists } = useGetStylistsQuery();
  const stylists = stylistData?.data?.filter((s: any) => s.isAvailable) || [];

  // GỌI API LẤY GIỜ BẬN CỦA THỢ TRONG NGÀY
  const { data: busyData } = useGetBusyTimesQuery(
    { stylistId: selectedStylist, date: selectedDate },
    { 
      skip: !selectedStylist || !selectedDate,
      pollingInterval: 10000 
    } 
  );
  
  const busyTimes = busyData?.data || [];

  // Reset Modal
  useEffect(() => {
    if (isOpen) {
      const initialDays = getNext7Days(); // Lấy ngày hôm nay
      setSelectedDate(initialDays[0].dateString);
      setSelectedTime('');
      setSelectedStylist(''); 
      setNote('');
    }
  }, [isOpen]); // 📍 CHỈ ĐỂ LẠI isOpen Ở ĐÂY, TUYỆT ĐỐI BỎ CHỮ 'days' ĐI

  // HÀM KIỂM TRA KHÓA KHUNG GIỜ
  const isSlotDisabled = (timeLabel: string) => {
    const now = new Date();
    const slotDateTime = new Date(`${selectedDate}T${timeLabel}:00`);
    
    if (slotDateTime.getTime() < now.getTime()) {
      return true; 
    }

    if (busyTimes.length === 0) return false;

    const slotStartMs = slotDateTime.getTime();
    const durationInMs = 30 * 60 * 1000; 
    const slotEndMs = slotStartMs + durationInMs;

    const isOverlapping = busyTimes.some((busy: any) => {
      const busyStartMs = new Date(busy.startTime).getTime();
      const busyEndMs = new Date(busy.endTime).getTime();
      return (slotStartMs < busyEndMs) && (slotEndMs > busyStartMs);
    });

    return isOverlapping;
  };

  const handleSubmit = async () => {
    if (!isAuthenticated) {
      Swal.fire({
        icon: 'warning',
        title: 'Chưa đăng nhập!',
        text: 'Vui lòng đăng nhập tài khoản để tiến hành đặt lịch.',
        confirmButtonColor: '#0b2a4a',
        confirmButtonText: 'Đăng nhập ngay',
        customClass: { popup: 'rounded-3xl' }
      }).then(() => {
        navigate('/login');
      });
      return;
    }

    if (!selectedStylist) {
      Swal.fire({
        icon: 'info',
        title: 'Thiếu thông tin',
        text: 'Vui lòng chọn Stylist (Thợ cắt tóc) phục vụ bạn!',
        confirmButtonColor: '#0b2a4a',
        customClass: { popup: 'rounded-3xl' }
      });
      return;
    }

    if (!selectedTime) {
      Swal.fire({
        icon: 'info',
        title: 'Thiếu thông tin',
        text: 'Vui lòng chọn khung giờ bạn muốn đến!',
        confirmButtonColor: '#0b2a4a',
        customClass: { popup: 'rounded-3xl' }
      });
      return;
    }

    const startDateTimeString = `${selectedDate}T${selectedTime}:00`;
    const startTimeObj = new Date(startDateTimeString);

    try {
      await createBooking({
        user: (user as any)?.id || (user as any)?._id,
        service: serviceId,
        stylist: selectedStylist,              
        startTime: startTimeObj.toISOString(), 
        note 
      }).unwrap();
      
      Swal.fire({
        icon: 'success',
        title: '🎉 Đặt lịch thành công!',
        text: 'Cảm ơn bạn. Vui lòng đến đúng giờ hẹn nhé!', 
        confirmButtonColor: '#0b2a4a',
        confirmButtonText: 'Tuyệt vời',
        customClass: { popup: 'rounded-3xl' }
      }).then(() => {
        onClose(); 
      });

    } catch (error: any) {
      Swal.fire({
        icon: 'error',
        title: 'Đặt lịch thất bại!',
        text: error.data?.message || 'Lỗi hệ thống. Vui lòng thử lại!',
        confirmButtonColor: '#0b2a4a',
        customClass: { popup: 'rounded-3xl' }
      });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-[#0b2a4a]/80 z-50 flex items-end sm:items-center justify-center sm:p-4 transition-opacity backdrop-blur-sm">
      <div className="bg-white w-full sm:max-w-2xl sm:rounded-3xl rounded-t-3xl shadow-2xl overflow-hidden animate-slide-up sm:animate-fade-in flex flex-col max-h-[95vh] relative">
        
        {/* Đường viền gradient trên cùng */}
        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-[#0b2a4a] to-[#926533]"></div>

        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50 mt-1.5">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-[#0b2a4a] uppercase tracking-widest border-l-4 border-[#926533] pl-3">
              Đặt Lịch Dịch Vụ
            </h2>
            <p className="text-[#926533] font-black text-sm uppercase tracking-wider pl-4 mt-1">{serviceName}</p>
          </div>
          <button onClick={onClose} className="w-10 h-10 flex items-center justify-center rounded-full bg-white text-gray-400 hover:text-red-500 hover:bg-red-50 border border-gray-200 text-2xl font-bold transition-colors">
            &times;
          </button>
        </div>

        {/* Content */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-8 custom-scrollbar">
          
          {/* ================= CHỌN THỢ ================= */}
          <section>
            <h3 className="text-sm font-black text-gray-500 uppercase tracking-widest mb-4 flex items-center gap-2">
              <span className="text-lg">💇‍♂️</span> Chọn Thợ Cắt
            </h3>
            {isLoadingStylists ? (
              <div className="py-4 text-center text-[#0b2a4a] font-bold animate-pulse">Đang tải danh sách thợ...</div>
            ) : (
              <div className="flex gap-4 overflow-x-auto pb-4 pt-2 px-1 custom-scrollbar">
                {stylists.map((profile: any) => {
                  
                  const rawAvatar = profile.avatar || profile.user?.avatar;
                  let realImage = null;
                  
                  if (rawAvatar) {
                    if (rawAvatar.startsWith('http')) {
                      realImage = rawAvatar;
                    } else {
                      const formattedPath = rawAvatar.startsWith('/') ? rawAvatar : `/${rawAvatar}`;
                      realImage = `${BACKEND_URL}${formattedPath}`;
                    }
                  }

                  const fallbackImage = `https://ui-avatars.com/api/?name=${profile.user.name}&background=0b2a4a&color=fff&size=150`;

                  return (
                    <button
                      key={profile.user._id}
                      onClick={() => {
                        setSelectedStylist(profile.user._id);
                        setSelectedTime(''); 
                      }}
                      className={`relative flex-shrink-0 flex flex-col items-center p-1.5 w-28 rounded-2xl border-2 transition-all duration-300 ${
                        selectedStylist === profile.user._id 
                          ? 'border-[#0b2a4a] bg-blue-50/30 text-[#0b2a4a] shadow-lg transform scale-105' 
                          : 'border-gray-100 bg-white hover:border-[#926533]/50 text-gray-700 hover:shadow-md'
                      }`}
                    >
                      <img 
                        src={realImage || fallbackImage} 
                        alt={profile.user.name} 
                        className="w-full h-28 rounded-xl object-cover shadow-sm mb-2 bg-gray-50 border border-gray-100"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = fallbackImage;
                        }}
                      />
                      <span className="font-black text-[11px] uppercase tracking-wider text-center w-full truncate pb-1 px-1">
                        {profile.user.name}
                      </span>
                      
                      {selectedStylist === profile.user._id && (
                        <div className="absolute -top-2 -right-2 bg-[#926533] text-white rounded-full p-1 shadow-md border-2 border-white">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* ================= CHỌN NGÀY ================= */}
          <section>
            <h3 className="text-sm font-black text-gray-500 uppercase tracking-widest mb-4 flex items-center gap-2">
              <span className="text-lg">📅</span> Chọn Ngày Hẹn
            </h3>
            <div className="flex gap-3 overflow-x-auto pb-3 custom-scrollbar px-1">
              {days.map((d, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setSelectedDate(d.dateString);
                    setSelectedTime(''); 
                  }}
                  className={`flex-shrink-0 flex flex-col items-center justify-center w-[100px] py-3 rounded-2xl border-2 transition-all duration-300 ${
                    selectedDate === d.dateString 
                      ? 'border-[#0b2a4a] bg-[#0b2a4a] text-[#F5D580] shadow-md transform scale-105' 
                      : 'border-gray-100 bg-white hover:border-[#926533]/50 text-gray-500 hover:text-[#0b2a4a] hover:bg-gray-50'
                  }`}
                >
                  <span className="font-bold text-[11px] uppercase tracking-widest mb-1 opacity-90">{d.displayDay}</span>
                  <span className="text-lg font-black">{d.displayDate}</span>
                </button>
              ))}
            </div>
          </section>

          {/* ================= CHỌN GIỜ ================= */}
          <section>
            <h3 className="text-sm font-black text-gray-500 uppercase tracking-widest mb-4 flex items-center gap-2">
              <span className="text-lg">⏰</span> Chọn Khung Giờ
            </h3>
            
            {!selectedStylist ? (
               <div className="bg-orange-50 text-orange-700 p-4 rounded-xl text-xs font-bold uppercase tracking-widest border border-orange-200 text-center flex items-center justify-center gap-2">
                 <span>⚠️</span> Vui lòng chọn Thợ Cắt để xem lịch trống!
               </div>
            ) : (
              <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-3">
                {timeSlots.map((time, index) => {
                  const disabled = isSlotDisabled(time); 
                  
                  return (
                    <button
                      key={index}
                      onClick={() => setSelectedTime(time)}
                      disabled={disabled} 
                      className={`py-2.5 rounded-xl border-2 font-black text-xs transition-all duration-200 ${
                        disabled 
                          ? 'bg-gray-50 border-gray-100 text-gray-300 cursor-not-allowed line-through' 
                          : selectedTime === time
                            ? 'bg-[#0b2a4a] border-[#0b2a4a] text-[#F5D580] shadow-md transform scale-105'
                            : 'bg-white border-gray-200 text-gray-600 hover:border-[#0b2a4a] hover:text-[#0b2a4a] hover:bg-blue-50/30'
                      }`}
                    >
                      {time}
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* ================= GHI CHÚ ================= */}
          <section>
            <h3 className="text-sm font-black text-gray-500 uppercase tracking-widest mb-4 flex items-center gap-2">
              <span className="text-lg">📝</span> Lời Nhắn (Tùy chọn)
            </h3>
            <textarea 
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Bạn muốn yêu cầu kiểu tóc nào, hay có lưu ý gì thêm cho thợ..." 
              className="w-full border-2 border-gray-200 rounded-2xl p-4 text-sm font-medium focus:border-[#0b2a4a] focus:ring-4 focus:ring-[#0b2a4a]/10 outline-none transition-all bg-gray-50/50 focus:bg-white resize-none"
              rows={3}
            ></textarea>
          </section>

        </div>

        {/* Footer */}
        <div className="p-5 border-t border-gray-100 bg-gray-50 flex justify-end gap-3 rounded-b-3xl shrink-0">
          <button 
            onClick={onClose} 
            className="px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest bg-white text-gray-500 hover:text-gray-800 hover:bg-gray-100 border border-gray-200 transition-colors"
          >
            Hủy Bỏ
          </button>
          <button 
            onClick={handleSubmit} 
            disabled={isLoading}
            className="px-8 py-3 rounded-xl font-black text-xs uppercase tracking-widest bg-[#0b2a4a] text-white hover:bg-[#081e36] disabled:bg-gray-400 disabled:shadow-none shadow-lg shadow-[#0b2a4a]/20 transition-all flex items-center gap-2"
          >
            {isLoading ? '⏳ Đang xử lý...' : 'Xác nhận Đặt Lịch'}
          </button>
        </div>

      </div>

      {/* STYLE SCROLLBAR MƯỢT MÀ */}
      <style>{`
        .animate-fade-in { animation: fadeIn 0.3s ease-out forwards; }
        .animate-slide-up { animation: slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        
        .custom-scrollbar::-webkit-scrollbar { height: 6px; width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 8px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
      `}</style>
    </div>
  );
}