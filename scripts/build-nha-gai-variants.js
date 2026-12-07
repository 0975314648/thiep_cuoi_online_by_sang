// Sinh các trang biến thể riêng biệt từ nha-gai/index.html
// Mỗi biến thể là 1 file HTML thật (vd: nha-gai/1/index.html) với og:url riêng,
// để Messenger/Zalo/Facebook không gộp cache với trang /nha-gai.
//
// Chạy lại mỗi khi sửa nha-gai/index.html:
//   node scripts/build-nha-gai-variants.js

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SITE = 'https://wedding-st.vercel.app';
const SOURCE = path.join(ROOT, 'nha-gai', 'index.html');

const VARIANTS = [
  {
    slug: '1',          // -> /nha-gai/1
    hideGift: true,     // ẩn cụm Hộp Mừng Cưới (QR)
  },
];

let src = fs.readFileSync(SOURCE, 'utf8').replace(/^﻿/, '');

function replaceOnce(html, pattern, replacement, label) {
  if (!pattern.test(html)) throw new Error(`Không tìm thấy: ${label}`);
  return html.replace(pattern, replacement);
}

for (const v of VARIANTS) {
  const url = `${SITE}/nha-gai/${v.slug}`;
  let html = src;

  // 1. og:url riêng
  html = replaceOnce(html, /<meta property="og:url" content="[^"]*">/,
    `<meta property="og:url" content="${url}">`, 'og:url');

  // 2. Ảnh preview có query riêng để Messenger tải ảnh mới, không dùng cache cũ
  html = html.replace(/(content="https:\/\/wedding-st\.vercel\.app\/assets\/preview-nha-gai\.jpg)"/g,
    `$1?v=${v.slug}"`);

  // 3. Đường dẫn tương đối "../assets/" -> tuyệt đối "/assets/" (trang nằm sâu thêm 1 cấp)
  html = html.replace(/(['"])\.\.\/assets\//g, '$1/assets/');

  // 4. Ẩn Hộp Mừng Cưới ngay trong HTML (không phụ thuộc JavaScript)
  if (v.hideGift) {
    html = replaceOnce(html, /<html([^>]*?)class="([^"]*)"/,
      '<html$1class="$2 no-gift"', '<html class>');
  }

  // Ghi chú đặt SAU <!DOCTYPE> để không làm trình duyệt rơi vào quirks mode
  html = replaceOnce(html, /^(<!DOCTYPE html>\r?\n)/i,
    '$1<!-- FILE TỰ SINH từ nha-gai/index.html bởi scripts/build-nha-gai-variants.js — đừng sửa tay -->\n', 'DOCTYPE');

  const outDir = path.join(ROOT, 'nha-gai', v.slug);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
  console.log(`✔ nha-gai/${v.slug}/index.html  (${url})`);
}
