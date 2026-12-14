/* Cloudflare Worker: nhận mẫu của khách, ghi thẳng vào thư mục "Khách".
   Chỉ có chức năng THÊM. Không có đường nào để khách xoá hoặc sửa mẫu. */
const MAX_B64 = 11 * 1024 * 1024;   // ~8 MB file gốc
const MAX_GUEST = 60;               // tối đa số mẫu khách
const FOLDER = { id: 'khach', name: 'Khách' };

export default {
  async fetch(req, env) {
    const allowed = String(env.ORIGIN || '').split(',').map(x => x.trim().replace(/\/+$/, '')).filter(Boolean);
    const origin = req.headers.get('Origin') || '';
    const cors = { 'Access-Control-Allow-Origin': origin || allowed[0] || '*', 'Access-Control-Allow-Headers': 'Content-Type', 'Vary': 'Origin' };
    const out = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, 'Content-Type': 'application/json' } });
    try {
      if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
      if (req.method !== 'POST') return out({ error: 'Worker đang chạy. Địa chỉ này chỉ nhận POST từ trang web.' }, 405);
      const miss = ['TOKEN', 'REPO', 'ORIGIN'].filter(k => !env[k]);
      if (miss.length) return out({ error: 'Worker thiếu biến: ' + miss.join(', ') }, 500);
      if (!allowed.includes(origin)) return out({ error: 'Sai ORIGIN: Worker đang cho phép "' + allowed.join(', ') + '" nhưng trang gửi từ "' + origin + '". Hãy sửa biến ORIGIN.' }, 403);

      let b; try { b = await req.json(); } catch { return out({ error: 'Dữ liệu không hợp lệ.' }, 400); }
      const name = String(b.name || '').trim().slice(0, 120), desc = String(b.desc || '').trim().slice(0, 400), html = String(b.html || '');
      if (!name || !html) return out({ error: 'Thiếu tên hoặc file.' }, 400);
      if (html.length > MAX_B64) return out({ error: 'File quá lớn (tối đa 8 MB).' }, 400);

      const gh = (p, o = {}) => fetch('https://api.github.com/repos/' + env.REPO + p, { ...o, headers: {
        Authorization: 'Bearer ' + env.TOKEN, Accept: 'application/vnd.github+json', 'User-Agent': 'guest-upload', 'Content-Type': 'application/json' } });
      const id = 'khach-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const file = 'models/' + id + '.html';
      let uploaded = false;

      for (let i = 0; i < 4; i++) {
        const r = await gh('/contents/models.json');
        if (!r.ok) return out({ error: 'Không đọc được models.json (GitHub ' + r.status + '). Kiểm tra biến REPO và quyền của TOKEN.' }, 502);
        const j = await r.json();
        const data = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(j.content.replace(/\n/g, '')), c => c.charCodeAt(0))));
        if (data.models.filter(m => m.guest).length >= MAX_GUEST) return out({ error: 'Thư mục khách đã đầy, vui lòng liên hệ chủ trang.' }, 429);
        data.folders = data.folders || [];
        if (!data.folders.some(f => f.id === FOLDER.id)) data.folders.push(FOLDER);
        if (!uploaded) {
          const up = await gh('/contents/' + file, { method: 'PUT', body: JSON.stringify({ message: 'Khách gửi file: ' + name, content: html }) });
          if (!up.ok) return out({ error: 'Không lưu được file (GitHub ' + up.status + '). Token cần quyền Contents: Read and write.' }, 502);
          uploaded = true;
        }
        data.models.unshift({ id, name, desc, file, size: Math.floor(html.length * 3 / 4), date: new Date().toISOString().slice(0, 10), folder: FOLDER.id, guest: true });
        const text = JSON.stringify(data, null, 2) + '\n';
        const put = await gh('/contents/models.json', { method: 'PUT', body: JSON.stringify({
          message: 'Khách gửi file: ' + name, sha: j.sha, content: btoa(String.fromCharCode(...new TextEncoder().encode(text))) }) });
        if (put.ok) return out({ ok: true, id });
        if (put.status !== 409 && put.status !== 422) return out({ error: 'Không cập nhật được danh sách (GitHub ' + put.status + ').' }, 502);
      }
      return out({ error: 'Máy chủ đang bận, hãy thử lại.' }, 503);
    } catch (e) {
      return out({ error: 'Lỗi trong Worker: ' + (e && e.message || e) }, 500);
    }
  }
};
