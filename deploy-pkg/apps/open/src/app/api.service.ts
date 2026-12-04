import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class OpenApiService {
  private base = '/api/v1';

  constructor(private http: HttpClient) {}

  private token(): string | null {
    return localStorage.getItem('shophub_token');
  }

  private authHeaders(): HttpHeaders {
    let h = new HttpHeaders({ 'X-Client': 'shophub-open' });
    const t = this.token();
    if (t) h = h.set('Authorization', `Bearer ${t}`);
    return h;
  }

  login(username: string, password: string) {
    return this.http.post(`${this.base}/auth/login`, { username, password });
  }

  createApp(appName: string) {
    return this.http.post(`${this.base}/open/apps`, { appName }, { headers: this.authHeaders() });
  }

  listApps() {
    return this.http.get(`${this.base}/open/apps`, { headers: this.authHeaders() });
  }

  appDetail(id: string) {
    return this.http.get(`${this.base}/open/apps/${id}`, { headers: this.authHeaders() });
  }

  resetSecret(id: string) {
    return this.http.post(`${this.base}/open/apps/${id}/reset-secret`, {}, { headers: this.authHeaders() });
  }

  deleteApp(id: string) {
    return this.http.delete(`${this.base}/open/apps/${id}`, { headers: this.authHeaders() });
  }

  openStats() {
    return this.http.get(`${this.base}/open/stats`, { headers: this.authHeaders() });
  }

  // 开放 API: 带 HMAC 签名调用
  callCatalog(appId: string, appSecret: string, page = '1', size = '20') {
    const timestamp = Date.now().toString();
    const nonce = Math.random().toString(36).slice(2, 10);
    const params = { appId, timestamp, nonce };
    return this.hmacSign(params, appSecret).then(sign => {
      const q = new HttpParams()
        .set('appId', appId)
        .set('timestamp', timestamp)
        .set('nonce', nonce)
        .set('sign', sign)
        .set('page', page)
        .set('size', size);
      return this.http.get(`${this.base}/open/catalog`, { params: q }).toPromise();
    });
  }

  // HMAC-SHA256 签名 (Web Crypto API)
  async hmacSign(params: Record<string, string>, secret: string): Promise<string> {
    const keys = Object.keys(params).sort();
    const canonical = keys.map(k => `${k}=${params[k]}`).join('&');
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey(
      'raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']
    );
    const sig = await crypto.subtle.sign('HMAC', key, enc.encode(canonical));
    return Array.from(new Uint8Array(sig)).map(b => b.toString(16).padStart(2, '0')).join('');
  }
}
