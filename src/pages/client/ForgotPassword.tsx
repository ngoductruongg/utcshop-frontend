import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForgotPasswordMutation, useResetPasswordMutation } from '../../Api/authApi';

export default function ForgotPassword() {
  const navigate = useNavigate();
  
  // Các state lưu trữ dữ liệu form
  const [step, setStep] = useState(1); // Bước 1: Nhập Email | Bước 2: Nhập OTP & Pass mới
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Lấy hàm gọi API từ Redux
  const [forgotPassword, { isLoading: isSendingOTP }] = useForgotPasswordMutation();
  const [resetPassword, { isLoading: isResetting }] = useResetPasswordMutation();

  // Xử lý Bước 1: Gửi yêu cầu lấy OTP
  const handleRequestOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.endsWith('@gmail.com')) {
      alert('Vui lòng nhập đúng định dạng @gmail.com!');
      return;
    }

    try {
      const res = await forgotPassword({ email }).unwrap();
      alert(res.message); 
      setStep(2); 
    } catch (error: any) {
      alert(error.data?.message || 'Lỗi hệ thống. Không thể gửi email!');
    }
  };

  // Xử lý Bước 2: Đổi mật khẩu
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (newPassword !== confirmPassword) {
      alert('Mật khẩu nhập lại không khớp!');
      return;
    }

    try {
      const res = await resetPassword({ email, otp, newPassword }).unwrap();
      alert(res.message); 
      navigate('/login'); 
    } catch (error: any) {
      alert(error.data?.message || 'Mã OTP không hợp lệ hoặc đã hết hạn!');
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      
      {/* 📍 CSS TOÀN CỤC CHO TRANG NÀY */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(15px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fadeIn 0.4s ease-out forwards;
        }
      `}</style>

      <div className="max-w-md w-full bg-white p-8 sm:p-10 rounded-3xl shadow-2xl shadow-gray-200/50 border border-gray-100 animate-fade-in relative overflow-hidden">
        
        {/* Dải line trang trí trên cùng */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#0b2a4a] via-[#0b2a4a] to-[#2a4d77]"></div>

        {/* Header Form */}
        <div className="text-center mb-8 mt-2">
          <div className="w-16 h-16 bg-[#0b2a4a] rounded-2xl mx-auto flex items-center justify-center mb-4 shadow-md rotate-3">
            <span className="text-3xl">{step === 1 ? '🔐' : '🔑'}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-serif font-black uppercase tracking-widest text-[#0b2a4a]">
            {step === 1 ? 'Quên Mật Khẩu' : 'Đặt Lại Mật Khẩu'}
          </h2>
          <p className="text-sm text-gray-500 mt-3 font-medium leading-relaxed px-2">
            {step === 1 
              ? 'Vui lòng nhập email của bạn để nhận mã OTP khôi phục tài khoản.' 
              : <>Mã OTP gồm 6 chữ số đã được gửi đến email <br/><span className="text-[#0b2a4a] font-bold">{email}</span></>}
          </p>
        </div>

        {/* ========================================== */}
        {/* FORM BƯỚC 1: NHẬP EMAIL */}
        {/* ========================================== */}
        {step === 1 && (
          <form onSubmit={handleRequestOTP} className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                Email đăng ký <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-gray-400">✉️</span>
                <input 
                  type="email" 
                  required 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#0b2a4a]/20 focus:border-[#0b2a4a] outline-none transition-all font-medium text-[#0b2a4a]"
                  placeholder="VD: nguyenvana@gmail.com"
                />
              </div>
            </div>

            <button 
              type="submit" 
              disabled={isSendingOTP}
              className="w-full bg-[#0b2a4a] hover:bg-black text-white flex justify-center items-center gap-2 py-4 rounded-xl shadow-lg shadow-[#0b2a4a]/20 text-[14px] font-black uppercase tracking-widest disabled:opacity-70 disabled:cursor-not-allowed transform hover:-translate-y-1 transition-all duration-300"
            >
              {isSendingOTP ? <span className="animate-pulse">ĐANG GỬI MÃ...</span> : <>Gửi mã OTP <span>➔</span></>}
            </button>
          </form>
        )}

        {/* ========================================== */}
        {/* FORM BƯỚC 2: NHẬP OTP & PASS MỚI */}
        {/* ========================================== */}
        {step === 2 && (
          <form onSubmit={handleResetPassword} className="space-y-5 animate-fade-in">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Mã OTP (6 chữ số) <span className="text-red-500">*</span></label>
              <input 
                type="text" 
                required 
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="w-full px-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#0b2a4a]/20 focus:border-[#0b2a4a] outline-none text-center text-2xl font-black tracking-[0.5em] text-[#0b2a4a] transition-all"
                placeholder="------"
              />
            </div>
            
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Mật khẩu mới <span className="text-red-500">*</span></label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-gray-400">🔑</span>
                <input 
                  type="password" 
                  required 
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="block w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#0b2a4a]/20 focus:border-[#0b2a4a] outline-none transition-all font-medium text-[#0b2a4a]"
                  placeholder="Nhập mật khẩu mới"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Nhập lại mật khẩu mới <span className="text-red-500">*</span></label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-gray-400">🔑</span>
                <input 
                  type="password" 
                  required 
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="block w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#0b2a4a]/20 focus:border-[#0b2a4a] outline-none transition-all font-medium text-[#0b2a4a]"
                  placeholder="Nhập lại cho khớp"
                />
              </div>
            </div>

            <button 
              type="submit" 
              disabled={isResetting}
              className="w-full bg-[#0b2a4a] hover:bg-black text-white flex justify-center items-center gap-2 py-4 rounded-xl shadow-lg shadow-[#0b2a4a]/20 text-[14px] font-black uppercase tracking-widest disabled:opacity-70 disabled:cursor-not-allowed transform hover:-translate-y-1 mt-6 transition-all duration-300"
            >
              {isResetting ? <span className="animate-pulse">ĐANG XỬ LÝ...</span> : '💾 LƯU MẬT KHẨU MỚI'}
            </button>
            
            <button 
              type="button" 
              onClick={() => setStep(1)}
              className="w-full text-gray-400 hover:text-[#0b2a4a] text-xs font-black uppercase tracking-widest pt-4 pb-2 transition-colors flex items-center justify-center gap-2"
            >
              <span>←</span> QUAY LẠI ĐỔI EMAIL
            </button>
          </form>
        )}

        {/* Nút quay về Đăng nhập chung */}
        {step === 1 && (
          <div className="mt-8 pt-6 border-t border-gray-100 text-center">
            <p className="text-sm text-gray-500 font-medium">
              Bạn nhớ lại mật khẩu rồi?{' '}
              <Link to="/login" className="font-black text-[#0b2a4a] hover:text-[#557193] uppercase tracking-wide transition-colors ml-1">
                Đăng nhập ngay
              </Link>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}