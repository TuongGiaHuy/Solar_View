/* Cloudflare Worker: nhận mẫu của khách, ghi thẳng vào thư mục "Khách gửi".
   Chỉ có chức năng THÊM. Không có đường nào để khách xoá hoặc sửa mẫu. */
const MAX_B64 = 11 * 1024 * 1024;   // ~8 MB file gốc
const MAX_GUEST = 60;               // tối đa số mẫu khách; đủ thì từ chối thêm
const FOLDER = { id: 'khach-gui', name: 'Khách gửi' };

export default {
  async fetch(req, env) {
    const cors = { 'Access-Control-Allow-Origin': env.ORIGIN, 'Access-Control-Allow-Headers': 'Content-Type' };
    const out = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, 'Content-Type': 'application/json' } });
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method !== 'POST' || req.headers.get('Origin') !== env.ORIGIN) return out({ error: 'Không được phép.' }, 403);

    let b; try { b = await req.json(); } catch { return out({ error: 'Dữ liệu không hợp lệ.' }, 400); }
    const name = String(b.name || '').trim().slice(0, 120), desc = String(b.desc || '').trim().slice(0, 400), html = String(b.html || '');
    if (!name || !html) return out({ error: 'Thiếu tên hoặc file.' }, 400);
    if (html.length > MAX_B64 || !/^[A-Za-z0-9+/=]+$/.test(html)) return out({ error: 'File quá lớn hoặc sai định dạng.' }, 400);

    const gh = (p, o = {}) => fetch('https://api.github.com/repos/' + env.REPO + p, { ...o, headers: {
      Authorization: 'Bearer ' + env.TOKEN, Accept: 'application/vnd.github+json', 'User-Agent': 'guest-upload', 'Content-Type': 'application/json' } });
    const id = 'khach-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

    for (let i = 0; i < 4; i++) {
      const r = await gh('/contents/models.json'); if (!r.ok) return out({ error: 'Máy chủ chưa cấu hình đúng.' }, 502);
      const j = await r.json();
      const data = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(j.content.replace(/\n/g, '')), c => c.charCodeAt(0))));
      if (data.models.filter(m => m.guest).length >= MAX_GUEST) return out({ error: 'Thư mục khách đã đầy, vui lòng liên hệ chủ trang.' }, 429);
      data.folders = data.folders || [];
      if (!data.folders.some(f => f.id === FOLDER.id)) data.folders.push(FOLDER);
      const file = 'models/' + id + '.html';
      if (i === 0) {
        const up = await gh('/contents/' + file, { method: 'PUT', body: JSON.stringify({ message: 'Khách gửi: ' + name, content: html }) });
        if (!up.ok) return out({ error: 'Không lưu được file.' }, 502);
      }
      data.models.unshift({ id, name, desc, file, size: Math.floor(html.length * 3 / 4), date: new Date().toISOString().slice(0, 10), folder: FOLDER.id, guest: true });
      const text = JSON.stringify(data, null, 2) + '\n';
      const put = await gh('/contents/models.json', { method: 'PUT', body: JSON.stringify({
        message: 'Khách gửi: ' + name, sha: j.sha, content: btoa(String.fromCharCode(...new TextEncoder().encode(text))) }) });
      if (put.ok) return out({ ok: true, id });
      if (put.status !== 409 && put.status !== 422) break;   // trùng lúc có người khác ghi: đọc lại rồi thử tiếp
    }
    return out({ error: 'Máy chủ đang bận, hãy thử lại.' }, 503);
  }
};
