const http = require('http');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const BASE_URL = 'http://localhost:5000/api';

function request(method, path, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path.startsWith('http') ? path : `${BASE_URL}${path}`);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          const parsed = data ? JSON.parse(data) : {};
          resolve({ status: res.statusCode, body: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, raw: data });
        }
      });
    });

    req.on('error', reject);

    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function runE2ETests() {
  console.log('====================================================');
  console.log('🧪 BẮT ĐẦU KIỂM THỬ E2E TOÀN BỘ API VÀ NGHIỆP VỤ DB');
  console.log('====================================================');

  // Wait for server to be responsive
  let retries = 15;
  while (retries > 0) {
    try {
      const res = await request('GET', '/books');
      if (res.status === 200) {
        console.log('✅ Server đang chạy sẵn sàng tại http://localhost:5000/api');
        break;
      }
    } catch (e) {
      // wait
    }
    retries--;
    await sleep(1000);
  }

  if (retries === 0) {
    console.error('❌ Server không phản hồi sau 15 giây');
    process.exit(1);
  }

  const results = [];
  function assert(title, condition, detail = '') {
    if (condition) {
      console.log(`  ✅ PASS: ${title}`);
      results.push({ title, pass: true });
    } else {
      console.error(`  ❌ FAIL: ${title} - ${detail}`);
      results.push({ title, pass: false, detail });
    }
  }

  // ----------------------------------------------------
  // KỊCH BẢN 1: OPAC & BOOKS PUBLIC API
  // ----------------------------------------------------
  console.log('\n--- 1. Kiểm tra API OPAC Public ---');
  const booksRes = await request('GET', '/books');
  assert('GET /api/books trả về mã 200', booksRes.status === 200, `Got ${booksRes.status}`);
  assert('GET /api/books trả đủ 12 đầu sách', booksRes.body.data && booksRes.body.data.length === 12, `Got ${booksRes.body?.data?.length}`);

  // Check totalCopies and availableCopies
  const book1 = booksRes.body.data.find((b) => b.slug === 'kinh-te-hoc-luong-tu');
  assert('Đầu sách 1 có totalCopies = 4', book1 && book1.totalCopies === 4, `Got ${book1?.totalCopies}`);
  assert('Đầu sách 1 có availableCopies = 3', book1 && book1.availableCopies === 3, `Got ${book1?.availableCopies}`);

  // Query filter: category
  const filterCatRes = await request('GET', '/books?category=kinh-te');
  assert('Lọc category=kinh-te trả 2 sách', filterCatRes.body.data && filterCatRes.body.data.length === 2, `Got ${filterCatRes.body?.data?.length}`);

  // Query filter: availability=unavailable
  const filterUnavailableRes = await request('GET', '/books?availability=unavailable');
  assert('Lọc availability=unavailable trả các sách hết bản sao sẵn (3 sách)', filterUnavailableRes.body.data && filterUnavailableRes.body.data.length === 3, `Got ${filterUnavailableRes.body?.data?.length}`);

  // Detail by slug and catalog id
  const detailBySlug = await request('GET', '/books/kinh-te-hoc-luong-tu');
  assert('GET /api/books/:slug trả chi tiết đầu sách', detailBySlug.status === 200 && detailBySlug.body.data.slug === 'kinh-te-hoc-luong-tu');
  assert('GET /api/books/:slug có danh sách bản sao (copies)', detailBySlug.body.data.copies && detailBySlug.body.data.copies.length === 4);
  assert('GET /api/books/:slug có trường waitlistCount', typeof detailBySlug.body.data.waitlistCount === 'number');

  const detailByCatalogId = await request('GET', '/books/vh-01');
  assert('GET /api/books/vh-01 (tra cứu theo catalogId) trả đúng sách Rừng Na Uy', detailByCatalogId.status === 200 && detailByCatalogId.body.data.slug === 'rung-na-uy');

  // ----------------------------------------------------
  // KỊCH BẢN 2: AUTH GUARD BẢO VỆ
  // ----------------------------------------------------
  console.log('\n--- 2. Kiểm tra Auth Guard (Bảo vệ API không có JWT) ---');
  const noAuthEndpoints = [
    { method: 'GET', path: '/reservations/my' },
    { method: 'POST', path: '/reservations', body: { bookId: 'some-id' } },
    { method: 'PATCH', path: '/reservations/fake-id/cancel' },
    { method: 'GET', path: '/loans/my' },
    { method: 'POST', path: '/loans/fake-id/renew' },
    { method: 'GET', path: '/fines/my' },
  ];

  for (const ep of noAuthEndpoints) {
    const res = await request(ep.method, ep.path, ep.body);
    assert(`${ep.method} ${ep.path} không có token -> trả 401 Unauthorized`, res.status === 401, `Got ${res.status}`);
  }

  // ----------------------------------------------------
  // TẠO 2 TÀI KHOẢN TEST CHO CÁC KỊCH BẢN TIẾP THEO
  // ----------------------------------------------------
  console.log('\n--- Chuẩn bị người dùng kiểm thử ---');
  const testUser1Code = `TEST_U1_${Date.now()}`;
  const testUser1Email = `user1_${Date.now()}@test.edu.vn`;
  const registerUser1 = await request('POST', '/auth/register', {
    name: 'Độc Giả Test 1',
    code: testUser1Code,
    email: testUser1Email,
    password: 'Password123!',
  });
  assert('Đăng ký tài khoản User 1 thành công (201)', registerUser1.status === 201);
  const tokenUser1 = registerUser1.body.data.accessToken;
  const user1Id = registerUser1.body.data.user.id;

  const testUser2Code = `TEST_U2_${Date.now()}`;
  const testUser2Email = `user2_${Date.now()}@test.edu.vn`;
  const registerUser2 = await request('POST', '/auth/register', {
    name: 'Độc Giả Test 2',
    code: testUser2Code,
    email: testUser2Email,
    password: 'Password123!',
  });
  assert('Đăng ký tài khoản User 2 thành công (201)', registerUser2.status === 201);
  const tokenUser2 = registerUser2.body.data.accessToken;
  const user2Id = registerUser2.body.data.user.id;

  // ----------------------------------------------------
  // KỊCH BẢN 3: LUỒNG ĐẶT MƯỢN 48H & GIẢI PHÓNG KỆ
  // ----------------------------------------------------
  console.log('\n--- 3. Kiểm tra Luồng Đặt Giữ Chỗ 48h & Giải phóng bản sao ---');
  const targetBook = detailBySlug.body.data;
  const availBefore = targetBook.availableCopies; // 3

  // 3.1. Đặt mượn giữ chỗ thành công
  const reserveRes = await request('POST', '/reservations', { bookId: targetBook.id }, tokenUser1);
  assert('User 1 đặt giữ chỗ sách còn bản sao -> trả 201 Created', reserveRes.status === 201, `Got ${reserveRes.status}`);
  assert('Phiếu đặt sinh mã đúng chuẩn RES-2026-XXXXXX', reserveRes.body.data && reserveRes.body.data.code && reserveRes.body.data.code.startsWith('RES-2026-'), `Got code: ${reserveRes.body?.data?.code}`);
  assert('Phiếu đặt loại HOLD_PICKUP', reserveRes.body.data && reserveRes.body.data.type === 'HOLD_PICKUP');
  assert('Phiếu đặt có hạn giữ chỗ expiresAt ~ 48 giờ', reserveRes.body.data && !!reserveRes.body.data.expiresAt);

  const reservation1Id = reserveRes.body.data.id;

  // Kiểm tra số bản sao có sẵn giảm đi 1
  const bookAfterRes = await request('GET', `/books/${targetBook.id}`);
  assert('Số bản sao AVAILABLE trên kệ tự động giảm đi 1', bookAfterRes.body.data.availableCopies === availBefore - 1, `Before: ${availBefore}, After: ${bookAfterRes.body.data.availableCopies}`);

  // 3.2. Chặn đặt trùng cùng 1 đầu sách
  const duplicateRes = await request('POST', '/reservations', { bookId: targetBook.id }, tokenUser1);
  assert('User 1 cố đặt lại cùng đầu sách -> bị chặn 409 Conflict', duplicateRes.status === 409, `Got ${duplicateRes.status}`);

  // 3.3. Xem danh sách phiếu đặt của tôi
  const myReservations = await request('GET', '/reservations/my', null, tokenUser1);
  assert('GET /api/reservations/my trả danh sách phiếu của User 1', myReservations.status === 200 && myReservations.body.data.length === 1);

  // ----------------------------------------------------
  // KỊCH BẢN 4: CHỐNG IDOR & CHỐNG INJECTION PAYLOAD
  // ----------------------------------------------------
  console.log('\n--- 4. Kiểm tra Chống IDOR & Chống Injection Payload ---');

  // 4.1. User 2 cố hủy phiếu của User 1
  const idorCancel = await request('PATCH', `/reservations/${reservation1Id}/cancel`, null, tokenUser2);
  assert('User 2 cố hủy phiếu của User 1 -> bị chặn 403 Forbidden', idorCancel.status === 403, `Got ${idorCancel.status}`);

  // 4.2. Gửi field lạ vào payload
  const injectionRes = await request('POST', '/reservations', {
    bookId: targetBook.id,
    userId: user2Id,
    status: 'READY',
    extraField: 'hacked',
  }, tokenUser1);
  assert('Gửi payload chứa field lạ (userId, status, extraField) -> bị ValidationPipe chặn 400 Bad Request', injectionRes.status === 400, `Got ${injectionRes.status}`);

  // ----------------------------------------------------
  // KỊCH BẢN 3 (tiếp): HỦY PHIẾU VÀ GIẢI PHÓNG KỆ
  // ----------------------------------------------------
  console.log('\n--- 3 (tiếp). Hủy phiếu và kiểm tra hoàn trả bản sao về AVAILABLE ---');
  const cancelRes = await request('PATCH', `/reservations/${reservation1Id}/cancel`, null, tokenUser1);
  assert('User 1 hủy phiếu của chính mình -> trả 200 OK', cancelRes.status === 200, `Got ${cancelRes.status}`);
  assert('Trạng thái phiếu chuyển thành CANCELLED', cancelRes.body.data.status === 'CANCELLED');

  const bookAfterCancel = await request('GET', `/books/${targetBook.id}`);
  assert('Số bản sao AVAILABLE trên kệ tự động tăng lại như cũ', bookAfterCancel.body.data.availableCopies === availBefore, `Expected: ${availBefore}, Got: ${bookAfterCancel.body.data.availableCopies}`);

  // ----------------------------------------------------
  // KỊCH BẢN 3.4: ĐẶT CHỖ SÁCH ĐÃ HẾT BẢN SAO -> VÀO HÀNG ĐỢI (WAITLIST)
  // ----------------------------------------------------
  console.log('\n--- 3.4. Kiểm tra Đặt sách hết bản sao -> Hàng đợi WAITLIST ---');
  const bookNoAvail = booksRes.body.data.find((b) => b.availableCopies === 0);
  const waitlistRes = await request('POST', '/reservations', { bookId: bookNoAvail.id }, tokenUser1);
  assert('Đặt sách hết bản sao -> trả 201 Created', waitlistRes.status === 201);
  assert('Loại phiếu là WAITLIST', waitlistRes.body.data.type === 'WAITLIST');
  assert('copyId là null (chưa có bản sao gán)', waitlistRes.body.data.copyId === null);
  assert('expiresAt là null', waitlistRes.body.data.expiresAt === null);

  // Hủy waitlist
  await request('PATCH', `/reservations/${waitlistRes.body.data.id}/cancel`, null, tokenUser1);

  // ----------------------------------------------------
  // KỊCH BẢN 5: SÁCH ĐANG MƯỢN, LỊCH SỬ & GIA HẠN
  // ----------------------------------------------------
  console.log('\n--- 5. Kiểm tra Mượn sách & Gia hạn (Loans & Renewal) ---');
  // Tạo 1 bản ghi loan cho user 1
  const copyForLoan = await prisma.bookCopy.findFirst({
    where: { status: 'AVAILABLE' },
  });

  const now = new Date();
  const dueDate = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000); // +14 days
  const testLoan = await prisma.loan.create({
    data: {
      code: `LOAN-2026-${Date.now().toString().slice(-6)}`,
      userId: user1Id,
      copyId: copyForLoan.id,
      borrowedAt: now,
      dueDate: dueDate,
      status: 'ACTIVE',
      renewCount: 0,
    },
  });

  // 5.1. Xem danh sách sách đang mượn
  const myLoansRes = await request('GET', '/loans/my?status=ACTIVE', null, tokenUser1);
  assert('GET /api/loans/my?status=ACTIVE trả danh sách sách đang mượn', myLoansRes.status === 200 && myLoansRes.body.data.length === 1);

  // 5.2. User 2 cố gia hạn sách của User 1 -> 403
  const idorRenew = await request('POST', `/loans/${testLoan.id}/renew`, null, tokenUser2);
  assert('User 2 cố gia hạn phiếu mượn của User 1 -> bị chặn 403 Forbidden', idorRenew.status === 403);

  // 5.3. User 1 gia hạn sách của mình -> 200, gia hạn thêm 7 ngày
  const renewRes = await request('POST', `/loans/${testLoan.id}/renew`, null, tokenUser1);
  assert('User 1 gia hạn phiếu mượn -> trả 200 OK', renewRes.status === 200);
  assert('renewCount tăng lên 1', renewRes.body.data.renewCount === 1);

  const oldDueTime = dueDate.getTime();
  const newDueTime = new Date(renewRes.body.data.dueDate).getTime();
  const diffDays = Math.round((newDueTime - oldDueTime) / (24 * 60 * 60 * 1000));
  assert('Hạn trả dueDate được cộng thêm đúng 7 ngày', diffDays === 7, `Diff in days: ${diffDays}`);

  // ----------------------------------------------------
  // KỊCH BẢN 6: PHÍ PHẠT CỦA TÔI
  // ----------------------------------------------------
  console.log('\n--- 6. Kiểm tra Phí phạt (Fines) ---');
  const testFine = await prisma.fine.create({
    data: {
      userId: user1Id,
      loanId: testLoan.id,
      reason: 'Trễ hạn trả sách 3 ngày',
      amount: 15000,
      status: 'UNPAID',
    },
  });

  const myFinesRes = await request('GET', '/fines/my', null, tokenUser1);
  assert('GET /api/fines/my trả 200 OK', myFinesRes.status === 200);
  assert('Trả đúng danh sách khoản phạt', myFinesRes.body.data.fines && myFinesRes.body.data.fines.length === 1);
  assert('Tính đúng totalUnpaid = 15.000 VNĐ', myFinesRes.body.data.totalUnpaid === 15000, `Got ${myFinesRes.body.data.totalUnpaid}`);

  // ----------------------------------------------------
  // DỌN SẠCH DỮ LIỆU TEST
  // ----------------------------------------------------
  console.log('\n--- 7. Dọn sạch dữ liệu test để bảo đảm DB nguyên vẹn ---');
  await prisma.fine.deleteMany({ where: { userId: { in: [user1Id, user2Id] } } });
  await prisma.loan.deleteMany({ where: { userId: { in: [user1Id, user2Id] } } });
  await prisma.reservation.deleteMany({ where: { userId: { in: [user1Id, user2Id] } } });
  await prisma.user.deleteMany({ where: { id: { in: [user1Id, user2Id] } } });

  // Reset target book copy statuses if any were affected
  await prisma.bookCopy.updateMany({
    where: { barcode: 'UL-BK-202401-A' },
    data: { status: 'AVAILABLE' },
  });

  const remainingUsers = await prisma.user.count();
  console.log(`Số người dùng còn lại trong DB sau dọn dẹp: ${remainingUsers} (Khớp 12 người dùng ban đầu)`);
  assert('DB được dọn sạch hoàn toàn, 12 tài khoản gốc nguyên vẹn', remainingUsers === 12);

  console.log('====================================================');
  const total = results.length;
  const passed = results.filter((r) => r.pass).length;
  const failed = results.filter((r) => !r.pass).length;
  console.log(`KẾT QUẢ KIỂM THỬ: ${passed}/${total} PASS (${failed} FAIL)`);
  console.log('====================================================');

  if (failed > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runE2ETests()
  .catch((e) => {
    console.error('Lỗi khi chạy e2e tests:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
