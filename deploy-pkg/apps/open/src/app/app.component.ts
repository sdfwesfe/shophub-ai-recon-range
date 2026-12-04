import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule],
  template: `
    <header class="topbar">
      <a routerLink="/" class="brand">ShopHub <span>开放平台</span></a>
      <nav>
        <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}">我的应用</a>
        <a routerLink="/debug" routerLinkActive="active">签名调试</a>
        <a routerLink="/stats" routerLinkActive="active">调用统计</a>
        <a routerLink="/docs" routerLinkActive="active">API 文档</a>
      </nav>
    </header>
    <main class="container">
      <router-outlet></router-outlet>
    </main>
  `,
  styles: [`
    .topbar { background: #1f2d3d; color: #fff; display: flex; align-items: center; padding: 0 24px; height: 56px; }
    .brand { font-size: 18px; font-weight: 700; margin-right: 40px; }
    .brand span { color: #8c9bab; font-weight: 400; margin-left: 4px; }
    nav { display: flex; gap: 24px; }
    nav a { color: rgba(255,255,255,.75); font-size: 14px; }
    nav a.active, nav a:hover { color: #fff; }
    .container { max-width: 1100px; margin: 24px auto; padding: 0 16px; }
    h2 { margin-bottom: 16px; }
    table { width: 100%; background: #fff; border-collapse: collapse; }
    th, td { padding: 10px 14px; text-align: left; border-bottom: 1px solid #eee; font-size: 14px; }
    th { background: #fafafa; }
    button { padding: 6px 14px; border: 1px solid #409eff; background: #fff; color: #409eff; border-radius: 4px; cursor: pointer; }
    button.primary { background: #409eff; color: #fff; }
    input, select { padding: 8px 10px; border: 1px solid #dcdfe6; border-radius: 4px; }
    .card { background: #fff; border-radius: 8px; padding: 20px; margin-bottom: 16px; }
    .muted { color: #999; font-size: 12px; }
  `]
})
export class AppComponent {}
