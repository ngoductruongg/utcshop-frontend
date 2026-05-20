import { Link } from 'react-router-dom';
import { useGetNewsQuery } from '../../Api/newsApi';

export default function News() {
  const { data, isLoading } = useGetNewsQuery();
  const newsList = data?.data || [];
  const BACKEND_URL = 'http://localhost:5000'; // Đổi lại nếu backend của bạn chạy port khác

  if (isLoading) return <div className="py-20 text-center font-bold text-[#0b2a4a] animate-pulse uppercase tracking-widest">Đang tải tin tức...</div>;

  return (
    <div className="bg-gray-50 min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Tiêu đề trang */}
        <div className="text-center mb-12">
          <h1 className="text-3xl sm:text-4xl font-black text-[#0b2a4a] uppercase tracking-wider mb-3">
            Tạp chí Grooming
          </h1>
          <p className="text-[#557193] font-medium max-w-2xl mx-auto">
            Cập nhật những xu hướng tóc nam mới nhất và bí quyết chăm sóc vẻ đẹp phái mạnh.
          </p>
        </div>

        {/* Danh sách bài viết */}
        {newsList.length === 0 ? (
          <p className="text-center text-gray-500 font-bold">Chưa có bài viết nào.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {newsList.map((item: any) => (
              <div key={item._id} className="bg-white rounded-2xl shadow-sm hover:shadow-xl border border-gray-100 overflow-hidden group transition-all duration-300 flex flex-col">
                
                {/* Ảnh bìa */}
                <Link to={`/news/${item._id}`} className="h-56 w-full relative overflow-hidden block">
                  <img 
                    src={`${BACKEND_URL}${item.thumbnail}`} 
                    alt={item.title} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-in-out"
                  />
                  <div className="absolute top-4 left-4 bg-yellow-400 text-gray-900 text-[10px] font-black px-3 py-1.5 rounded-md uppercase tracking-widest shadow-sm">
                    Tin Mới
                  </div>
                </Link>

                {/* Nội dung tóm tắt */}
                <div className="p-6 flex flex-col flex-1 justify-between">
                  <div>
                    <p className="text-xs text-gray-400 font-bold mb-2">
                      {new Date(item.createdAt).toLocaleDateString('vi-VN')}
                    </p>
                    <Link to={`/news/${item._id}`}>
                      <h3 className="text-xl font-black text-gray-900 leading-tight line-clamp-2 mb-3 group-hover:text-[#0b2a4a] transition-colors">
                        {item.title}
                      </h3>
                    </Link>
                  </div>
                  
                  <Link 
                    to={`/news/${item._id}`}
                    className="mt-4 text-[#0b2a4a] font-black text-sm uppercase tracking-wider flex items-center gap-2 group-hover:gap-3 transition-all"
                  >
                    Đọc tiếp <span className="text-lg">→</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}