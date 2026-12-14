import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
  applySeoMeta,
  DEFAULT_DESCRIPTION,
  DEFAULT_ROBOTS,
  DEFAULT_TITLE,
} from 'utils/seo';

const NOINDEX_ROBOTS = 'noindex, nofollow';

const resolveRouteSeo = (pathname) => {
  if (pathname === '/') {
    return {
      title: DEFAULT_TITLE,
      description: DEFAULT_DESCRIPTION,
      canonicalPath: '/',
      robots: DEFAULT_ROBOTS,
    };
  }
  if (pathname === '/subjects') {
    return {
      title: 'Danh Sách Môn Học Trắc Nghiệm VNUA | Quiz VNUA',
      description:
        'Khám phá toàn bộ ngân hàng câu hỏi và đề thi trắc nghiệm các môn học tại Học viện Nông nghiệp Việt Nam (VNUA), phân loại theo chuyên ngành và chương học.',
      canonicalPath: '/subjects',
      robots: DEFAULT_ROBOTS,
    };
  }
  if (/^\/subjects\/[^/]+$/.test(pathname)) {
    return {
      title: 'Chi Tiết Môn Học & Đề Thi Trắc Nghiệm | Quiz VNUA',
      description:
        'Luyện tập theo chương, làm đề thi thử trắc nghiệm và ôn câu sai thông minh theo từng môn học tại Học viện Nông nghiệp Việt Nam (VNUA).',
      canonicalPath: pathname,
      robots: DEFAULT_ROBOTS,
    };
  }
  if (pathname === '/documents') {
    return {
      title: 'Kho Tài Liệu Ôn Thi & Giáo Trình VNUA | Quiz VNUA',
      description:
        'Tổng hợp tài liệu học tập, slide bài giảng, giáo trình và đề cương ôn thi miễn phí dành cho sinh viên Học viện Nông nghiệp Việt Nam.',
      canonicalPath: '/documents',
      robots: DEFAULT_ROBOTS,
    };
  }
  if (pathname === '/rank') {
    return {
      title: 'Bảng Xếp Hạng Ôn Thi Trắc Nghiệm | Quiz VNUA',
      description:
        'Theo dõi bảng xếp hạng sinh viên ôn thi xuất sắc theo tuần, tháng và tổng điểm trên nền tảng Quiz VNUA.',
      canonicalPath: '/rank',
      robots: DEFAULT_ROBOTS,
    };
  }
  if (pathname === '/terms') {
    return {
      title: 'Điều Khoản Sử Dụng | Quiz VNUA',
      description: 'Điều khoản và quy định sử dụng nền tảng ôn thi trắc nghiệm trực tuyến Quiz VNUA.',
      canonicalPath: '/terms',
      robots: DEFAULT_ROBOTS,
    };
  }
  if (pathname === '/privacy') {
    return {
      title: 'Chính Sách Bảo Mật | Quiz VNUA',
      description: 'Chính sách bảo mật và quyền riêng tư dữ liệu người dùng tại Quiz VNUA.',
      canonicalPath: '/privacy',
      robots: DEFAULT_ROBOTS,
    };
  }

  // Các trang xác thực, cá nhân và làm bài thi không cần index
  return {
    title: 'Quiz VNUA',
    description: DEFAULT_DESCRIPTION,
    canonicalPath: pathname,
    robots: NOINDEX_ROBOTS,
  };
};

export default function RouteSeoManager() {
  const { pathname } = useLocation();

  useEffect(() => {
    applySeoMeta(resolveRouteSeo(pathname));
  }, [pathname]);

  return null;
}
