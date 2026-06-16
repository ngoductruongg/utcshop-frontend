import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useRegisterMutation } from '../../Api/authApi';
import Swal from 'sweetalert2'; // 📍 BỔ SUNG: Import SweetAlert2

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState(''); 
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const [registerApi, { isLoading }] = useRegisterMutation();
  const navigate = useNavigate();

  const validateForm = () => {
    let newErrors: { [key: string]: string } = {};
    let isValid = true;

    // 1. Check Tên
    if (!name.trim()) {
      newErrors.name = 'Vui lòng nhập họ và tên';
      isValid = false;
    }

    // 2. Check Email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim()) {
      newErrors.email = 'Vui lòng nhập email';
      isValid = false;
    } else if (!emailRegex.test(email)) {
      newErrors.email = 'Email không hợp lệ (VD: user@gmail.com)';
      isValid = false;
    }

    // 3. Check Số điện thoại (📍 SỬA: Bắt đầu bằng 0 và có 10 chữ số)
    const phoneRegex = /^0[0-9]{9}$/;
    if (!phone.trim()) {
      newErrors.phone = 'Vui lòng nhập số điện thoại';
      isValid = false;
    } else if (!phoneRegex.test(phone)) {
      newErrors.phone = 'Số điện thoại phải bắt đầu bằng số 0 và có đúng 10 chữ số';
      isValid = false;
    }

    // 4. Check Mật khẩu
    if (!password) {
      newErrors.password = 'Vui lòng nhập mật khẩu';
      isValid = false;
    } else if (password.length < 6) {
      newErrors.password = 'Mật khẩu phải có ít nhất 6 ký tự';
      isValid = false;
    }

    // 5. Check Xác nhận mật khẩu
    if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Mật khẩu nhập lại không khớp';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return; 
    }

    try {
      await registerApi({ name, email, phone, password }).unwrap(); 
      
      // 📍 SỬA: Đổi từ alert sang Swal cho thông báo thành công
      Swal.fire({
        icon: 'success',
        title: 'Thành công!',
        text: '🎉 Đăng ký thành công! Đang chuyển đến trang đăng nhập...',
        timer: 2000,
        showConfirmButton: false
      }).then(() => {
        navigate('/login');
      });

    } catch (error) {
      // 📍 SỬA: Đổi từ alert sang Swal cho thông báo thất bại
      Swal.fire({
        icon: 'error',
        title: 'Đăng ký thất bại',
        text: '❌ Email hoặc Số điện thoại có thể đã tồn tại!',
        confirmButtonColor: '#0b2a4a'
      });
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(15px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fadeIn 0.5s ease-out forwards;
        }
      `}</style>

      <div className="max-w-md w-full bg-white p-8 sm:p-10 rounded-3xl shadow-2xl shadow-gray-200/50 border border-gray-100 animate-fade-in relative overflow-hidden">
        
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#0b2a4a] via-[#0b2a4a] to-[#2a4d77]"></div>

        <div className="text-center mb-8 mt-2">
          <div className="w-16 h-16 bg-[#0b2a4a] rounded-2xl mx-auto flex items-center justify-center mb-4 shadow-md -rotate-3">
            <span className="text-3xl">📝</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-serif font-black uppercase tracking-widest text-[#0b2a4a]">
            Tạo Tài Khoản
          </h2>
          <p className="text-sm text-gray-500 mt-2 font-medium">Gia nhập hệ thống BarberShop đẳng cấp</p>
        </div>

        <form className="space-y-5" onSubmit={handleSubmit} noValidate>
          {/* Ô Nhập Họ Tên */}
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
              Họ và tên <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-gray-400">👤</span>
              <input 
                type="text" 
                className={`block w-full pl-11 pr-4 py-3.5 bg-gray-50 border rounded-xl outline-none transition-all font-medium text-[#0b2a4a] ${
                  errors.name ? 'border-red-400 focus:bg-white focus:ring-2 focus:ring-red-100 focus:border-red-500' : 'border-gray-200 focus:bg-white focus:ring-2 focus:ring-[#0b2a4a]/20 focus:border-[#0b2a4a]'
                }`}
                placeholder="Nguyễn Văn A"
                value={name} 
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors({...errors, name: ''}); 
                }}
              />
            </div>
            {errors.name && <p className="text-red-500 text-[11px] font-bold mt-1.5 px-1">{errors.name}</p>}
          </div>

          {/* Ô Nhập Email */}
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
              Email <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-gray-400">✉️</span>
              <input 
                type="email" 
                className={`block w-full pl-11 pr-4 py-3.5 bg-gray-50 border rounded-xl outline-none transition-all font-medium text-[#0b2a4a] ${
                  errors.email ? 'border-red-400 focus:bg-white focus:ring-2 focus:ring-red-100 focus:border-red-500' : 'border-gray-200 focus:bg-white focus:ring-2 focus:ring-[#0b2a4a]/20 focus:border-[#0b2a4a]'
                }`}
                placeholder="nhapemail@gmail.com"
                value={email} 
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors({...errors, email: ''});
                }}
              />
            </div>
            {errors.email && <p className="text-red-500 text-[11px] font-bold mt-1.5 px-1">{errors.email}</p>}
          </div>
          
          {/* Ô Nhập Số Điện Thoại */}
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
              Số điện thoại <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-gray-400">📞</span>
              <input 
                type="tel" 
                maxLength={10}
                className={`block w-full pl-11 pr-4 py-3.5 bg-gray-50 border rounded-xl outline-none transition-all font-medium text-[#0b2a4a] ${
                  errors.phone ? 'border-red-400 focus:bg-white focus:ring-2 focus:ring-red-100 focus:border-red-500' : 'border-gray-200 focus:bg-white focus:ring-2 focus:ring-[#0b2a4a]/20 focus:border-[#0b2a4a]'
                }`}
                placeholder="0912345678"
                value={phone} 
                onChange={(e) => {
                  const val = e.target.value.replace(/[^0-9]/g, '');
                  setPhone(val);
                  if (errors.phone) setErrors({...errors, phone: ''});
                }}
              />
            </div>
            {errors.phone && <p className="text-red-500 text-[11px] font-bold mt-1.5 px-1">{errors.phone}</p>}
          </div>

          {/* Ô Nhập Mật Khẩu */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                Mật khẩu <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">🔑</span>
                <input 
                  type="password" 
                  className={`block w-full pl-10 pr-3 py-3.5 bg-gray-50 border rounded-xl outline-none transition-all font-medium text-[#0b2a4a] text-sm ${
                    errors.password ? 'border-red-400 focus:bg-white focus:ring-2 focus:ring-red-100 focus:border-red-500' : 'border-gray-200 focus:bg-white focus:ring-2 focus:ring-[#0b2a4a]/20 focus:border-[#0b2a4a]'
                  }`}
                  placeholder="Ít nhất 6 ký tự"
                  value={password} 
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors({...errors, password: ''});
                  }}
                />
              </div>
              {errors.password && <p className="text-red-500 text-[10px] font-bold mt-1.5 px-1 leading-tight">{errors.password}</p>}
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                Xác nhận pass <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">🔐</span>
                <input 
                  type="password" 
                  className={`block w-full pl-10 pr-3 py-3.5 bg-gray-50 border rounded-xl outline-none transition-all font-medium text-[#0b2a4a] text-sm ${
                    errors.confirmPassword ? 'border-red-400 focus:bg-white focus:ring-2 focus:ring-red-100 focus:border-red-500' : 'border-gray-200 focus:bg-white focus:ring-2 focus:ring-[#0b2a4a]/20 focus:border-[#0b2a4a]'
                  }`}
                  placeholder="Nhập lại pass"
                  value={confirmPassword} 
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (errors.confirmPassword) setErrors({...errors, confirmPassword: ''});
                  }}
                />
              </div>
              {errors.confirmPassword && <p className="text-red-500 text-[10px] font-bold mt-1.5 px-1 leading-tight">{errors.confirmPassword}</p>}
            </div>
          </div>

          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full bg-[#0b2a4a] hover:bg-black text-white flex justify-center items-center gap-2 py-4 border border-transparent rounded-xl shadow-lg shadow-[#0b2a4a]/20 text-[14px] font-black uppercase tracking-widest disabled:opacity-70 disabled:cursor-not-allowed transform hover:-translate-y-1 mt-6 transition-all duration-300"
          >
            {isLoading ? (
              <span className="animate-pulse">ĐANG XỬ LÝ...</span>
            ) : (
              <>Đăng ký ngay <span>➔</span></>
            )}
          </button>
        </form>
        
        <div className="mt-8 pt-6 border-t border-gray-100 text-center">
          <p className="text-sm text-gray-500 font-medium">
            Đã có tài khoản?{' '}
            <Link to="/login" className="font-black text-[#0b2a4a] hover:text-[#557193] uppercase tracking-wide transition-colors ml-1">
              Đăng nhập ngay
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
}