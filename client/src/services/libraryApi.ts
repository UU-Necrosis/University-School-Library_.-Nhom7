import { API_BASE_URL } from './auth';

export class LibraryApiError extends Error {
  statusCode: number;
  data?: any;

  constructor(message: string, statusCode: number, data?: any) {
    super(message);
    this.name = 'LibraryApiError';
    this.statusCode = statusCode;
    this.data = data;
  }
}

export interface BookCopyDto {
  id: string;
  barcode: string;
  shelfLocation: string | null;
  status: 'AVAILABLE' | 'RESERVED' | 'BORROWED' | 'LOST' | 'DAMAGED';
}

export interface BookDto {
  id: string;
  slug: string;
  title: string;
  author: string;
  category: string;
  categorySlug: string;
  ddcCode: string | null;
  isbn: string | null;
  publisher: string | null;
  publishYear: number | null;
  description: string | null;
  coverUrl: string | null;
  totalCopies: number;
  availableCopies: number;
  available: boolean;
  waitlistCount?: number;
  copies?: BookCopyDto[];
  createdAt: string;
  updatedAt: string;
}

export interface ReservationDto {
  id: string;
  code: string;
  userId: string;
  bookId: string;
  copyId: string | null;
  type: 'HOLD_PICKUP' | 'WAITLIST';
  status: 'PENDING' | 'READY' | 'COMPLETED' | 'CANCELLED' | 'EXPIRED';
  expiresAt: string | null;
  createdAt: string;
  book?: {
    id: string;
    slug: string;
    title: string;
    author: string;
    coverUrl: string | null;
    category: string;
    categorySlug: string;
    ddcCode: string | null;
  };
  copy?: {
    id: string;
    barcode: string;
    shelfLocation: string | null;
    status: string;
  } | null;
}

export interface LoanDto {
  id: string;
  code: string;
  userId: string;
  copyId: string;
  borrowedAt: string;
  dueDate: string;
  returnedAt: string | null;
  renewCount: number;
  status: 'ACTIVE' | 'RETURNED' | 'OVERDUE';
  createdAt: string;
  updatedAt: string;
  copy: {
    id?: string;
    barcode: string;
    shelfLocation: string | null;
    book: {
      id: string;
      slug: string;
      title: string;
      author: string;
      coverUrl: string | null;
      category: string;
      categorySlug: string;
      ddcCode: string | null;
    };
  };
}

export interface FineDto {
  id: string;
  userId: string;
  loanId: string | null;
  reason: string;
  amount: number;
  status: 'UNPAID' | 'PAID';
  paidAt: string | null;
  createdAt: string;
  loan?: {
    id: string;
    code: string;
    borrowedAt: string;
    dueDate: string;
    returnedAt: string | null;
    copy: {
      barcode: string;
      book: {
        id: string;
        title: string;
        coverUrl: string | null;
      };
    };
  } | null;
}

export interface FinesResponseDto {
  fines: FineDto[];
  totalUnpaid: number;
}

function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  return (
    localStorage.getItem('unilibrary_token') ||
    sessionStorage.getItem('unilibrary_token')
  );
}

function handle401() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('unilibrary_token');
  sessionStorage.removeItem('unilibrary_token');
  localStorage.removeItem('unilibrary_user');
  sessionStorage.removeItem('unilibrary_user');
  window.dispatchEvent(new Event('unilibrary_auth_changed'));
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  customToken?: string,
): Promise<T> {
  const token = customToken || getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const url = `${API_BASE_URL}${path}`;

  let res: Response;
  try {
    res = await fetch(url, {
      ...options,
      headers,
    });
  } catch (err: any) {
    throw new LibraryApiError(
      'Không thể kết nối đến máy chủ thư viện. Vui lòng kiểm tra mạng hoặc thử lại.',
      0,
    );
  }

  let body: any;
  try {
    body = await res.json();
  } catch (e) {
    body = null;
  }

  if (!res.ok) {
    if (res.status === 401) {
      handle401();
      throw new LibraryApiError(
        'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
        401,
        body,
      );
    }

    let errorMsg =
      body?.message ||
      body?.error ||
      `Lỗi máy chủ (${res.status})`;

    if (Array.isArray(errorMsg)) {
      errorMsg = errorMsg.join(', ');
    }

    throw new LibraryApiError(errorMsg, res.status, body);
  }

  return body;
}

// ----------------------------------------------------
// OPAC & SÁCH
// ----------------------------------------------------
export async function getBooksApi(params?: {
  q?: string;
  category?: string;
  availability?: string;
  page?: number;
  limit?: number;
}): Promise<{ data: BookDto[]; meta: { total: number; page: number; limit: number; totalPages: number } }> {
  const query = new URLSearchParams();
  if (params?.q) query.set('q', params.q);
  if (params?.category) query.set('category', params.category);
  if (params?.availability && params.availability !== 'all') query.set('availability', params.availability);
  if (params?.page) query.set('page', String(params.page));
  if (params?.limit) query.set('limit', String(params.limit));

  const qs = query.toString() ? `?${query.toString()}` : '';
  return request(`/books${qs}`);
}

export async function getBookDetailApi(idOrSlug: string): Promise<{ data: BookDto }> {
  return request(`/books/${encodeURIComponent(idOrSlug)}`);
}

// ----------------------------------------------------
// ĐẶT MƯỢN / GIỮ CHỖ 48H
// ----------------------------------------------------
export async function createReservationApi(bookId: string): Promise<{ statusCode: number; message: string; data: ReservationDto }> {
  return request('/reservations', {
    method: 'POST',
    body: JSON.stringify({ bookId }),
  });
}

export async function getMyReservationsApi(): Promise<{ data: ReservationDto[] }> {
  return request('/reservations/my');
}

export async function cancelReservationApi(id: string): Promise<{ data: ReservationDto }> {
  return request(`/reservations/${id}/cancel`, {
    method: 'PATCH',
  });
}

// ----------------------------------------------------
// MƯỢN SÁCH & GIA HẠN
// ----------------------------------------------------
export async function getMyLoansApi(status?: 'ACTIVE' | 'HISTORY' | string): Promise<{ data: LoanDto[] }> {
  const qs = status ? `?status=${status}` : '';
  return request(`/loans/my${qs}`);
}

export async function renewLoanApi(id: string): Promise<{ data: LoanDto }> {
  return request(`/loans/${id}/renew`, {
    method: 'POST',
  });
}

// ----------------------------------------------------
// PHÍ PHẠT
// ----------------------------------------------------
export async function getMyFinesApi(): Promise<{ data: FinesResponseDto }> {
  return request('/fines/my');
}

// ----------------------------------------------------
// ADMIN & THỦ THƯ
// ----------------------------------------------------
export interface AdminStatsDto {
  totalBooks: number;
  totalCopies: number;
  availableCopies: number;
  borrowedCopies: number;
  reservedCopies: number;
  pendingReservations: number;
  totalUnpaidFines: number;
  overdueLoansCount: number;
}

export async function getAdminStatsApi(): Promise<{ data: AdminStatsDto }> {
  return request('/admin/stats');
}

export async function getAdminReservationsApi(status?: string): Promise<{ data: any[] }> {
  const qs = status ? `?status=${status}` : '';
  return request(`/admin/reservations${qs}`);
}

export async function getAdminLoansApi(params?: { status?: string; overdue?: boolean }): Promise<{ data: any[] }> {
  const query = new URLSearchParams();
  if (params?.status) query.set('status', params.status);
  if (params?.overdue) query.set('overdue', 'true');
  const qs = query.toString() ? `?${query.toString()}` : '';
  return request(`/admin/loans${qs}`);
}

export async function adminCheckoutApi(dto: {
  reservationCode?: string;
  copyBarcode?: string;
  userCode?: string;
}): Promise<{
  statusCode: number;
  message: string;
  loan: any;
  reservationCode: string;
}> {
  return request('/admin/circulation/checkout', {
    method: 'POST',
    body: JSON.stringify(dto),
  });
}

export async function adminReturnApi(dto: {
  loanId?: string;
  loanCode?: string;
  barcode?: string;
}): Promise<{
  statusCode: number;
  message: string;
  loan: any;
  isOverdue: boolean;
  daysOverdue: number;
  fineAmount: number;
  fineId?: string;
  nextPatron?: any;
}> {
  return request('/admin/circulation/return', {
    method: 'POST',
    body: JSON.stringify(dto),
  });
}


