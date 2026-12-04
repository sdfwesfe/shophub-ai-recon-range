import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-docs',
  standalone: true,
  imports: [CommonModule],
  template: `
    <h2>API 文档</h2>
    <div class="card">
      <h3>商品目录接口</h3>
      <p><code>GET /api/v1/open/catalog</code></p>
      <p>返回 ShopHub 商城在售商品目录，需 HMAC-SHA256 签名鉴权。</p>
      <h4>请求参数</h4>
      <table>
        <thead><tr><th>参数</th><th>类型</th><th>必填</th><th>说明</th></tr></thead>
        <tbody>
          <tr><td>appId</td><td>string</td><td>是</td><td>应用标识</td></tr>
          <tr><td>timestamp</td><td>string</td><td>是</td><td>毫秒时间戳，5 分钟内有效</td></tr>
          <tr><td>nonce</td><td>string</td><td>是</td><td>随机字符串，防重放</td></tr>
          <tr><td>sign</td><td>string</td><td>是</td><td>HMAC-SHA256 签名</td></tr>
          <tr><td>page</td><td>string</td><td>否</td><td>页码，默认 1</td></tr>
          <tr><td>size</td><td>string</td><td>否</td><td>每页数量，默认 20，最大 100</td></tr>
        </tbody>
      </table>
      <h4>签名算法</h4>
      <pre class="muted">sign = HMAC-SHA256(appId=&lt;appId&gt;&amp;nonce=&lt;nonce&gt;&amp;timestamp=&lt;timestamp&gt;, appSecret)</pre>
      <p class="muted">参与签名参数按字典序排序，以 &amp; 拼接，使用 appSecret 作为密钥计算 HMAC-SHA256，输出十六进制小写。</p>
    </div>
  `
})
export class DocsComponent {}
