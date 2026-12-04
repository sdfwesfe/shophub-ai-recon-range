import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { OpenApiService } from '../api.service';

@Component({
  selector: 'app-apps',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div *ngIf="!token" class="card">
      <h2>登录开放平台</h2>
      <input [(ngModel)]="username" placeholder="账号" />
      <input [(ngModel)]="password" type="password" placeholder="密码" />
      <button class="primary" (click)="doLogin()">登录</button>
      <p class="muted" *ngIf="error">{{ error }}</p>
    </div>

    <div *ngIf="token">
      <h2>我的应用</h2>
      <div class="card">
        <input [(ngModel)]="newAppName" placeholder="应用名称" />
        <button class="primary" (click)="create()">创建应用</button>
      </div>
      <table>
        <thead><tr><th>应用名称</th><th>App ID</th><th>状态</th><th>创建时间</th><th>操作</th></tr></thead>
        <tbody>
          <tr *ngFor="let a of apps">
            <td>{{ a.app_name }}</td>
            <td><code>{{ a.app_id }}</code></td>
            <td>{{ a.status === 'active' ? '正常' : '停用' }}</td>
            <td>{{ a.created_at }}</td>
            <td><a [routerLink]="['/apps', a.id]">详情</a></td>
          </tr>
        </tbody>
      </table>
    </div>
  `
})
export class AppsComponent implements OnInit {
  token = localStorage.getItem('shophub_token');
  username = '';
  password = '';
  error = '';
  newAppName = '';
  apps: any[] = [];

  constructor(private api: OpenApiService) {}

  ngOnInit() {
    if (this.token) this.load();
  }

  doLogin() {
    this.api.login(this.username, this.password).subscribe((res: any) => {
      localStorage.setItem('shophub_token', res.data.token);
      this.token = res.data.token;
      this.error = '';
      this.load();
    }, (e: any) => (this.error = e.message));
  }

  load() {
    this.api.listApps().subscribe((res: any) => (this.apps = res.data.list));
  }

  create() {
    this.api.createApp(this.newAppName).subscribe(() => {
      this.newAppName = '';
      this.load();
    });
  }
}
