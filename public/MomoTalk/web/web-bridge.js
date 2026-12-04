/*!
 * ForJiang · MomoTalk Web 版
 * 浏览器运行时桥接：直连/同源代理请求、多语言切换、全量备份、图库缓存与 WebCrypto 存储
 */
(function () {
  if (window.__mmtWebBridgeReady) return;
  window.__mmtWebBridgeReady = true;

  const SUPPORTED_LOCALES = { 'zh-CN': 1, 'zh-TW': 1, en: 1, ja: 1 };
  const ALLOWED_METHODS = { GET: 1, POST: 1, PUT: 1, DELETE: 1, HEAD: 1, OPTIONS: 1 };
  const WEB_IMAGES_KEY = 'mmt_web_images_v1';
  const DATA_IMG_RE = /^data:image\/(png|jpeg|jpg|gif|webp);base64,(.+)$/i;

  function normalizeLocale(raw) {
    const v = String(raw || '').trim();
    if (SUPPORTED_LOCALES[v]) return v;
    const low = v.replace('_', '-').toLowerCase();
    if (low.indexOf('zh-tw') === 0 || low.indexOf('zh-hk') === 0 || low.indexOf('zh-mo') === 0 || low.indexOf('hant') >= 0) return 'zh-TW';
    if (low.indexOf('zh') === 0) return 'zh-CN';
    if (low.indexOf('ja') === 0) return 'ja';
    if (low.indexOf('en') === 0) return 'en';
    return 'zh-CN';
  }

  function bytesToBase64(bytes) {
    let bin = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(bin);
  }

  function base64ToBytes(b64) {
    const bin = atob(String(b64 || ''));
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function validateTargetUrl(rawUrl, method) {
    let u;
    try { u = new URL(String(rawUrl || '').trim()); } catch { return 'invalid URL'; }
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return 'blocked protocol: ' + u.protocol;
    const h = (u.hostname || '').toLowerCase();
    if (h === '169.254.169.254' || h.indexOf('169.254.') === 0 || h === 'metadata.google.internal' || h === '0.0.0.0' || h === 'fd00:ec2::254' || h === '[fd00:ec2::254]') {
      return 'blocked host: ' + h;
    }
    const m = String(method || 'GET').toUpperCase();
    if (!ALLOWED_METHODS[m]) return 'blocked method: ' + m;
    return '';
  }

  function formatStamp(d) {
    const p = (n) => String(n).padStart(2, '0');
    return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '_' + p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds());
  }

  function showWebToast(msg, ok) {
    document.querySelectorAll('.mmt-voice-toast, .mmt-ai-toast, .mmt-img-toast').forEach((n) => n.remove());
    const el = document.createElement('div');
    el.className = 'mmt-voice-toast';
    el.style.cssText = 'position:fixed;top:56px;left:50%;transform:translateX(-50%);z-index:10000;color:#fff;font-size:12px;padding:8px 14px;border-radius:10px;max-width:80%;box-shadow:0 6px 18px rgba(0,0,0,.25);';
    el.style.background = ok ? 'rgba(47,158,95,.95)' : 'rgba(217,83,79,.95)';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3500);
  }

  const SHELL_TEXTS = {
    'zh-CN': {
      confirmClear: '清空本地数据？',
      clearDetail: '将删除所有已添加学生、聊天记录、自定义人设与浏览器本地配置，且无法恢复。',
      cancel: '取消',
      clear: '清空',
      backupDone: '全部数据已导出为 JSON 备份',
    },
    'zh-TW': {
      confirmClear: '清空本機資料？',
      clearDetail: '將刪除所有已新增學生、聊天紀錄、自訂人設與瀏覽器本機設定，且無法復原。',
      cancel: '取消',
      clear: '清空',
      backupDone: '全部資料已匯出為 JSON 備份',
    },
    en: {
      confirmClear: 'Clear all local data?',
      clearDetail: 'All added students, chat history, custom personas, and local browser settings will be deleted permanently.',
      cancel: 'Cancel',
      clear: 'Clear',
      backupDone: 'Full backup exported as JSON',
    },
    ja: {
      confirmClear: 'ローカルデータを消去しますか？',
      clearDetail: '追加した生徒・チャット履歴・カスタム設定・ブラウザ保存データがすべて削除され、元に戻せません。',
      cancel: 'キャンセル',
      clear: '消去',
      backupDone: '全データを JSON バックアップとして保存しました',
    },
  };
  const shellText = (k) => (SHELL_TEXTS[normalizeLocale(window.__MMT_LOCALE)] || SHELL_TEXTS['zh-CN'])[k];

  // ── 1. HTTP 请求桥：本地托管 server.js 时优先走 /mmt-proxy 绕过 CORS；纯静态托管直连 fetch ──
  window.mmtVoiceBridge = {
    request: async function (url, opts) {
      const o = opts || {};
      const method = String(o.method || 'GET').toUpperCase();
      const blocked = validateTargetUrl(url, method);
      if (blocked) return { status: 0, error: blocked };

      const timeoutMs = Number(o.timeoutMs) > 0 ? Number(o.timeoutMs) : 60000;
      const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
      const timer = ctrl ? setTimeout(() => { try { ctrl.abort(); } catch {} }, timeoutMs) : null;

      try {
        if (window.__MMT_WEB_PROXY === true) {
          const proxyPayload = {
            url: String(url),
            opts: {
              method,
              headers: o.headers || undefined,
              timeoutMs,
            },
          };
          if (o.body instanceof Uint8Array) {
            proxyPayload.opts.bodyB64 = bytesToBase64(o.body);
          } else if (o.body instanceof ArrayBuffer) {
            proxyPayload.opts.bodyB64 = bytesToBase64(new Uint8Array(o.body));
          } else if (o.body != null) {
            proxyPayload.opts.body = String(o.body);
          }
          const pr = await fetch('./mmt-proxy', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(proxyPayload),
            signal: ctrl ? ctrl.signal : undefined,
          });
          return await pr.json();
        }

        const init = {
          method,
          headers: o.headers || undefined,
          signal: ctrl ? ctrl.signal : undefined,
        };
        if (method !== 'GET' && method !== 'HEAD' && o.body != null) {
          init.body = o.body;
        }
        const r = await fetch(String(url), init);
        const mime = (r.headers && r.headers.get('content-type')) || '';
        if (/audio|octet-stream/i.test(mime)) {
          const buf = new Uint8Array(await r.arrayBuffer());
          return { status: r.status, mime, b64: bytesToBase64(buf) };
        }
        return { status: r.status, mime, text: await r.text() };
      } catch (e) {
        const rawErr = String((e && e.message) || e || 'network error');
        const isAbort = e && e.name === 'AbortError';
        return { status: 0, error: isAbort ? 'request timeout' : rawErr };
      } finally {
        if (timer) clearTimeout(timer);
      }
    },
  };

  // ── 2. Shell 桥：语言切换 / 全量 JSON 备份 / 清空本地存储 / 部署指南 ───────────────
  window.mmtShell = {
    setLocale: function (loc) {
      const norm = normalizeLocale(loc);
      try { localStorage.setItem('mmt_locale', norm); } catch {}
      location.reload();
      return Promise.resolve(norm);
    },
    isAlwaysOnTop: function () { return Promise.resolve(false); },
    setAlwaysOnTop: function () { return Promise.resolve(false); },
    backupAll: function () {
      try {
        const snapshot = {};
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k != null) snapshot[k] = localStorage.getItem(k);
        }
        let baseExport = { version: 5, exportedAt: new Date().toISOString() };
        try {
          baseExport = Object.assign(baseExport, {
            myStudents: JSON.parse(snapshot.momotalk_my_students_v7 || '[]'),
            customStudents: JSON.parse(snapshot.momotalk_custom_students_v1 || '[]'),
            chats: JSON.parse(snapshot.momotalk_chats_v8 || '{}'),
          });
        } catch {}
        baseExport.mmtWebStorage = snapshot;

        const json = JSON.stringify(baseExport, null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const fname = 'momotalk_full_backup_' + formatStamp(new Date()) + '.json';
        if (typeof window.downloadBlob === 'function') {
          window.downloadBlob(blob, fname);
        } else {
          const u = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = u;
          a.download = fname;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(u), 1500);
        }
        showWebToast(shellText('backupDone'), true);
        return Promise.resolve(true);
      } catch (e) {
        return Promise.resolve(false);
      }
    },
    clearAll: function () {
      const doClear = () => {
        try { localStorage.clear(); } catch {}
        try { if (window.indexedDB) window.indexedDB.deleteDatabase('mmt_web_safe_v1'); } catch {}
        location.reload();
      };
      if (typeof window.showModal === 'function') {
        const msgHtml = '<div style="font-size:13px;color:#666;line-height:1.8;text-align:center;">' + shellText('clearDetail') + '</div>';
        window.showModal(shellText('confirmClear'), msgHtml, [
          { text: shellText('cancel'), class: 'cancel', onClick: () => typeof window.closeModal === 'function' && window.closeModal() },
          { text: shellText('clear'), class: 'danger', onClick: () => { if (typeof window.closeModal === 'function') window.closeModal(); doClear(); } },
        ]);
      } else if (window.confirm(shellText('confirmClear') + '\n' + shellText('clearDetail'))) {
        doClear();
      }
      return Promise.resolve(true);
    },
    openDeployGuide: function () {
      if (window.mmtFeatures && typeof window.mmtFeatures.showDeployGuide === 'function') {
        window.mmtFeatures.showDeployGuide();
      }
      return Promise.resolve(true);
    },
  };

  // ── 3. 本地图片存储桥：压缩后转为持久化 Data URL 并登记到可用图库列表 ───────────
  function readWebImages() {
    try {
      const raw = JSON.parse(localStorage.getItem(WEB_IMAGES_KEY) || '[]');
      if (!Array.isArray(raw)) return [];
      return raw.filter((it) => it && typeof it.url === 'string' && /^(?:data:image\/|https?:\/\/)/i.test(it.url)).slice(0, 12);
    } catch { return []; }
  }
  function writeWebImages(list) {
    let arr = list.slice(0, 12);
    while (arr.length >= 0) {
      try {
        localStorage.setItem(WEB_IMAGES_KEY, JSON.stringify(arr));
        return true;
      } catch {
        if (!arr.length) return false;
        arr = arr.slice(0, arr.length - 1);
      }
    }
    return false;
  }

  window.mmtImages = {
    save: async function (dataUrl) {
      const raw = String(dataUrl || '').trim();
      const m = DATA_IMG_RE.exec(raw);
      if (!m) return null;
      let finalUrl = raw;
      if (raw.length > 120000 && typeof window.compressImage === 'function') {
        try {
          const small = await window.compressImage(raw, 800, 0.76);
          if (typeof small === 'string' && DATA_IMG_RE.test(small)) finalUrl = small;
        } catch {}
      }
      const extMatch = DATA_IMG_RE.exec(finalUrl);
      const ext = extMatch && extMatch[1].toLowerCase() === 'jpeg' ? 'jpg' : (extMatch ? extMatch[1].toLowerCase() : 'png');
      const entry = {
        name: 'img-' + Date.now() + '-' + Math.floor(Math.random() * 1e6) + '.' + ext,
        url: finalUrl,
        mtime: Date.now(),
      };
      const cur = readWebImages().filter((x) => x.url !== finalUrl);
      cur.unshift(entry);
      writeWebImages(cur);
      return finalUrl;
    },
    list: async function () {
      return readWebImages();
    },
  };

  // ── 4. 基础 TTS 导出桥（浏览器环境使用原生 Web Speech API 直接朗读）───────────────
  window.mmtTTSBase = {
    synth: async function () {
      return { error: 'Browser cannot export raw WAV; use System TTS' };
    },
  };

  // ── 5. 安全密钥持久化桥：优先使用 WebCrypto AES-GCM (IndexedDB 密钥)，不可用时降级 UTF-8 Base64 ─
  function getDbKey() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB || !window.crypto || !window.crypto.subtle) {
        reject(new Error('WebCrypto unavailable'));
        return;
      }
      const req = window.indexedDB.open('mmt_web_safe_v1', 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('keys')) db.createObjectStore('keys');
      };
      req.onerror = () => reject(req.error || new Error('idb open error'));
      req.onsuccess = async () => {
        const db = req.result;
        try {
          const tx = db.transaction('keys', 'readonly');
          const getReq = tx.objectStore('keys').get('api_aes_v1');
          getReq.onsuccess = async () => {
            if (getReq.result) { db.close(); resolve(getReq.result); return; }
            try {
              const key = await window.crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
              const wtx = db.transaction('keys', 'readwrite');
              wtx.objectStore('keys').put(key, 'api_aes_v1');
              wtx.oncomplete = () => { db.close(); resolve(key); };
              wtx.onerror = () => { db.close(); resolve(key); };
            } catch (err) {
              db.close();
              reject(err);
            }
          };
          getReq.onerror = () => { db.close(); reject(getReq.error || new Error('idb get error')); };
        } catch (err) {
          db.close();
          reject(err);
        }
      };
    });
  }

  window.mmtSafe = {
    encrypt: async function (plain) {
      const s = String(plain || '');
      if (!s) return '';
      try {
        const key = await getDbKey();
        const iv = window.crypto.getRandomValues(new Uint8Array(12));
        const enc = new TextEncoder().encode(s);
        const cipher = new Uint8Array(await window.crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc));
        const combined = new Uint8Array(iv.length + cipher.length);
        combined.set(iv, 0);
        combined.set(cipher, iv.length);
        return 'aes:' + bytesToBase64(combined);
      } catch {
        try {
          return 'b64:' + bytesToBase64(new TextEncoder().encode(s));
        } catch {
          return '';
        }
      }
    },
    decrypt: async function (encoded) {
      const raw = String(encoded || '');
      if (!raw) return '';
      if (raw.indexOf('b64:') === 0) {
        try {
          return new TextDecoder().decode(base64ToBytes(raw.slice(4)));
        } catch { return ''; }
      }
      if (raw.indexOf('aes:') === 0) {
        try {
          const key = await getDbKey();
          const combined = base64ToBytes(raw.slice(4));
          if (combined.length <= 12) return '';
          const iv = combined.subarray(0, 12);
          const data = combined.subarray(12);
          const plainBuf = await window.crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, data);
          return new TextDecoder().decode(new Uint8Array(plainBuf));
        } catch { return ''; }
      }
      return '';
    },
  };
})();
