import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { OpenApiService } from '../api.service';

@Component({
  selector: 'app-app-detail',
  standalone: true,
  imports: [CommonModule],
  template: `
    <h2>应用详情</h2>
    <div class="card" *ngIf="app">
      <p><b>应用名称：</b>{{ app.app_name }}</p>
      <p><b>App ID：</b><code>{{ app.app_id }}</code></p>
      <p><b>App Secret：</b><code>{{ app.app_secret }}</code></p>
      <p><b>状态：</b>{{ app.status === 'active' ? '正常' : '停用' }}</p>
      <p><b>创建时间：</b>{{ app.created_at }}</p>
      <button (click)="reset()">重置密钥</button>
    </div>
    <div class="card" *ngIf="app">
      <h3>调用示例 (curl)</h3>
      <pre class="muted">curl "http://{{ host }}/api/v1/open/catalog?appId={{ app.app_id }}&timestamp=TS&nonce=NONCE&sign=SIGN"</pre>
      <p class="muted">sign 为 appId、timestamp、nonce 按字典序排序后拼接 appSecret 的 HMAC-SHA256 十六进制值。</p>
    </div>
  `,
  styles: [`pre { white-space: pre-wrap; word-break: break-all; }`]
})
export class AppDetailComponent implements OnInit {
  app: any = null;
  host = location.host;

  constructor(private api: OpenApiService, private route: ActivatedRoute) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.api.appDetail(id).subscribe((res: any) => (this.app = res.data.app));
  }

  reset() {
    this.api.resetSecret(this.app.id).subscribe((res: any) => {
      this.app.app_secret = res.data.appSecret;
    });
  }
}
