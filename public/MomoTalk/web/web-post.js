/*!
 * ForJiang · MomoTalk Web 版
 * 网页端样式微调、Escape 关闭浮层、JSON 拖拽导入与全量备份恢复增强
 */
(function () {
  if (window.__mmtWebPostReady) return;
  window.__mmtWebPostReady = true;

  // 1. 网页端交互样式适配：隐藏仅限桌面置顶的开关，允许选择气泡文本与输入框内容
  const style = document.createElement('style');
  style.id = 'mmt-web-style';
  style.textContent = `
    #opt-aot-item { display: none !important; }
    input, textarea, select, .msg-bubble {
      user-select: text !important;
      -webkit-user-select: text !important;
    }
    .contact-list, .chat-content, .more-body {
      -webkit-overflow-scrolling: touch;
    }
  `;
  (document.head || document.documentElement).appendChild(style);

  // 2. Escape 键关闭顶层自定义浮层（与桌面/Android 返回键对齐）
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    const removeIds = [
      'mmt-persona-overlay',
      'mmt-wechat-qr-overlay',
      'mmt-myavatar-overlay',
      'mmt-clear-overlay',
    ];
    for (const id of removeIds) {
      const el = document.getElementById(id);
      if (el && el.style.display !== 'none') {
        el.remove();
        e.preventDefault();
        return;
      }
    }
    const hideIds = ['mmt-deploy-overlay', 'mmt-donate-overlay'];
    for (const id of hideIds) {
      const el = document.getElementById(id);
      if (el && el.style.display !== 'none') {
        el.style.display = 'none';
        e.preventDefault();
        return;
      }
    }
  });

  // 3. 支持拖拽 .json 备份文件到网页任意位置触发导入（优先于图片拖拽拦截）
  document.addEventListener('dragover', function (e) { e.preventDefault(); });
  document.addEventListener('drop', function (e) {
    const input = document.getElementById('file-import');
    if (!input || !e.dataTransfer || !e.dataTransfer.files) return;
    const files = Array.prototype.slice.call(e.dataTransfer.files);
    const jsonFile = files.find((f) => f && f.name && f.name.toLowerCase().endsWith('.json'));
    if (!jsonFile) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    document.body.classList.remove('mmt-dragging');
    try {
      const dt = new DataTransfer();
      dt.items.add(jsonFile);
      input.files = dt.files;
      input.dispatchEvent(new Event('change'));
    } catch {}
  }, true);

  // 4. 导入全量备份时一并恢复扩展配置（AI 人设/补充设定/音色映射/自定义头像）
  const RESTORE_ALLOW_PREFIX = [
    'mmt_ai_persona_v1',
    'mmt_ai_persona_extra_v1',
    'mmt_ai_memory_v1',
    'mmt_voice_map_v1',
    'mmt_gptsovits_map_v1',
    'mmt_voice_settings_v1',
    'mmt_sensei_avatar_v1',
    'mmt_sensei_avatar_show_v1',
    'mmt_demo_mode_v1',
    'mmt_theme_v1',
  ];
  function restoreMmtStorageSnapshot(snap) {
    if (!snap || typeof snap !== 'object') return;
    for (const key of RESTORE_ALLOW_PREFIX) {
      if (Object.prototype.hasOwnProperty.call(snap, key) && typeof snap[key] === 'string') {
        try { localStorage.setItem(key, snap[key]); } catch {}
      }
    }
  }

  let wrapTries = 0;
  function patchImportData() {
    if (typeof window.importData !== 'function') return false;
    if (window.importData.__mmtWebWrap) return true;
    const orig = window.importData;
    window.importData = function (event) {
      const file = event && event.target && event.target.files && event.target.files[0];
      if (file) {
        try {
          const reader = new FileReader();
          reader.onload = function (ev) {
            try {
              const parsed = JSON.parse(String((ev && ev.target && ev.target.result) || '{}'));
              if (parsed && parsed.mmtWebStorage) restoreMmtStorageSnapshot(parsed.mmtWebStorage);
            } catch {}
          };
          reader.readAsText(file);
        } catch {}
      }
      return orig.apply(this, arguments);
    };
    window.importData.__mmtWebWrap = true;
    return true;
  }
  if (!patchImportData()) {
    const t = setInterval(() => {
      if (patchImportData() || ++wrapTries > 20) clearInterval(t);
    }, 250);
  }
})();
