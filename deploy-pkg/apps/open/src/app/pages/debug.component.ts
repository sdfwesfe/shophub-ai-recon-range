import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OpenApiService } from '../api.service';

@Component({
  selector: 'app-debug',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <h2>签名调试</h2>
    <div class="card">
      <label>App ID</label>
      <input [(ngModel)]="appId" placeholder="app_xxxxxxxx" />
      <label>App Secret</label>
      <input [(ngModel)]="appSecret" placeholder="密钥" />
      <label>参数 (JSON)</label>
      <input [(ngModel)]="paramsJson" placeholder='{"page":"1","size":"20"}' />
      <button class="primary" (click)="generate()">生成签名并请求</button>
    </div>

    <div class="card" *ngIf="result">
      <h3>签名结果</h3>
      <p><b>timestamp：</b><code>{{ timestamp }}</code></p>
      <p><b>nonce：</b><code>{{ nonce }}</code></p>
      <p><b>签名串：</b><code>{{ canonical }}</code></p>
      <p><b>sign：</b><code>{{ sign }}</code></p>
    </div>

    <div class="card" *ngIf="response">
      <h3>接口响应</h3>
      <pre class="muted">{{ response | json }}</pre>
    </div>
  `
})
export class DebugComponent {
  appId = '';
  appSecret = '';
  paramsJson = '{"page":"1","size":"20"}';
  timestamp = '';
  nonce = '';
  canonical = '';
  sign = '';
  result = false;
  response: any = null;

  constructor(private api: OpenApiService) {}

  async generate() {
    this.timestamp = Date.now().toString();
    this.nonce = Math.random().toString(36).slice(2, 10);
    const params: Record<string, string> = { appId: this.appId, timestamp: this.timestamp, nonce: this.nonce };
    const keys = Object.keys(params).sort();
    this.canonical = keys.map(k => `${k}=${params[k]}`).join('&');
    this.sign = await this.api.hmacSign(params, this.appSecret);
    this.result = true;
    this.response = await this.api.callCatalog(this.appId, this.appSecret);
  }
}
