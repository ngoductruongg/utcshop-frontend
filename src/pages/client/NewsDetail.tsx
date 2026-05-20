import { useParams, Link } from 'react-router-dom';
import { useGetNewsByIdQuery } from '../../Api/newsApi';

export default function NewsDetail() {
  const { id } = useParams();
  const { data, isLoading, isError } = useGetNewsByIdQuery(id!);
  const BACKEND_URL = 'http://localhost:5000';

  if (isLoading) return <div className="py-20 text-center font-bold text-[#0b2a4a] animate-pulse uppercase tracking-widest">Đang tải bài viết...</div>;
  if (isError || !data?.data) return <div className="py-20 text-center font-bold text-red-500">❌ Không tìm thấy bài viết!</div>;

  const article = data.data;

  return (
    <div className="bg-gray-50 min-h-screen py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Nút quay lại */}
        <Link 
          to="/news" 
          className="text-[#557193] hover:text-[#0b2a4a] text-xs font-black uppercase tracking-widest mb-8 inline-flex items-center gap-2 transition-colors"
        >
          <span>←</span> Quay lại tin tức
        </Link>

        {/* Khung bài viết */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          
          {/* Header Bài viết */}
          <div className="p-8 sm:p-12 pb-0">
            <div className="flex items-center gap-3 text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">
              <span>Admin</span>
              <span>•</span>
              <span>{new Date(article.createdAt).toLocaleDateString('vi-VN')}</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#0b2a4a] leading-tight mb-8">
              {article.title}
            </h1>
          </div>

          {/* Ảnh bìa siêu to khổng lồ */}
          <div className="w-full h-[300px] sm:h-[450px] overflow-hidden">
            <img 
              src={`${BACKEND_URL}${article.thumbnail}`} 
              alt={article.title}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Nội dung bài viết sinh ra từ HTML */}
          <div className="p-8 sm:p-12">
            
            {/* 📍 CSS CUSTOM ĐỂ LÀM ĐẸP NỘI DUNG HTML CỦA REACT-QUILL */}
            <style>
              {`
                .news-content p { margin-bottom: 1.2rem; line-height: 1.8; color: #374151; font-size: 1.1rem; }
                .news-content h1, .news-content h2, .news-content h3 { color: #0b2a4a; font-weight: 900; margin-top: 2rem; margin-bottom: 1rem; }
                .news-content h2 { font-size: 1.75rem; }
                .news-content h3 { font-size: 1.5rem; }
                .news-content img { border-radius: 0.75rem; max-width: 100%; height: auto; margin: 1.5rem 0; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1); }
                .news-content ul, .news-content ol { margin-left: 1.5rem; margin-bottom: 1.5rem; color: #374151; }
                .news-content li { margin-bottom: 0.5rem; }
                .news-content a { color: #3b82f6; text-decoration: underline; font-weight: bold; }
              `}
            </style>

            <div 
              className="news-content"
              dangerouslySetInnerHTML={{ __html: article.content }} 
            />
          </div>
          
        </div>
      </div>
    </div>
  );
}