import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OpenApiService } from '../api.service';

@Component({
  selector: 'app-stats',
  standalone: true,
  imports: [CommonModule],
  template: `
    <h2>调用统计</h2>
    <div class="card">
      <p><b>我的应用数：</b>{{ stats?.appCount }}</p>
      <p><b>累计调用次数：</b>{{ stats?.totalCalls }}</p>
    </div>
    <h3>最近调用</h3>
    <table>
      <thead><tr><th>App ID</th><th>接口</th><th>状态码</th><th>耗时(ms)</th><th>时间</th></tr></thead>
      <tbody>
        <tr *ngFor="let l of stats?.recentCalls">
          <td><code>{{ l.app_id }}</code></td>
          <td>{{ l.api_path }}</td>
          <td>{{ l.status_code }}</td>
          <td>{{ l.latency_ms }}</td>
          <td>{{ l.created_at }}</td>
        </tr>
      </tbody>
    </table>
  `
})
export class StatsComponent implements OnInit {
  stats: any = null;

  constructor(private api: OpenApiService) {}

  ngOnInit() {
    this.api.openStats().subscribe((res: any) => (this.stats = res.data));
  }
}
