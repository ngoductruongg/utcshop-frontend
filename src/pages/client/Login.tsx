import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLoginMutation } from '../../Api/authApi';
import { useDispatch } from 'react-redux';
import { setCredentials } from '../../App/slices/authSlice';

// 📍 IMPORT THƯ VIỆN SWEETALERT2
import Swal from 'sweetalert2';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  
  const [loginApi, { isLoading }] = useLoginMutation();
  const navigate = useNavigate();
  const dispatch = useDispatch(); 

  const validateForm = () => {
    let newErrors: { [key: string]: string } = {};
    let isValid = true;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim()) {
      newErrors.email = 'Vui lòng nhập email';
      isValid = false;
    } else if (!emailRegex.test(email)) {
      newErrors.email = 'Email không hợp lệ (VD: user@gmail.com)';
      isValid = false;
    }

    if (!password) {
      newErrors.password = 'Vui lòng nhập mật khẩu';
      isValid = false;
    } else if (password.length < 6) {
      newErrors.password = 'Mật khẩu phải có ít nhất 6 ký tự';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return; 

    try {
      const result = await loginApi({ email, password }).unwrap();
      
      dispatch(setCredentials({ 
        user: result.user, 
        token: result.token 
      }));

      // 📍 THÔNG BÁO ĐĂNG NHẬP THÀNH CÔNG
      Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'success',
        title: result.user.role === 'admin' ? 'Chào mừng Quản trị viên!' : 'Đăng nhập thành công!',
        showConfirmButton: false,
        timer: 2000,
        timerProgressBar: true,
      });

      if (result.user.role === 'admin') {
        navigate('/admin/services'); 
      } else {
        navigate('/'); 
      }
      
    } catch (error: any) {
      // 📍 XỬ LÝ LỖI TỪ BACKEND TRẢ VỀ
      const errorMessage = error?.data?.message || 'Vui lòng kiểm tra lại email hoặc mật khẩu.';
      const isBlockedError = error?.status === 403; // Bắt lỗi 403 dành riêng cho tài khoản bị khóa

      Swal.fire({
        icon: 'error',
        // Hiển thị tiêu đề tương ứng với loại lỗi
        title: isBlockedError ? 'Tài Khoản Bị Khóa!' : 'Đăng nhập thất bại!',
        text: errorMessage,
        confirmButtonColor: '#0b2a4a',
        confirmButtonText: 'Đã hiểu',
        customClass: {
          popup: 'rounded-3xl'
        }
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
          <div className="w-16 h-16 bg-[#0b2a4a] rounded-2xl mx-auto flex items-center justify-center mb-4 shadow-md rotate-3">
            <span className="text-3xl">✂️</span>
          </div>
          <h2 className="text-3xl font-serif font-black uppercase tracking-widest text-[#0b2a4a]">
            Đăng Nhập
          </h2>
          <p className="text-sm text-gray-500 mt-2 font-medium">Đăng nhập để đặt lịch và mua sắm</p>
        </div>

        <form className="space-y-5" onSubmit={handleSubmit} noValidate>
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

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">
                Mật khẩu <span className="text-red-500">*</span>
              </label>
              <Link to="/forgot-password" className="text-xs font-bold text-[#0b2a4a] hover:text-[#557193] transition-colors">
                Quên mật khẩu?
              </Link>
            </div>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-gray-400">🔑</span>
              <input 
                type="password" 
                className={`block w-full pl-11 pr-4 py-3.5 bg-gray-50 border rounded-xl outline-none transition-all font-medium text-[#0b2a4a] ${
                  errors.password ? 'border-red-400 focus:bg-white focus:ring-2 focus:ring-red-100 focus:border-red-500' : 'border-gray-200 focus:bg-white focus:ring-2 focus:ring-[#0b2a4a]/20 focus:border-[#0b2a4a]'
                }`}
                placeholder="••••••••"
                value={password} 
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) setErrors({...errors, password: ''});
                }}
              />
            </div>
            {errors.password && <p className="text-red-500 text-[11px] font-bold mt-1.5 px-1">{errors.password}</p>}
          </div>

          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full bg-[#0b2a4a] hover:bg-black text-white flex justify-center items-center gap-2 py-4 border border-transparent rounded-xl shadow-lg shadow-[#0b2a4a]/20 text-[14px] font-black uppercase tracking-widest disabled:opacity-70 disabled:cursor-not-allowed transform hover:-translate-y-1 mt-6 transition-all duration-300"
          >
            {isLoading ? <span className="animate-pulse">ĐANG XỬ LÝ...</span> : <>Đăng Nhập <span>➔</span></>}
          </button>
        </form>
        
        <div className="mt-8 pt-6 border-t border-gray-100 text-center">
          <p className="text-sm text-gray-500 font-medium">
            Bạn chưa có tài khoản?{' '}
            <Link to="/register" className="font-black text-[#0b2a4a] hover:text-[#557193] uppercase tracking-wide transition-colors ml-1">
              Đăng ký ngay
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
}