import { PrismaClient, BookCopyStatus } from '@prisma/client';

const prisma = new PrismaClient();

interface SeedBook {
  slug: string;
  title: string;
  author: string;
  category: string;
  categorySlug: string;
  ddcCode: string;
  isbn: string;
  publisher: string;
  publishYear: number;
  description: string;
  coverUrl: string;
  copies: {
    barcode: string;
    shelfLocation: string;
    status: BookCopyStatus;
  }[];
}

const SEED_BOOKS: SeedBook[] = [
  {
    slug: 'kinh-te-hoc-luong-tu',
    title: 'Kinh tế học Lượng tử và Ứng dụng trong Tài chính Hiện đại',
    author: 'GS.TS. Nguyễn Văn An, ThS. Trần Minh Đức',
    category: 'Kinh tế & Quản trị',
    categorySlug: 'kinh-te',
    ddcCode: '330.01 (Kinh tế lượng & Mô hình toán)',
    isbn: '978-604-73-9821-4',
    publisher: 'NXB Đại học Quốc gia TP.HCM',
    publishYear: 2024,
    description:
      'Tài liệu nghiên cứu chuyên sâu về các mô hình xác suất lượng tử áp dụng trong định giá phái sinh, dự báo biến động thị trường tài chính và quản trị rủi ro định lượng.',
    coverUrl:
      'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=600&q=80',
    copies: [
      { barcode: 'UL-BK-202401-A', shelfLocation: 'Tầng 3 • Khu Sách Kinh tế • Kệ E-04', status: BookCopyStatus.AVAILABLE },
      { barcode: 'UL-BK-202401-B', shelfLocation: 'Tầng 3 • Khu Sách Kinh tế • Kệ E-04', status: BookCopyStatus.AVAILABLE },
      { barcode: 'UL-BK-202401-C', shelfLocation: 'Tầng 2 • Phòng Học liệu Sau Đại học', status: BookCopyStatus.AVAILABLE },
      { barcode: 'UL-BK-202401-D', shelfLocation: 'Tầng 3 • Khu Sách Kinh tế • Kệ E-04', status: BookCopyStatus.BORROWED },
    ],
  },
  {
    slug: 'kinh-te-luong-ung-dung',
    title: 'Kinh Tế Lượng Ứng Dụng Trong Phân Tích Chuỗi Thời Gian',
    author: 'GS.TS. Trần Đình Hưng',
    category: 'Kinh tế & Quản trị',
    categorySlug: 'kinh-te',
    ddcCode: '330.028 (Phương pháp định lượng kinh tế)',
    isbn: '978-604-92-8812-7',
    publisher: 'NXB Kinh Tế TP.HCM',
    publishYear: 2024,
    description:
      'Giáo trình ứng dụng các mô hình ARIMA, GARCH và VAR trong phân tích kinh tế vi mô, chuỗi tài chính và dự báo chỉ số vĩ mô quốc gia.',
    coverUrl:
      'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&w=600&q=80',
    copies: [
      { barcode: 'UL-BK-2024-KT01', shelfLocation: 'Tầng 3 • Kệ E-02', status: BookCopyStatus.AVAILABLE },
      { barcode: 'UL-BK-2024-KT02', shelfLocation: 'Tầng 3 • Kệ E-02', status: BookCopyStatus.AVAILABLE },
      { barcode: 'UL-BK-2024-KT03', shelfLocation: 'Tầng 1 • Kệ K-01', status: BookCopyStatus.BORROWED },
    ],
  },
  {
    slug: 'may-hoc-va-tri-tue-nhan-tao',
    title: 'Mô hình Máy học & Trí tuệ Nhân tạo trong Phân tích Dữ liệu Chuỗi thời gian',
    author: 'PGS.TS. Lê Hoàng Nam',
    category: 'Công nghệ & Kỹ thuật Máy tính',
    categorySlug: 'cong-nghe',
    ddcCode: '006.3 (Trí tuệ nhân tạo & Machine Learning)',
    isbn: '978-604-95-1234-5',
    publisher: 'NXB Bách Khoa',
    publishYear: 2024,
    description:
      'Giáo trình chuẩn hóa về mạng nơ-ron sâu RNN, LSTM, Transformer và Foundation Models ứng dụng trong xử lý dữ liệu cảm biến IoT, chuỗi tài chính và nhận diện mẫu.',
    coverUrl:
      'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=600&q=80',
    copies: [
      { barcode: 'UL-BK-2024-44', shelfLocation: 'Tầng 2 • Kệ C-01', status: BookCopyStatus.AVAILABLE },
      { barcode: 'UL-BK-2024-45', shelfLocation: 'Tầng 2 • Kệ C-01', status: BookCopyStatus.AVAILABLE },
      { barcode: 'UL-BK-2024-46', shelfLocation: 'Tầng 1 • Kệ IT-04', status: BookCopyStatus.BORROWED },
    ],
  },
  {
    slug: 'artificial-intelligence-modern-approach',
    title: 'Artificial Intelligence: A Modern Approach (4th Global Ed.)',
    author: 'Stuart Russell, Peter Norvig',
    category: 'Công nghệ & Kỹ thuật Máy tính',
    categorySlug: 'cong-nghe',
    ddcCode: '006.3 (Trí tuệ nhân tạo)',
    isbn: '978-0134610993',
    publisher: 'Pearson Education',
    publishYear: 2024,
    description:
      'Tài liệu kinh điển toàn cầu về cấu trúc tác tử thông minh, thuật toán tìm kiếm Heuristic, học tăng cường, thị giác máy tính và đạo đức AI.',
    coverUrl:
      'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=600&q=80',
    copies: [
      { barcode: 'UL-AI-01', shelfLocation: 'Tầng 2 • Kệ C-08', status: BookCopyStatus.AVAILABLE },
      { barcode: 'UL-AI-02', shelfLocation: 'Tầng 2 • Kệ C-08', status: BookCopyStatus.AVAILABLE },
    ],
  },
  {
    slug: 'quy-hoach-luoi-dien-thong-minh',
    title: 'Quy Hoạch Lưới Điện Thông Minh & Tích Hợp Năng Lượng Tái Tạo',
    author: 'PGS.TS. Nguyễn Văn Thịnh',
    category: 'Công nghệ & Kỹ thuật Máy tính',
    categorySlug: 'cong-nghe',
    ddcCode: '621.31 (Kỹ thuật điện & Lưới điện thông minh)',
    isbn: '978-604-67-1192-3',
    publisher: 'NXB Khoa Học & Kỹ Thuật',
    publishYear: 2023,
    description:
      'Công trình nghiên cứu ứng dụng SCADA, IoT và các thuật toán tối ưu phân bổ phụ tải trong lưới điện tích hợp điện mặt trời và điện gió quy mô lớn.',
    coverUrl:
      'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=600&q=80',
    copies: [
      { barcode: 'UL-EE-2023-01', shelfLocation: 'Tầng 2 • Kệ E-12', status: BookCopyStatus.BORROWED },
      { barcode: 'UL-EE-2023-02', shelfLocation: 'Tầng 2 • Kệ E-12', status: BookCopyStatus.BORROWED },
      { barcode: 'UL-EE-2023-03', shelfLocation: 'Tầng 1 • Kệ K-02', status: BookCopyStatus.BORROWED },
    ],
  },
  {
    slug: 'tac-dong-bien-doi-khi-hau-dbscl',
    title: 'Nghiên cứu Tác động của Biến đổi Khí hậu đến Đồng bằng Sông Cửu Long',
    author: 'TS. Phạm Quốc Hùng',
    category: 'Khoa học – Nghiên cứu & Môi trường',
    categorySlug: 'khoa-hoc',
    ddcCode: '551.6 (Khí tượng học & Biến đổi môi trường)',
    isbn: 'LA-2022-88',
    publisher: 'Đại học Quốc gia Hà Nội',
    publishYear: 2022,
    description:
      'Công trình luận án tiến sĩ phân tích đa kịch bản xâm nhập mặn, sạt lở bờ sông và giải pháp thích ứng sinh kế bền vững cho 13 tỉnh thành ĐBSCL.',
    coverUrl:
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80',
    copies: [
      { barcode: 'UL-TS-2022-01', shelfLocation: 'Phòng Lưu Chiểu Đặc biệt Tầng 4', status: BookCopyStatus.BORROWED },
      { barcode: 'UL-TS-2022-02', shelfLocation: 'Phòng Lưu Chiểu Đặc biệt Tầng 4', status: BookCopyStatus.RESERVED },
    ],
  },
  {
    slug: 'vat-lieu-ban-dan-2d-quang-dien-tu',
    title: 'Nghiên Cứu Vật Liệu Bán Dẫn 2D Thế Hệ Mới Ứng Dụng Trong Quang Điện Tử',
    author: 'TS. Vũ Minh Châu',
    category: 'Khoa học – Nghiên cứu & Môi trường',
    categorySlug: 'khoa-hoc',
    ddcCode: '537.622 (Vật lý chất rắn & Bán dẫn)',
    isbn: '978-604-73-9910-5',
    publisher: 'Viện Vật lý Ứng dụng & NXB ĐHQG',
    publishYear: 2024,
    description:
      'Nghiên cứu chế tạo màng vật liệu graphene, MoS2 và cấu trúc dị thể Van der Waals thế hệ mới cho các cảm biến quang điện tử siêu nhạy.',
    coverUrl:
      'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=600&q=80',
    copies: [
      { barcode: 'UL-TS-2024-42', shelfLocation: 'Tầng 4 • Kệ P-05', status: BookCopyStatus.AVAILABLE },
      { barcode: 'UL-TS-2024-43', shelfLocation: 'Tầng 4 • Kệ P-05', status: BookCopyStatus.AVAILABLE },
    ],
  },
  {
    slug: 'quantum-computing-information-theory',
    title: 'Quantum Computing & Information Theory for Academic Research',
    author: 'Prof. David Vance, Dr. Elena Rostova',
    category: 'Khoa học – Nghiên cứu & Môi trường',
    categorySlug: 'khoa-hoc',
    ddcCode: '004.1 (Máy tính lượng tử & Lý thuyết thông tin)',
    isbn: '978-1-108-49210-2',
    publisher: 'Cambridge University Press',
    publishYear: 2023,
    description:
      'Tài liệu toàn diện về nguyên lý qubit, cổng lượng tử, mã sửa sai lượng tử và giao thức truyền thông lượng tử cho học viên sau đại học.',
    coverUrl:
      'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=600&q=80',
    copies: [
      { barcode: 'UL-OA-2023-99', shelfLocation: 'Thư viện Số Toàn văn', status: BookCopyStatus.AVAILABLE },
    ],
  },
  {
    slug: 'rung-na-uy',
    title: 'Rừng Na Uy (Norwegian Wood)',
    author: 'Haruki Murakami',
    category: 'Văn học & Nghệ thuật',
    categorySlug: 'van-hoc',
    ddcCode: '895.6 (Văn học Nhật Bản)',
    isbn: '978-604-98-3210-6',
    publisher: 'NXB Hội Nhà Văn (Bản dịch Trịnh Lữ)',
    publishYear: 2022,
    description:
      'Kiệt tác văn học kinh điển của Haruki Murakami về tuổi trẻ, nỗi cô đơn, những rung động sâu sắc và hành trình tìm kiếm ý nghĩa cuộc sống tại Tokyo thập niên 1960.',
    coverUrl:
      'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=600&q=80',
    copies: [
      { barcode: 'UL-VH-2022-01', shelfLocation: 'Tầng 1 • Kệ VH-03', status: BookCopyStatus.AVAILABLE },
      { barcode: 'UL-VH-2022-02', shelfLocation: 'Tầng 1 • Kệ VH-03', status: BookCopyStatus.AVAILABLE },
      { barcode: 'UL-VH-2022-03', shelfLocation: 'Tầng 1 • Kệ VH-01', status: BookCopyStatus.BORROWED },
    ],
  },
  {
    slug: 'nhung-nguoi-khon-kho',
    title: 'Những Người Khốn Khổ (Les Misérables - Trọn bộ 3 tập)',
    author: 'Victor Hugo',
    category: 'Văn học & Nghệ thuật',
    categorySlug: 'van-hoc',
    ddcCode: '843 (Tiểu thuyết Pháp thế kỷ 19)',
    isbn: '978-604-69-8711-2',
    publisher: 'NXB Văn Học',
    publishYear: 2023,
    description:
      'Tác phẩm văn học hiện thực xuất sắc ca ngợi tình yêu thương đồng loại, sự cứu rỗi linh hồn và khát vọng công lý tự do của con người trong xã hội Pháp.',
    coverUrl:
      'https://images.unsplash.com/photo-1476275466078-4007374efbbe?auto=format&fit=crop&w=600&q=80',
    copies: [
      { barcode: 'UL-VH-2023-11', shelfLocation: 'Tầng 1 • Kệ VH-08', status: BookCopyStatus.AVAILABLE },
      { barcode: 'UL-VH-2023-12', shelfLocation: 'Tầng 1 • Kệ VH-08', status: BookCopyStatus.BORROWED },
    ],
  },
  {
    slug: 'doraemon-tuyen-tap-khoa-hoc-vien-tuong',
    title: 'Doraemon Tuyển tập Khoa học Viễn tưởng & Phát minh Tương lai',
    author: 'Fujiko F. Fujio',
    category: 'Truyện tranh & Graphic Novels',
    categorySlug: 'truyen-tranh',
    ddcCode: '741.5 (Nghệ thuật Truyện tranh Manga)',
    isbn: '978-604-2-34501-9',
    publisher: 'NXB Kim Đồng',
    publishYear: 2024,
    description:
      'Tuyển tập các câu chuyện khoa học viễn tưởng đặc sắc nhất của Fujiko F. Fujio về du hành thời gian, vật lý lượng tử đơn giản hóa và tư duy bảo vệ môi trường trái đất.',
    coverUrl:
      'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=600&q=80',
    copies: [
      { barcode: 'UL-TT-2024-01', shelfLocation: 'Tầng 1 • Kệ TT-01', status: BookCopyStatus.AVAILABLE },
      { barcode: 'UL-TT-2024-02', shelfLocation: 'Tầng 1 • Kệ TT-01', status: BookCopyStatus.AVAILABLE },
      { barcode: 'UL-TT-2024-03', shelfLocation: 'Tầng 1 • Kệ TT-02', status: BookCopyStatus.AVAILABLE },
      { barcode: 'UL-TT-2024-04', shelfLocation: 'Tầng 1 • Kệ TT-01', status: BookCopyStatus.BORROWED },
    ],
  },
  {
    slug: 'logicomix-hanh-trinh-tim-kiem-chan-ly',
    title: 'Logicomix: Hành Trình Tìm Kiếm Chân Lý Toán Học & Triết Học',
    author: 'Apostolos Doxiadis, Christos Papadimitriou',
    category: 'Truyện tranh & Graphic Novels',
    categorySlug: 'truyen-tranh',
    ddcCode: '741.5 (Graphic Novel Triết học & Toán học)',
    isbn: '978-604-1-22830-1',
    publisher: 'NXB Trẻ & Bloomsbury Publishing',
    publishYear: 2023,
    description:
      'Graphic novel xuất sắc về cuộc đời Bertrand Russell và cuộc đấu tranh trí tuệ vĩ đại nhằm đặt nền móng logic vững chắc cho toàn bộ toán học hiện đại.',
    coverUrl:
      'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=600&q=80',
    copies: [
      { barcode: 'UL-TT-2023-08', shelfLocation: 'Tầng 1 • Kệ TT-03', status: BookCopyStatus.BORROWED },
      { barcode: 'UL-TT-2023-09', shelfLocation: 'Tầng 1 • Kệ TT-03', status: BookCopyStatus.BORROWED },
    ],
  },
];

export async function seedBooks() {
  console.log('Seeding 12 books and physical copies into PostgreSQL...');
  let totalCopiesCount = 0;

  for (const bookData of SEED_BOOKS) {
    const { copies, ...bookFields } = bookData;

    // 1. Upsert book by unique slug (idempotent)
    const book = await prisma.book.upsert({
      where: { slug: bookFields.slug },
      update: { ...bookFields },
      create: { ...bookFields },
    });

    // 2. Upsert copies by unique barcode (idempotent)
    for (const copy of copies) {
      await prisma.bookCopy.upsert({
        where: { barcode: copy.barcode },
        update: {
          shelfLocation: copy.shelfLocation,
          status: copy.status,
          bookId: book.id,
        },
        create: {
          barcode: copy.barcode,
          shelfLocation: copy.shelfLocation,
          status: copy.status,
          bookId: book.id,
        },
      });
      totalCopiesCount++;
    }
  }

  console.log(`Seeded ${SEED_BOOKS.length} books and ${totalCopiesCount} physical copies successfully!`);
}

async function main() {
  await seedBooks();
}

if (require.main === module) {
  main()
    .catch((e) => {
      console.error('Error during seeding:', e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
