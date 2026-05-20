import React, { useState } from 'react';
// 📍 NHỚ KIỂM TRA ĐƯỜNG DẪN NÀY XEM ĐÃ ĐÚNG VỚI FILE userApi CỦA BẠN CHƯA NHÉ
import { useGetUsersQuery, useUpdateUserRoleMutation, useToggleUserStatusMutation } from '../../Api/userApi'; 

export default function UserManagement() {
  
  // 📍 GỌI API THẬT TỪ BACKEND
  const { data, isLoading, refetch } = useGetUsersQuery();
  const [updateRole] = useUpdateUserRoleMutation();
  const [toggleStatus] = useToggleUserStatusMutation();

  // Dữ liệu từ Backend thường nằm trong biến data.data hoặc trả thẳng về data
  const users = data?.data || data || [];

  const [searchTerm, setSearchTerm] = useState('');

  // 📍 HÀM XỬ LÝ ĐỔI QUYỀN THẬT
  const handleRoleChange = async (id: string, newRole: string) => {
    if (window.confirm(`Bạn có chắc muốn đổi quyền thành ${newRole.toUpperCase()}?`)) {
      try {
        await updateRole({ id, role: newRole }).unwrap();
        alert('Đổi quyền thành công!');
        refetch(); // Tải lại danh sách sau khi đổi
      } catch (error) {
        alert('Có lỗi xảy ra khi đổi quyền!');
      }
    }
  };

  // 📍 HÀM XỬ LÝ KHÓA/MỞ KHÓA TÀI KHOẢN THẬT
  const handleToggleBlock = async (id: string, currentStatus: boolean) => {
    const action = currentStatus ? 'MỞ KHÓA' : 'KHÓA';
    if (window.confirm(`Bạn có chắc muốn ${action} tài khoản này?`)) {
      try {
        await toggleStatus({ id, isBlocked: !currentStatus }).unwrap();
        alert(`${action} thành công!`);
        refetch(); // Tải lại danh sách
      } catch (error) {
        alert('Có lỗi xảy ra khi cập nhật trạng thái!');
      }
    }
  };

  // Lọc tìm kiếm cơ bản (Tìm theo Tên hoặc SĐT)
  const filteredUsers = users.filter((u: any) => 
    (u.name && u.name.toLowerCase().includes(searchTerm.toLowerCase())) || 
    (u.phone && u.phone.includes(searchTerm))
  );

  // Hiệu ứng Loading đẹp mắt trong lúc chờ API trả data
  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-[#f8f9fa]">
        <div className="w-10 h-10 border-4 border-[#0b2a4a] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-8 bg-[#f8f9fa] min-h-screen max-w-7xl mx-auto animate-fade-in">
      
      {/* 📍 Header & Thanh tìm kiếm */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-black text-[#0b2a4a] uppercase tracking-wide">Quản lý Người dùng</h2>
          <p className="text-sm text-gray-500 mt-1">Quản lý tài khoản khách hàng, thợ cắt và phân quyền hệ thống.</p>
        </div>
        
        <div className="w-full sm:w-auto flex items-center bg-white px-4 py-2.5 rounded-full border border-gray-200 shadow-sm focus-within:ring-2 focus-within:ring-blue-100 focus-within:border-blue-500 transition-all">
          <span className="text-gray-400 mr-2">🔍</span>
          <input 
            type="text" 
            placeholder="Tìm theo tên hoặc SĐT..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full sm:w-64 outline-none text-sm font-medium text-[#0b2a4a] bg-transparent"
          />
        </div>
      </div>

      {/* 📍 Bảng danh sách người dùng */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100 text-[11px] uppercase tracking-wider text-gray-500 font-bold">
                <th className="p-4">Khách hàng</th>
                <th className="p-4">Liên hệ</th>
                <th className="p-4 text-center">Vai trò</th>
                <th className="p-4 text-center">Trạng thái</th>
                <th className="p-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-gray-400 font-medium">Không tìm thấy người dùng nào.</td>
                </tr>
              ) : filteredUsers.map((user: any) => (
                <tr key={user._id} className="hover:bg-blue-50/50 transition-colors">
                  
                  {/* Cột 1: Tên & Avatar chữ */}
                  <td className="p-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#0b2a4a] text-white flex items-center justify-center font-bold text-sm shrink-0">
                      {user.name ? user.name.charAt(0).toUpperCase() : '?'}
                    </div>
                    <div>
                      <p className="font-bold text-[#0b2a4a]">{user.name || 'Người dùng ẩn danh'}</p>
                      <p className="text-xs text-gray-400">ID: ...{user._id.slice(-4)}</p>
                    </div>
                  </td>

                  {/* Cột 2: Email & Phone */}
                  <td className="p-4">
                    <p className="text-sm font-medium text-gray-700">{user.phone || 'Chưa cập nhật'}</p>
                    <p className="text-xs text-gray-400">{user.email || 'Chưa cập nhật'}</p>
                  </td>

                  {/* Cột 3: Vai trò (Select Box để đổi quyền nhanh) */}
                  <td className="p-4 text-center">
                    <select 
                      value={user.role || 'user'} 
                      onChange={(e) => handleRoleChange(user._id, e.target.value)}
                      className={`text-xs font-bold uppercase px-3 py-1.5 rounded-full outline-none cursor-pointer appearance-none text-center border-0 ring-1 ring-inset ${
                        user.role === 'admin' ? 'bg-red-50 text-red-700 ring-red-200' : 
                        user.role === 'stylist' ? 'bg-emerald-50 text-emerald-700 ring-emerald-200' : 
                        'bg-gray-100 text-gray-600 ring-gray-200'
                      }`}
                    >
                      <option value="user">Khách hàng</option>
                      <option value="stylist">Thợ cắt (Stylist)</option>
                      <option value="admin">Quản trị viên</option>
                    </select>
                  </td>

                  {/* Cột 4: Trạng thái */}
                  <td className="p-4 text-center">
                    <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full ${user.isBlocked ? 'bg-rose-100 text-rose-600' : 'bg-green-100 text-green-600'}`}>
                      {user.isBlocked ? 'Đang bị khóa' : 'Hoạt động'}
                    </span>
                  </td>

                  {/* Cột 5: Nút thao tác */}
                  <td className="p-4 text-right">
                    <button 
                      onClick={() => handleToggleBlock(user._id, user.isBlocked)}
                      className={`text-xs font-bold px-4 py-2 rounded-xl transition-colors ${
                        user.isBlocked 
                        ? 'bg-[#0b2a4a] hover:bg-[#081e36] text-white' 
                        : 'bg-rose-50 hover:bg-rose-100 text-rose-600'
                      }`}
                    >
                      {user.isBlocked ? 'Mở Khóa' : 'Khóa Tài Khoản'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}