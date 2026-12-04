// 帮助中心: 渲染 FAQ + 搜索过滤
(function () {
  'use strict';

  var CATEGORY_NAMES = {
    shopping: '购物指南',
    delivery: '物流配送',
    'after-sale': '售后服务',
    payment: '支付方式',
    member: '会员权益',
  };

  var faqData = JSON.parse(document.getElementById('faq-data').textContent);
  var listEl = document.getElementById('faqList');
  var searchInput = document.getElementById('searchInput');

  function render(items) {
    if (!items.length) {
      listEl.innerHTML = '<div class="empty">未找到相关问题</div>';
      return;
    }
    var html = '';
    var currentCat = null;
    items.forEach(function (item) {
      if (item.cat !== currentCat) {
        currentCat = item.cat;
        html += '<h3 class="cat-title" id="' + item.cat + '">' + CATEGORY_NAMES[item.cat] + '</h3>';
      }
      html += '<div class="faq"><h4>' + item.q + '</h4><p>' + item.a + '</p></div>';
    });
    listEl.innerHTML = html;
  }

  function search(keyword) {
    if (!keyword) return render(faqData);
    var kw = keyword.toLowerCase();
    return render(faqData.filter(function (item) {
      return item.q.toLowerCase().indexOf(kw) >= 0 || item.a.toLowerCase().indexOf(kw) >= 0;
    }));
  }

  searchInput.addEventListener('keyup', function (e) {
    if (e.key === 'Enter') search(searchInput.value.trim());
  });
  document.getElementById('searchBtn').addEventListener('click', function () {
    search(searchInput.value.trim());
  });

  render(faqData);
})();
