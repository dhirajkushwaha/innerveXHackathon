import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';

/**
 * API Client for AUSHADHI-NET backend
 * Handles authentication, request/response interceptors, and error handling
 */
class ApiClient {
  private client: AxiosInstance;
  private baseURL: string;

  constructor(baseURL?: string) {
    this.baseURL = baseURL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    this.client = axios.create({
      baseURL: this.baseURL,
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 30000,
    });

    this.setupInterceptors();
  }

  private setupInterceptors(): void {
    // Request interceptor: Add auth token
    this.client.interceptors.request.use(
      (config) => {
        const token = this.getAuthToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor: Handle errors
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          // Handle unauthorized - redirect to login
          this.clearAuthToken();
          if (typeof window !== 'undefined') {
            window.location.href = '/login';
          }
        }
        return Promise.reject(error);
      }
    );
  }

  private getAuthToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('auth_token');
  }

  private clearAuthToken(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem('auth_token');
  }

  public setAuthToken(token: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem('auth_token', token);
  }

  // Report endpoints
  async createDraftReport(data: any) {
    return this.client.post('/api/v1/reports/draft', data);
  }

  async updateDraftReport(draftId: string, data: any) {
    return this.client.put(`/api/v1/reports/draft/${draftId}`, data);
  }

  async submitReport(data: any) {
    return this.client.post('/api/v1/reports/submit', data);
  }

  // Hospital endpoints
  async submitHospitalADR(data: any) {
    return this.client.post('/api/v1/hospital/adr', data);
  }

  // Doctor endpoints
  async getPendingValidations() {
    return this.client.get('/api/v1/doctor/pending');
  }

  async submitValidation(data: any) {
    return this.client.post('/api/v1/validations', data);
  }

  // Analytics endpoints
  async getKPIs() {
    return this.client.get('/api/v1/analytics/kpis');
  }

  async getTrends(params: {
    drugId?: string;
    region?: string;
    from?: string;
    to?: string;
  }) {
    return this.client.get('/api/v1/analytics/trends', { params });
  }

  async getGeoAnalytics(params: {
    from?: string;
    to?: string;
    metric?: string;
  }) {
    return this.client.get('/api/v1/analytics/geo', { params });
  }

  // Auth endpoints
  async login(credentials: { email: string; password: string }) {
    const response = await this.client.post('/api/v1/auth/login', credentials);
    if (response.data.token) {
      this.setAuthToken(response.data.token);
    }
    return response;
  }

  async logout() {
    this.clearAuthToken();
  }

  // Generic request method
  async request<T = any>(config: AxiosRequestConfig): Promise<T> {
    const response = await this.client.request<T>(config);
    return response.data;
  }
}

export const apiClient = new ApiClient();
export default apiClient;

