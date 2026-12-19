import {
  AiAnalysisResult,
  AuthUser,
  BrandConfig,
  CurrentAffairItem,
  LiveSession,
  MainsSubmission,
  OrderRecord,
  SupportInquiry,
  VideoAsset,
} from '../types';

export interface BootstrapPayload {
  meta: { phase: string; version: string; updatedAt: string };
  brand: BrandConfig;
  sessions: LiveSession[];
  mainsSubmissions: MainsSubmission[];
  currentAffairs: CurrentAffairItem[];
  videos: VideoAsset[];
  inquiries: SupportInquiry[];
  orders: OrderRecord[];
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const token = window.localStorage.getItem('a1_auth_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options?.headers as Record<string, string>) || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`/api${path}`, {
    ...options,
    headers,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || `API error (${res.status})`);
  }
  return data as T;
}

export const api = {
  bootstrap: () => request<BootstrapPayload>('/bootstrap'),
  updateBrand: (brand: BrandConfig) =>
    request<{ ok: boolean; brand: BrandConfig }>('/brand', {
      method: 'PUT',
      body: JSON.stringify(brand),
    }),
  login: (email: string, password: string) =>
    request<{ token: string; user: AuthUser }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  me: () => request<{ user: AuthUser }>('/auth/me'),
  createSession: (payload: Partial<LiveSession>) =>
    request<{ session: LiveSession }>('/sessions', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateSession: (id: string, payload: Partial<LiveSession>) =>
    request<{ session: LiveSession }>(`/sessions/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  evaluateMains: (id: string, payload: Partial<MainsSubmission>) =>
    request<{ submission: MainsSubmission }>(`/mains/${id}/evaluate`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  toggleAffairBookmark: (id: string) =>
    request<{ item: CurrentAffairItem }>(`/affairs/${id}/bookmark`, {
      method: 'POST',
    }),
  createInquiry: (payload: {
    name: string;
    contactMethod: string;
    contactValue: string;
    setupType: string;
  }) =>
    request<{ inquiry: SupportInquiry }>('/inquiries', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateInquiryStatus: (id: string, status: SupportInquiry['status']) =>
    request<{ inquiry: SupportInquiry }>(`/inquiries/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  createVideo: (payload: {
    title: string;
    course: string;
    duration: string;
    sizeMb: number;
    resolution: string;
    drmEnabled: boolean;
  }) =>
    request<{ video: VideoAsset }>('/videos', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateVideo: (id: string, payload: Partial<VideoAsset>) =>
    request<{ video: VideoAsset }>(`/videos/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  createOrder: (payload: {
    userEmail: string;
    courseId: string;
    courseTitle: string;
    originalInr: number;
    couponCode?: string;
  }) =>
    request<{ order: OrderRecord }>('/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  analyzeAi: (text: string, gsPaper: string) =>
    request<{ result: AiAnalysisResult }>('/ai/analyze', {
      method: 'POST',
      body: JSON.stringify({ text, gsPaper }),
    }),
  integrationsStatus: () =>
    request<{
      phase: string;
      version: string;
      githubRepo: string;
      integrations: {
        id: string;
        name: string;
        configured: boolean;
        mode: string;
        envKeys: string[];
        note: string;
      }[];
    }>('/integrations/status'),
};
