/*!
 * ForJiang · MomoTalk 桌面版
 * 桌面特性扩展:页头居中 + 部署指南浮层 + Demo 模式(上游 v8 编辑/播放功能) + 瓷贴栏追加
 * (社团表情/本地图片/回复框/好感故事/旁白/播放/截图均由上游 v8 原生提供)
 *
 * Author: ForJiang <https://forjiang.github.io>
 * Copyright (c) 2026 ForJiang. Released under the GPL-3.0-or-later License.
 */
(() => {
  const toast = (msg, ok) => {
    document.querySelectorAll('.mmt-voice-toast, .mmt-ai-toast, .mmt-img-toast').forEach((t) => t.remove());
    const el = document.createElement('div');
    el.className = 'mmt-voice-toast';
    el.style.background = ok ? 'rgba(47,158,95,.95)' : 'rgba(217,83,79,.95)';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 4200);
  };
  const CSS = `
    .mmt-shot-preview{max-width:100%;max-height:52vh;display:block;margin:0 auto;border-radius:10px;
      border:1px solid #eee0e5;}
    #mmt-deploy-overlay{position:fixed;inset:0;background:rgba(43,34,48,.55);z-index:9000;
      display:flex;align-items:center;justify-content:center;padding:18px;}
    #mmt-deploy-overlay .dg-win{background:#fff;border-radius:16px;width:100%;max-width:520px;max-height:100%;
      display:flex;flex-direction:column;overflow:hidden;box-shadow:0 18px 50px rgba(40,20,30,.3);}
    #mmt-deploy-overlay .dg-head{display:flex;align-items:center;justify-content:space-between;
      padding:12px 16px;background:#e56d84;color:#fff;font-weight:600;font-size:15px;}
    #mmt-deploy-overlay .dg-close{border:none;background:rgba(255,255,255,.25);color:#fff;width:26px;height:26px;
      border-radius:8px;cursor:pointer;font-size:13px;}
    #mmt-deploy-overlay .dg-body{flex:1;overflow-y:auto;padding:14px 16px;background:#fff;}
    #mmt-deploy-overlay .dg-h{font-weight:600;color:#e56d84;font-size:13.5px;margin:12px 0 5px;}
    #mmt-deploy-overlay .dg-p{font-size:12.5px;line-height:1.75;color:#3a3040;margin:4px 0;}
    #mmt-deploy-overlay .dg-row{display:grid;grid-template-columns:auto 1fr;border-left:3px solid #f0a4b4;
      background:#fdf4f6;border-radius:8px;padding:7px 10px;margin:6px 0;gap:2px 12px;}
    #mmt-deploy-overlay .dg-row.alt{background:#fbf9fa;border-left-color:#d9c3cb;}
    #mmt-deploy-overlay .dg-c1{font-weight:600;color:#c94f66;font-size:12px;grid-column:1;}
    #mmt-deploy-overlay .dg-c2{font-size:12px;color:#3a3040;grid-column:2;grid-row:1;}
    #mmt-deploy-overlay .dg-c3{font-size:11px;color:#8a7a83;grid-column:2;grid-row:2;}
    #mmt-deploy-overlay .dg-tip{text-align:center;color:#8a7a83;font-size:11px;margin-top:14px;}
    #mmt-deploy-overlay .dg-foot{display:flex;gap:10px;padding:10px 16px;border-top:1px solid #f0e3e8;background:#fdf8fa;}
    #mmt-deploy-overlay .dg-foot button{flex:1;padding:9px 0;border-radius:10px;border:1px solid #f0c9d4;
      font-size:13px;cursor:pointer;background:#fdf0f3;color:#e56d84;font-weight:600;}
    #mmt-deploy-overlay .dg-foot button:hover{filter:brightness(.97);}
    .mmt-donate-folder{border:1px solid #eee0e5;border-radius:12px;overflow:hidden;background:#fff;flex:none;}
    .mmt-donate-folder-btn{width:100%;display:flex;align-items:center;gap:10px;padding:12px 14px;border:none;
      background:#fdf7f9;color:#2b2230;cursor:pointer;font-family:inherit;text-align:left;transition:background .15s;}
    .mmt-donate-folder-btn:hover{background:#fceef2;}
    .mmt-donate-folder-ico{width:28px;height:28px;border-radius:8px;background:rgba(229,109,132,.14);color:#e56d84;
      display:flex;align-items:center;justify-content:center;flex:none;}
    .mmt-donate-folder-ico svg{width:17px;height:17px;fill:currentColor;display:block;}
    .mmt-donate-folder-name{font-size:14px;font-weight:700;color:#2b2230;}
    .mmt-donate-folder-sub{margin-left:auto;font-size:11px;color:#8a7a83;padding:2px 7px;border-radius:6px;
      background:#fff;border:1px solid #f0e3e8;white-space:nowrap;}
    .mmt-donate-folder-arrow{color:#c98a9a;font-size:18px;line-height:1;transition:transform .2s ease;margin-left:4px;}
    .mmt-donate-folder.open .mmt-donate-folder-arrow{transform:rotate(90deg);}
    .mmt-donate-folder-body{display:none;flex-direction:column;gap:12px;padding:12px;border-top:1px solid #f0e3e8;background:#fff;}
    .mmt-donate-folder.open .mmt-donate-folder-body{display:flex;}
    .mmt-donate-qr-card{border:1px solid #eee0e5;border-radius:10px;padding:12px;text-align:center;flex:none;}
    .mmt-donate-qr-card img{width:min(100%, 260px);border-radius:8px;display:block;margin:0 auto;}
  `;
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: CSS }));
  // 列表页页头标题居中(.header-logo 自带 margin-right:auto 会压过 justify-content,需一并覆盖);
  // 聊天页页头上游 v8 已原生居中,不动(其播放/截图按钮为流内元素)
  const HC = document.createElement('style');
  HC.textContent = `
    .header { justify-content: center; }
    .header .header-logo { margin-left: auto !important; margin-right: auto !important; }
  `;
  document.head.appendChild(HC);

  // 旧令牌绝对 URL 清洗:令牌持久化之前的启动会话随机生成前缀,
  // 历史消息里的表情/图片链接(/<旧token>/resources/…)重启后 404;
  // 统一改写为当前前缀(localStorage 与已载入内存的 chats 各修一份,v8 items 结构)
  function fixEmojiUrls() {
    try {
      const cur = location.origin + location.pathname.replace(/\/[^/]*$/, '/');
      const re = /https?:\/\/127\.0\.0\.1:\d+\/[A-Za-z0-9_-]+\/(resources\/(?:emoji\/\d+\.png|[^"'\s)]*\.(?:png|jpe?g|gif|webp)))/g;
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const k = localStorage.key(i);
        const v = localStorage.getItem(k);
        if (v && v.indexOf('127.0.0.1:') !== -1 && v.indexOf('/resources/') !== -1) {
          const nv = v.replace(re, cur + '$1');
          if (nv !== v) { try { localStorage.setItem(k, nv); } catch {} }
        }
      }
      if (typeof chats !== 'undefined' && chats && typeof chats === 'object') {
        Object.values(chats).forEach((arr) => {
          if (!Array.isArray(arr)) return;
          arr.forEach((b) => {
            if (!b || !Array.isArray(b.items)) return;
            b.items.forEach((it) => {
              ['src', 'text'].forEach((f) => {
                if (typeof it[f] === 'string' && it[f].indexOf('127.0.0.1:') !== -1) {
                  it[f] = it[f].replace(re, cur + '$1');
                }
              });
            });
          });
        });
      }
    } catch {}
  }
  fixEmojiUrls();
  if (typeof chats === 'undefined') setTimeout(fixEmojiUrls, 800);

  function state() { return window.__mmtChatState && window.__mmtChatState(); }

  // ── 新电脑部署指南:软件内预览浮层(支持四语 + 相对路径 ./docs/deploy-guide.pdf) ──
  const GUIDE_LABELS = {
    'zh-CN': {
      title: '新电脑部署指南',
      overviewH: '一分钟总览',
      overviewP: 'MomoTalk 的本地模型对话目前暂仅支持 Ollama（聊天与视觉模型，默认地址 http://127.0.0.1:11434/v1），语音克隆可配合 voice-studio 使用；也可直接在通用设置中填写云端 OpenAI 兼容 API。',
      rowA1: 'A 手动安装 Ollama（推荐）', rowA2: '前往 https://ollama.com/download 安装，再执行 ollama pull 拉取模型', rowA3: 'Windows / macOS 最轻量开箱',
      rowB1: 'B 迁移包 / 脚本', rowB2: '配合 Release 脚本批量迁移 voice-studio 与模型（需下载对应脚本）', rowB3: '需要离线迁移完整环境',
      methodAH: '本地 Ollama 下载与远程拉取模型',
      methodA: [
        '1. 下载安装 Ollama：官网 https://ollama.com/download （Windows 可安装 OllamaSetup.exe 或在 PowerShell 执行 winget install Ollama.Ollama；macOS 下载 DMG 安装），安装后启动并保持后台运行。',
        '2. 远程拉取模型（终端执行）：默认聊天模型 ollama pull qwen2.5:7b，轻量聊天模型 ollama pull qwen2.5:1.5b，图片识别模型（可选）ollama pull qwen2.5vl:3b；执行 ollama list 可查看已下载模型。',
        '3. 打开 MomoTalk → 更多 → 通用设置 → 连接，保持 http://127.0.0.1:11434/v1（API Key 留空），点「拉取」或「测试」即可开始本地对话。',
      ],
      winH: 'Windows 用户提示',
      winP: '如果使用旧电脑迁移脚本，可配合 Release 中的 setup-momotalk.bat / make-migration-pack.bat；纯本地文本对话只需安装 Ollama 并拉取模型即可开箱使用。',
      methodBH: '方式 B：全套环境迁移/部署脚本',
      methodB: ['1. 若需本地克隆语音（voice-studio），可运行配套 setup-momotalk 脚本部署运行环境。', '2. 启动服务后在通用设置 / 语音设置中完成就绪测试。'],
      dailyH: '日常使用',
      daily: ['聊天：发消息 AI 自动回复；点学生头像重新生成；发图会先识别图片内容再回复。', '语音：点消息旁的小喇叭，学生音色朗读；语音设置里可切 GPT-SoVITS / RVC 变声引擎。', '创作：聊天页顶部「播放」可做动画回放；更多面板可发回复框、好感故事、旁白；Demo 模式可手动扮演师生双方。', '语言：简/繁/EN/日 四语切换，学生名字同步官方译名。', '备份：菜单 文件 → 备份数据（Ctrl/Cmd+Shift+B），自选保存位置；换电脑导入备份即可。'],
      faqH: '常见问题',
      faqs: [['首句语音等待很久', '语音服务冷启动加载模型，30–60 秒属正常'], ['AI 首次回复慢', '聊天模型按需加载，约 10–20 秒'], ['本机只有轻量模型（如 qwen2.5:1.5b）', 'MomoTalk 会自动检测并切换为已安装模型，也可在设置下拉框手动挑选'], ['图片识别无反应', '本地视觉需执行 ollama pull qwen2.5vl:3b，或填写支持视觉的云端接口'], ['语音没有声音', '语音设置 → 检测服务；未启用本地服务时自动回退系统 TTS']],
      tip: '所有数据只存在本机 · ForJiang © 2026', pdf: '下载 PDF 版', pdfName: 'MomoTalk-部署指南.pdf', ok: '我知道了',
    },
    'zh-TW': {
      title: '新電腦部署指南',
      overviewH: '一分鐘總覽',
      overviewP: 'MomoTalk 的本地模型對話目前暫僅支援 Ollama（預設位址 http://127.0.0.1:11434/v1），語音可搭配 voice-studio 使用；也可直接在一般設定填寫雲端 OpenAI 相容 API。',
      rowA1: 'A 安裝 Ollama（推薦）', rowA2: '前往 https://ollama.com/download 安裝並執行 ollama pull 拉取模型', rowA3: 'Windows / macOS 最快啟用',
      rowB1: 'B 遷移包 / 腳本', rowB2: '搭配 Release 腳本批次搬運 voice-studio 與模型', rowB3: '需要離線遷移完整環境',
      methodAH: '本地 Ollama 下載與遠端拉取模型',
      methodA: [
        '1. 前往 https://ollama.com/download 安裝 Ollama（Windows 可執行 winget install Ollama.Ollama），並保持背景執行。',
        '2. 終端機執行 ollama pull qwen2.5:7b（或輕量模型 ollama pull qwen2.5:1.5b），識圖可執行 ollama pull qwen2.5vl:3b；執行 ollama list 確認模型。',
        '3. 前往 一般設定 → 連線（http://127.0.0.1:11434/v1），點「拉取」與「測試」即可對話。',
      ],
      winH: 'Windows 使用者',
      winP: '純文字對話只需安裝 Ollama 與模型即可使用；進階語音可搭配 setup-momotalk.bat。',
      methodBH: '方式 B：完整腳本部署',
      methodB: ['1. 執行 setup-momotalk 安裝並設定 voice-studio 與相關模型。', '2. 於設定畫面點擊檢測連線確認就緒。'],
      dailyH: '日常使用',
      daily: ['聊天：發訊息 AI 自動回覆；點學生頭像重新生成；發圖會先辨識圖片再回覆。', '語音：點訊息旁喇叭圖示朗讀；語音設定可切換 GPT-SoVITS / RVC 引擎。', '創作：Demo 模式可手動扮演師生雙方。', '備份：檔案 → 備份資料，自選儲存位置。'],
      faqH: '常見問題',
      faqs: [['首句語音等待很久', '語音服務冷啟動載入模型，30–60 秒屬正常'], ['想換 AI 模型', '通用設定 → 拉取並從下拉選單切換，或填寫雲端 API']],
      tip: '所有資料僅儲存在本機 · ForJiang © 2026', pdf: '下載 PDF 版', pdfName: 'MomoTalk-部署指南.pdf', ok: '我知道了',
    },
    en: {
      title: 'Desktop Setup Guide',
      overviewH: 'Overview',
      overviewP: 'Local model chat in MomoTalk currently supports Ollama (default http://127.0.0.1:11434/v1), optionally paired with voice-studio for cloning, or any OpenAI-compatible cloud API.',
      rowA1: 'Option A · Ollama Setup', rowA2: 'Install Ollama from https://ollama.com/download and pull models with ollama pull', rowA3: 'Quickest local setup',
      rowB1: 'Option B · Migration Pack', rowB2: 'Use Release migration scripts to move models & voice-studio offline', rowB3: 'Moving an existing full setup',
      methodAH: 'Download Ollama & Pull Models Remotely',
      methodA: [
        '1. Install Ollama from https://ollama.com/download (or run winget install Ollama.Ollama on Windows) and start it.',
        '2. Pull chat/vision models via terminal: ollama pull qwen2.5:7b (or lightweight ollama pull qwen2.5:1.5b), plus optional ollama pull qwen2.5vl:3b; check with ollama list.',
        '3. Open General Settings → Connection (http://127.0.0.1:11434/v1), click Fetch and Test to start chatting.',
      ],
      winH: 'Windows Users',
      winP: 'For local text chat, installing Ollama and pulling a chat model is sufficient; use setup-momotalk.bat only if bundling voice-studio.',
      methodBH: 'Option B: Scripted Full Setup',
      methodB: ['1. Run setup-momotalk / make-migration-pack from Releases if moving a full voice-studio setup.', '2. Verify connectivity in Settings before chatting.'],
      dailyH: 'Daily Tips',
      daily: ['Chat: AI replies automatically when enabled; click a student avatar to regenerate.', 'Voice: Click the speaker icon beside student bubbles; switch engines in Voice settings.', 'Backup: File → Back Up Data exports your chats and settings locally.'],
      faqH: 'FAQ',
      faqs: [['Slow first voice/reply', 'Initial model cold-load may take 10–60s locally'], ['Change AI / Vision URL', 'General Settings → API URL / Vision API URL']],
      tip: 'All data stays on your device · ForJiang © 2026', pdf: 'Download PDF', pdfName: 'MomoTalk-Setup-Guide.pdf', ok: 'Got it',
    },
    ja: {
      title: 'セットアップガイド',
      overviewH: '概要',
      overviewP: 'ローカルモデル対話は現在 Ollama（既定アドレス http://127.0.0.1:11434/v1）に対応しています。voice-studio との音声連携や OpenAI 互換クラウド API も利用できます。',
      rowA1: 'A Ollama 導入（推奨）', rowA2: 'https://ollama.com/download から導入し ollama pull でモデルを取得', rowA3: '手軽にローカル対話を開始',
      rowB1: 'B 移行パック', rowB2: '既存の環境・モデルをまとめて新しい PC に移行します', rowB3: '旧環境を丸ごと移行する場合',
      methodAH: 'Ollama のダウンロードとモデル取得（pull）',
      methodA: [
        '1. https://ollama.com/download から Ollama をインストールし起動します（Windows は winget install Ollama.Ollama でも可）。',
        '2. ターミナルで ollama pull qwen2.5:7b（軽量版は ollama pull qwen2.5:1.5b）、視覚認識は ollama pull qwen2.5vl:3b を実行し、ollama list で確認します。',
        '3. 一般設定 → 接続（http://127.0.0.1:11434/v1）で「取得」→「テスト」を実行すると対話できます。',
      ],
      winH: 'Windows ユーザー',
      winP: 'テキスト対話は Ollama の導入だけで開始できます。移行スクリプトは setup-momotalk.bat を使用してください。',
      methodBH: '方法 B：一括スクリプト',
      methodB: ['1. voice-studio も含めて移行する場合は Release のスクリプトを実行します。', '2. 設定画面で接続確認を行ってください。'],
      dailyH: '使い方のヒント',
      daily: ['チャット：AI が自動返信します。生徒アバターをクリックすると再生成できます。', '音声：吹き出し横のスピーカーで再生、音声設定でエンジンを切り替えられます。'],
      faqH: 'よくある質問',
      faqs: [['初回の応答や音声が遅い', 'ローカルモデルの初回ロードには 10〜60 秒かかる場合があります'], ['AI / 画像認識先を変えたい', '一般設定の API URL / Vision URL から変更できます']],
      tip: 'データはすべてローカル保存 · ForJiang © 2026', pdf: 'PDF をダウンロード', pdfName: 'MomoTalk-Setup-Guide.pdf', ok: '閉じる',
    },
  };
  function showDeployGuide() {
    let ov = document.getElementById('mmt-deploy-overlay');
    if (ov) { ov.style.display = 'flex'; return; }
    const G = GUIDE_LABELS[window.__MMT_LOCALE] || GUIDE_LABELS['zh-CN'];
    ov = document.createElement('div');
    ov.id = 'mmt-deploy-overlay';
    ov.innerHTML = `
      <div class="dg-win">
        <div class="dg-head"><span></span><button class="dg-close" type="button">✕</button></div>
        <div class="dg-body">
          <div class="dg-h" id="dg-ov-h"></div><div class="dg-p" id="dg-ov-p"></div>
          <div class="dg-row"><div class="dg-c1" id="dg-ra1"></div><div class="dg-c2" id="dg-ra2"></div><div class="dg-c3" id="dg-ra3"></div></div>
          <div class="dg-row alt"><div class="dg-c1" id="dg-rb1"></div><div class="dg-c2" id="dg-rb2"></div><div class="dg-c3" id="dg-rb3"></div></div>
          <div id="dg-dyn"></div>
          <div class="dg-tip" id="dg-tip"></div>
        </div>
        <div class="dg-foot"><button class="dg-pdf" type="button"></button><button class="dg-ok" type="button"></button></div>
      </div>`;
    ov.querySelector('.dg-head span').textContent = G.title;
    ov.querySelector('#dg-ov-h').textContent = G.overviewH;
    ov.querySelector('#dg-ov-p').textContent = G.overviewP;
    ov.querySelector('#dg-ra1').textContent = G.rowA1; ov.querySelector('#dg-ra2').textContent = G.rowA2; ov.querySelector('#dg-ra3').textContent = G.rowA3;
    ov.querySelector('#dg-rb1').textContent = G.rowB1; ov.querySelector('#dg-rb2').textContent = G.rowB2; ov.querySelector('#dg-rb3').textContent = G.rowB3;
    const dyn = ov.querySelector('#dg-dyn');
    const addSec = (heading, paras) => {
      const h = document.createElement('div'); h.className = 'dg-h'; h.textContent = heading; dyn.appendChild(h);
      paras.forEach((t) => { const p = document.createElement('div'); p.className = 'dg-p'; p.textContent = t; dyn.appendChild(p); });
    };
    addSec(G.methodAH, G.methodA);
    addSec(G.winH, [G.winP]);
    addSec(G.methodBH, G.methodB);
    addSec(G.dailyH, G.daily);
    const fh = document.createElement('div'); fh.className = 'dg-h'; fh.textContent = G.faqH; dyn.appendChild(fh);
    G.faqs.forEach(([q, a], idx) => {
      const r = document.createElement('div'); r.className = 'dg-row' + (idx % 2 ? ' alt' : '');
      const c1 = document.createElement('div'); c1.className = 'dg-c1'; c1.textContent = q;
      const c2 = document.createElement('div'); c2.className = 'dg-c2'; c2.textContent = a;
      r.append(c1, c2); dyn.appendChild(r);
    });
    ov.querySelector('#dg-tip').textContent = G.tip;
    ov.querySelector('.dg-pdf').textContent = G.pdf;
    ov.querySelector('.dg-ok').textContent = G.ok;
    document.body.appendChild(ov);
    ov.querySelector('.dg-close').onclick = () => { ov.style.display = 'none'; };
    ov.querySelector('.dg-ok').onclick = () => { ov.style.display = 'none'; };
    ov.querySelector('.dg-pdf').onclick = () => {
      const a = document.createElement('a');
      a.href = './docs/deploy-guide.pdf';
      a.download = G.pdfName || 'MomoTalk-Deploy-Guide.pdf';
      document.body.appendChild(a); a.click(); a.remove();
    };
    ov.addEventListener('click', (e) => { if (e.target === ov) ov.style.display = 'none'; });
  }

  // ── 上游瓷贴栏追加:学生人设 + 清空聊天 + 部署指南(表情/图片/回复框/好感故事/旁白为上游原生) ──
  const TILE_LABELS = {
    'zh-CN': { persona: '学生人设', clear: '清空聊天', clearAsk: '确定要清空当前聊天记录吗？', cancel: '取消', confirm: '确定清空', guide: '部署指南' },
    'zh-TW': { persona: '學生人設', clear: '清空聊天', clearAsk: '確定要清空目前聊天紀錄嗎？', cancel: '取消', confirm: '確定清空', guide: '部署指南' },
    en: { persona: 'Persona', clear: 'Clear Chat', clearAsk: 'Clear all messages in the current chat?', cancel: 'Cancel', confirm: 'Clear', guide: 'Setup Guide' },
    ja: { persona: '生徒設定', clear: '履歴消去', clearAsk: '現在のチャット履歴をすべて削除しますか？', cancel: 'キャンセル', confirm: '消去する', guide: 'セットアップ' },
  };
  const TL = TILE_LABELS[window.__MMT_LOCALE] || TILE_LABELS['zh-CN'];
  function openClearFallbackModal(st) {
    document.getElementById('mmt-clear-overlay')?.remove();
    const ov = document.createElement('div');
    ov.id = 'mmt-clear-overlay';
    ov.style.cssText = 'position:fixed;inset:0;background:rgba(43,34,48,.55);z-index:9002;display:flex;align-items:center;justify-content:center;padding:18px;';
    const win = document.createElement('div');
    win.style.cssText = 'background:#fff;border-radius:14px;width:100%;max-width:320px;overflow:hidden;box-shadow:0 18px 50px rgba(40,20,30,.3);';
    const hd = document.createElement('div');
    hd.style.cssText = 'padding:12px 16px;background:#e56d84;color:#fff;font-weight:600;font-size:14px;';
    hd.textContent = TL.clear;
    const bd = document.createElement('div');
    bd.style.cssText = 'padding:16px;font-size:13px;color:#3a3040;line-height:1.6;';
    bd.textContent = TL.clearAsk;
    const ft = document.createElement('div');
    ft.style.cssText = 'display:flex;gap:8px;padding:10px 16px 14px;';
    const btnCancel = document.createElement('button');
    btnCancel.type = 'button'; btnCancel.className = 'mmt-clear-cancel';
    btnCancel.style.cssText = 'flex:1;padding:8px 0;border-radius:9px;border:1px solid #f0c9d4;background:#fff;color:#5a5060;font-size:13px;cursor:pointer;';
    btnCancel.textContent = TL.cancel;
    const btnOk = document.createElement('button');
    btnOk.type = 'button'; btnOk.className = 'mmt-clear-confirm';
    btnOk.style.cssText = 'flex:1;padding:8px 0;border-radius:9px;border:none;background:#d9534f;color:#fff;font-weight:600;font-size:13px;cursor:pointer;';
    btnOk.textContent = TL.confirm;
    btnCancel.onclick = () => ov.remove();
    btnOk.onclick = () => { ov.remove(); try { st.clearChat(); } catch {} };
    ov.addEventListener('click', (e) => { if (e.target === ov) ov.remove(); });
    ft.append(btnCancel, btnOk);
    win.append(hd, bd, ft);
    ov.appendChild(win);
    document.body.appendChild(ov);
  }
  function buildFeatureTiles() {
    const tiles = document.getElementById('more-tiles');
    if (!tiles || document.getElementById('mmt-tile-clear')) return;
    const mk = (id, label, svg) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'more-tile';
      b.id = id;
      b.title = label;
      b.innerHTML = `<span class="more-tile-icon">${svg}</span><span class="more-tile-label">${label}</span>`;
      return b;
    };
    const personaBtn = mk('mmt-tile-persona', TL.persona,
      '<svg viewBox="0 0 24 24" style="fill:none" fill="none" stroke="#e56d84" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="7.5" r="3.5"/><path d="M4.5 19.5c.6-2.7 3.1-4.5 6.5-4.5.9 0 1.8.1 2.6.4"/><path d="M15.2 19.2l4.6-4.6 1.6 1.6-4.6 4.6-2 .4.4-2z"/></svg>');
    const personaIconBox = personaBtn.querySelector('.more-tile-icon');
    if (personaIconBox) personaIconBox.style.background = '#fff0f4';
    personaBtn.addEventListener('click', () => {
      if (typeof window.closeMorePanel === 'function') window.closeMorePanel();
      if (window.mmtAi && typeof window.mmtAi.openPersonaModal === 'function') {
        window.mmtAi.openPersonaModal();
      }
    });
    const clearBtn = mk('mmt-tile-clear', TL.clear,
      '<svg viewBox="0 0 24 24" fill="none" stroke="#7a8aa0" stroke-width="1.7"><path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13"/></svg>');
    clearBtn.addEventListener('click', () => {
      const trig = document.getElementById('mmt-clear-chat');
      if (trig) { trig.click(); return; }
      const st = state();
      if (st && st.id != null) openClearFallbackModal(st);
    });
    const guideBtn = mk('mmt-tile-guide', TL.guide,
      '<svg viewBox="0 0 24 24" fill="none" stroke="#7a8aa0" stroke-width="1.7"><path d="M12 6.5c-1.6-1.3-3.8-2-6-2v13c2.2 0 4.4.7 6 2 1.6-1.3 3.8-2 6-2v-13c-2.2 0-4.4.7-6 2z"/><path d="M12 6.5v13"/></svg>');
    guideBtn.addEventListener('click', () => showDeployGuide());
    tiles.appendChild(personaBtn);
    tiles.appendChild(clearBtn);
    tiles.appendChild(guideBtn);
  }

  // ── 更多按钮:图标改为向下箭头,菜单向下展开(微信式);展开时箭头旋转 180° ──
  function buildArrowMoreBtn() {
    const b = document.getElementById('btn-more');
    if (!b || b.dataset.mmtArrow) return;
    b.dataset.mmtArrow = '1';
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 8.8l6.5 6.4 6.5-6.4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    // 包装 toggleMorePanel:面板开合时同步箭头方向
    if (typeof window.toggleMorePanel === 'function' && !window.toggleMorePanel.__mmtArrow) {
      const orig = window.toggleMorePanel;
      window.toggleMorePanel = function () {
        const r = orig.apply(this, arguments);
        const p = document.getElementById('more-panel');
        b.classList.toggle('open', !!(p && p.classList.contains('open')));
        return r;
      };
      window.toggleMorePanel.__mmtArrow = true;
    }
    const arrowCss = document.createElement('style');
    arrowCss.textContent = `
      #btn-more svg{transition:transform .2s ease;}
      #btn-more.open svg{transform:rotate(180deg);}
      #btn-more{color:#6b7686;}
      /* 聊天头右上按钮:去文字只留图标(图标+文字挤在 25px 高按钮里视觉重叠;播放状态由进度条提示) */
      .chat-tool-btn span{display:none !important;}
      .chat-tool-btn{width:38px;justify-content:center;padding:6px 0;gap:0;}
      /* 截图按钮相机线框化(上游为白色实心剪影) */
      #btn-screenshot svg path{fill:none !important;stroke:currentColor;stroke-width:1.7;stroke-linejoin:round;}
    `;
    document.head.appendChild(arrowCss);
  }

  // ── 我的头像(老师侧):更多页"更换我的头像"入口;设置后老师消息气泡右侧显示头像 ──
  const MYAV_KEY = 'mmt_sensei_avatar_v1';
  const MYAV_LABELS = {
    'zh-CN': { title: '更换我的头像', pick: '选择图片', clear: '清除头像', done: '完成', none: '未设置（老师消息不显示头像）', saved: '我的头像已更新', cleared: '已清除我的头像', fail: '头像保存失败' },
    'zh-TW': { title: '更換我的頭像', pick: '選擇圖片', clear: '清除頭像', done: '完成', none: '未設定（老師訊息不顯示頭像）', saved: '我的頭像已更新', cleared: '已清除我的頭像', fail: '頭像儲存失敗' },
    en: { title: 'Change My Avatar', pick: 'Choose Image', clear: 'Remove Avatar', done: 'Done', none: 'Not set (Sensei messages show no avatar)', saved: 'My avatar updated', cleared: 'My avatar removed', fail: 'Failed to save avatar' },
    ja: { title: '自分のアイコン変更', pick: '画像を選択', clear: 'アイコン削除', done: '完了', none: '未設定（先生のメッセージに表示されません）', saved: 'アイコンを更新しました', cleared: 'アイコンを削除しました', fail: 'アイコンの保存に失敗しました' },
  };
  function isSafeAvatarUrl(u) {
    if (typeof u !== 'string' || !u) return false;
    return /^(?:data:image\/(?:png|jpe?g|gif|webp);base64,[A-Za-z0-9+/=]+|\.\/u\/[A-Za-z0-9._-]+\.(?:png|jpe?g|gif|webp))$/i.test(u.trim());
  }
  function myAvatarLabels() { return MYAV_LABELS[window.__MMT_LOCALE] || MYAV_LABELS['zh-CN']; }
  function myAvatarGet() {
    try {
      const raw = localStorage.getItem(MYAV_KEY) || '';
      return isSafeAvatarUrl(raw) ? raw.trim() : '';
    } catch { return ''; }
  }
  // 头像显隐开关:更多页「显示我的头像」控制(默认显示)
  const MYAV_SHOW_LS = 'mmt_sensei_avatar_show_v1';
  function myAvatarShow() { try { return localStorage.getItem(MYAV_SHOW_LS) !== '0'; } catch { return true; } }
  function setMyAvatarShow(visible) {
    try { localStorage.setItem(MYAV_SHOW_LS, visible ? '1' : '0'); } catch {}
    decorateSenseiAvatars();
  }
  function decorateSenseiAvatars() {
    const av = myAvatarGet();
    const show = myAvatarShow();
    document.querySelectorAll('.msg-box.sensei').forEach((box) => {
      let img = box.querySelector('.mmt-sensei-avatar');
      if (!av || !show) { if (img) img.remove(); return; }
      if (!img) {
        img = document.createElement('img');
        img.className = 'mmt-sensei-avatar';
        img.alt = '';
        box.insertBefore(img, box.firstChild); // row-reverse:首位即视觉最右(气泡外缘)
      }
      if (img.getAttribute('src') !== av) img.src = av;
    });
  }
  function applyMyAvatar(dataUrl) {
    return new Promise((resolve) => {
      if (!dataUrl) { try { localStorage.removeItem(MYAV_KEY); } catch {} resolve(''); return; }
      if (!isSafeAvatarUrl(dataUrl)) { resolve(''); return; }
      // 压缩到 256px 再存,避免 localStorage 膨胀(复用上游 compressImage)
      if (typeof window.compressImage === 'function') {
        window.compressImage(dataUrl, 256, 0.85).then((small) => {
          const safe = isSafeAvatarUrl(small) ? small : (isSafeAvatarUrl(dataUrl) ? dataUrl : '');
          if (safe) { try { localStorage.setItem(MYAV_KEY, safe); } catch {} }
          resolve(safe);
        }).catch(() => { try { localStorage.setItem(MYAV_KEY, dataUrl); } catch {} resolve(dataUrl); });
      } else { try { localStorage.setItem(MYAV_KEY, dataUrl); } catch {} resolve(dataUrl); }
    });
  }
  function openMyAvatarModal() {
    const L = myAvatarLabels();
    const cur = myAvatarGet();
    const ov = document.createElement('div');
    ov.id = 'mmt-myavatar-overlay';
    ov.style.cssText = 'position:fixed;inset:0;background:rgba(43,34,48,.55);z-index:9001;display:flex;align-items:center;justify-content:center;padding:18px;';
    ov.innerHTML = `
      <div style="background:#fff;border-radius:16px;width:100%;max-width:360px;overflow:hidden;box-shadow:0 18px 50px rgba(40,20,30,.3);">
        <div class="mmt-myav-title" style="padding:12px 16px;background:#e56d84;color:#fff;font-weight:600;font-size:15px;"></div>
        <div style="padding:18px 16px;display:flex;flex-direction:column;align-items:center;gap:12px;">
          <img class="mmt-myav-preview" alt="" style="width:72px;height:72px;border-radius:16px;object-fit:cover;background:#f4f6f9;">
          <div class="mmt-myav-none" style="font-size:12px;color:#8a7a83;"></div>
          <div style="display:flex;gap:10px;width:100%;">
            <button type="button" class="mmt-myav-pick" style="flex:1;padding:9px 0;border-radius:10px;border:1px solid #f0c9d4;background:#fdf0f3;color:#e56d84;font-weight:600;font-size:13px;cursor:pointer;"></button>
            <button type="button" class="mmt-myav-clear" style="flex:1;padding:9px 0;border-radius:10px;border:1px solid #f0c9d4;background:#fff;color:#d9534f;font-size:13px;cursor:pointer;"></button>
          </div>
        </div>
        <div style="padding:10px 16px 14px;"><button type="button" class="mmt-myav-done" style="width:100%;padding:9px 0;border-radius:10px;border:none;background:#e56d84;color:#fff;font-weight:600;font-size:13px;cursor:pointer;"></button></div>
      </div>`;
    ov.querySelector('.mmt-myav-title').textContent = L.title;
    ov.querySelector('.mmt-myav-none').textContent = L.none;
    ov.querySelector('.mmt-myav-pick').textContent = L.pick;
    ov.querySelector('.mmt-myav-clear').textContent = L.clear;
    ov.querySelector('.mmt-myav-done').textContent = L.done;
    const pv = ov.querySelector('.mmt-myav-preview');
    const noneEl = ov.querySelector('.mmt-myav-none');
    const clearEl = ov.querySelector('.mmt-myav-clear');
    if (cur) {
      pv.src = cur;
      pv.style.display = '';
      noneEl.style.display = 'none';
      clearEl.style.display = '';
    } else {
      pv.style.display = 'none';
      noneEl.style.display = '';
      clearEl.style.display = 'none';
    }
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.querySelector('.mmt-myav-done').onclick = close;
    ov.addEventListener('click', (e) => { if (e.target === ov) close(); });
    ov.querySelector('.mmt-myav-pick').onclick = () => {
      const fi = document.createElement('input');
      fi.type = 'file';
      fi.accept = 'image/*';
      fi.style.display = 'none';
      document.body.appendChild(fi);
      fi.onchange = () => {
        const file = fi.files && fi.files[0];
        fi.remove();
        if (!file || !file.type.startsWith('image/')) return;
        const reader = new FileReader();
        reader.onload = async () => {
          const small = await applyMyAvatar(String(reader.result));
          if (!small) { toast(L.fail, false); return; }
          pv.src = small; pv.style.display = '';
          noneEl.style.display = 'none';
          clearEl.style.display = '';
          decorateSenseiAvatars();
          toast(L.saved, true);
        };
        reader.readAsDataURL(file);
      };
      fi.click();
    };
    ov.querySelector('.mmt-myav-clear').onclick = async () => {
      await applyMyAvatar('');
      pv.removeAttribute('src');
      pv.style.display = 'none';
      noneEl.style.display = '';
      clearEl.style.display = 'none';
      decorateSenseiAvatars();
      toast(L.cleared, true);
    };
  }
  // 老师消息头像渲染:优先监听 #chat-content，任何 .msg-box.sensei 出现都补头像
  let myavScheduled = false;
  const myavObs = new MutationObserver(() => {
    if (myavScheduled) return;
    myavScheduled = true;
    requestAnimationFrame(() => { myavScheduled = false; try { decorateSenseiAvatars(); } catch {} });
  });
  myavObs.observe(document.getElementById('chat-content') || document.body, { childList: true, subtree: true });
  const myavCss = document.createElement('style');
  myavCss.textContent = `
    .mmt-sensei-avatar{width:40px;height:40px;border-radius:50%;object-fit:cover;flex:none;align-self:flex-end;background:#dfe7ef;border:1px solid rgba(0,0,0,.04);}
  `;
  document.head.appendChild(myavCss);

  // ── 赞助弹窗:按开发者分组文件夹(forjiang / 星野白夜)，各含微信支付 / 支付宝收款码 ──
  const DONATE_LABELS = {
    'zh-CN': { title: '赞助开发者', wechat: '微信支付', alipay: '支付宝', sub: '微信 / 支付宝', done: '完成', tip: '点击上方文件夹展开收款码 · 感谢支持' },
    'zh-TW': { title: '贊助開發者', wechat: '微信支付', alipay: '支付寶', sub: '微信 / 支付寶', done: '完成', tip: '點擊上方資料夾展開收款碼 · 感謝支持' },
    en: { title: 'Sponsor the Developers', wechat: 'WeChat Pay', alipay: 'Alipay', sub: 'WeChat / Alipay', done: 'Done', tip: 'Tap a folder above to view QR codes · Thanks for your support' },
    ja: { title: '開発者を支援', wechat: 'WeChat Pay', alipay: 'Alipay', sub: 'WeChat / Alipay', done: '完了', tip: '上のフォルダをタップしてQRコードを表示 · ご支援ありがとうございます' },
  };
  const DONATE_FOLDERS = [
    {
      id: 'forjiang',
      label: 'forjiang',
      wechat: './resources/donate-wechat.png',
      alipay: './resources/donate-alipay.png',
    },
    {
      id: 'shiroya',
      label: '星野白夜',
      wechat: './__fj/shiroya-donate-wechat.png',
      alipay: './__fj/shiroya-donate-alipay.jpg',
    },
  ];
  function showDonateModal() {
    const L = DONATE_LABELS[window.__MMT_LOCALE] || DONATE_LABELS['zh-CN'];
    let ov = document.getElementById('mmt-donate-overlay');
    if (ov) { ov.style.display = 'flex'; return ov; }
    ov = document.createElement('div');
    ov.id = 'mmt-donate-overlay';
    ov.style.cssText = 'position:fixed;inset:0;background:rgba(43,34,48,.55);z-index:9001;display:flex;align-items:center;justify-content:center;padding:18px;';
    ov.innerHTML = `
      <div style="background:#fff;border-radius:16px;width:100%;max-width:420px;max-height:86vh;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 18px 50px rgba(40,20,30,.3);">
        <div style="flex:none;padding:12px 16px;background:#e56d84;color:#fff;font-weight:600;font-size:15px;display:flex;align-items:center;justify-content:space-between;">
          <span>${L.title}</span>
          <button type="button" class="mmt-donate-close" style="border:none;background:rgba(255,255,255,.25);color:#fff;width:26px;height:26px;border-radius:8px;cursor:pointer;font-size:13px;">✕</button>
        </div>
        <div class="mmt-donate-list" style="flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:14px 16px;display:flex;flex-direction:column;gap:12px;">
          ${DONATE_FOLDERS.map((f) => `
            <div class="mmt-donate-folder" data-folder="${f.id}">
              <button type="button" class="mmt-donate-folder-btn" aria-expanded="false">
                <span class="mmt-donate-folder-ico"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z"/></svg></span>
                <span class="mmt-donate-folder-name">${f.label}</span>
                <span class="mmt-donate-folder-sub">${L.sub}</span>
                <span class="mmt-donate-folder-arrow">›</span>
              </button>
              <div class="mmt-donate-folder-body" style="display:none;">
                <div class="mmt-donate-qr-card">
                  <div style="font-size:13px;font-weight:700;color:#1aad19;margin-bottom:8px;">${L.wechat}</div>
                  <img src="${f.wechat}" alt="${f.label} ${L.wechat}">
                </div>
                <div class="mmt-donate-qr-card">
                  <div style="font-size:13px;font-weight:700;color:#1677ff;margin-bottom:8px;">${L.alipay}</div>
                  <img src="${f.alipay}" alt="${f.label} ${L.alipay}">
                </div>
              </div>
            </div>
          `).join('')}
          <div style="flex:none;text-align:center;font-size:11.5px;color:#8a7a83;padding-top:2px;">${L.tip}</div>
        </div>
        <div style="flex:none;padding:10px 16px 14px;border-top:1px solid #f0e3e8;">
          <button type="button" class="mmt-donate-done" style="width:100%;padding:9px 0;border-radius:10px;border:none;background:#e56d84;color:#fff;font-weight:600;font-size:13px;cursor:pointer;">${L.done}</button>
        </div>
      </div>`;
    document.body.appendChild(ov);
    const listEl = ov.querySelector('.mmt-donate-list');
    const folders = [...ov.querySelectorAll('.mmt-donate-folder')];
    const setOpen = (targetFolder, open) => {
      targetFolder.classList.toggle('open', open);
      const btn = targetFolder.querySelector('.mmt-donate-folder-btn');
      const body = targetFolder.querySelector('.mmt-donate-folder-body');
      if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (body) body.style.display = open ? 'flex' : 'none';
    };
    folders.forEach((folder) => {
      const btn = folder.querySelector('.mmt-donate-folder-btn');
      if (!btn) return;
      btn.onclick = () => {
        const nextOpen = !folder.classList.contains('open');
        folders.forEach((other) => {
          if (other !== folder) setOpen(other, false);
        });
        setOpen(folder, nextOpen);
        if (nextOpen && listEl) listEl.scrollTop = 0;
      };
    });
    ov.querySelector('.mmt-donate-close').onclick = () => { ov.style.display = 'none'; };
    ov.querySelector('.mmt-donate-done').onclick = () => { ov.style.display = 'none'; };
    ov.addEventListener('click', (e) => { if (e.target === ov) ov.style.display = 'none'; });
    return ov;
  }

  // ── Demo 模式(开关):上游网页版编辑体验——手动扮演师生双方 + 回复框/旁白/播放 ──
  // 切换全程静默(不跳页面、不弹选择器):后台加示例学生与种子对话,只切徽章显隐
  // 示例学生未花:开启时若无则添加;关闭时保留学生与聊天(避免误删用户在体验中写的内容)
  const DEMO_LS = 'mmt_demo_mode_v1';
  const DEMO_STUDENT_CN = '圣园未花';
  const DEMO_LABELS = {
    'zh-CN': {
      seed1: '未花，今天也超级可爱呢。',
      seed2: '诶嘿嘿☆ 那是当然的！不愧是未花大人！',
      replyTitle: '回复',
      replyOpts: ['周末一起去逛街吧。', '下次再说吧。'],
      seed3: '锵锵～☆ 已经决定和老师逛街了！输入框直接打字，或点上方「播放」看动画哦～',
      onToast: 'Demo 模式已开启（无 AI，可手动扮演师生双方，支持回复框/旁白/播放）',
      offToast: '已退出 Demo 模式（示例学生与聊天记录已保留，可长按联系人删除）',
      errToast: 'Demo 模式切换失败: ',
    },
    'zh-TW': {
      seed1: '未花，今天也超級可愛呢。',
      seed2: '欸嘿嘿☆ 那是當然的！不愧是未花大人！',
      replyTitle: '回覆',
      replyOpts: ['週末一起去逛街吧。', '下次再說吧。'],
      seed3: '鏘鏘～☆ 已經決定和老師逛街了！輸入框直接打字，或點上方「播放」看動畫哦～',
      onToast: 'Demo 模式已開啟（無 AI，可手動扮演師生雙方，支援回覆框/旁白/播放）',
      offToast: '已退出 Demo 模式（範例學生與聊天紀錄已保留，可長按聯絡人刪除）',
      errToast: 'Demo 模式切換失敗: ',
    },
    en: {
      seed1: 'Mika, you look super cute today too.',
      seed2: 'Ehehe☆ Of course! That’s Lady Mika for you!',
      replyTitle: 'Reply',
      replyOpts: ['Let’s go shopping together this weekend.', 'Maybe next time.'],
      seed3: 'Ta-da~☆ Shopping date with Sensei confirmed! Type below or tap Play at the top for playback!',
      onToast: 'Demo Mode enabled (no AI — roleplay both Sensei & Student manually)',
      offToast: 'Exited Demo Mode (sample student and chat history kept)',
      errToast: 'Failed to toggle Demo Mode: ',
    },
    ja: {
      seed1: 'ミカ、今日もすごく可愛いね。',
      seed2: 'えへへ☆ 当然だよ！さすがミカ様って感じ！',
      replyTitle: '返信',
      replyOpts: ['今度の週末、一緒に買い物に行こう。', 'また今度にしよう。'],
      seed3: 'じゃじゃーん～☆ 先生とのお出かけ決定！入力欄から送信したり、上の再生ボタンで再生できるよ～',
      onToast: 'Demo モードを有効にしました（AI なし・先生と生徒を手動で演じられます）',
      offToast: 'Demo モードを終了しました（サンプル生徒と履歴は保持されます）',
      errToast: 'Demo モード切替に失敗しました: ',
    },
  };
  function demoStudentId() {
    try {
      return Object.keys(libraryById).find((id) => {
        const s = libraryById[id] || {};
        if (s.skinName) return false;
        const cnFull = (((s.familyName && s.familyName.cn) || '') + ((s.givenName && s.givenName.cn) || '')).replace(/\s+/g, '');
        if (cnFull === DEMO_STUDENT_CN) return true;
        const dn = String(s.displayName || '').replace(/\s+/g, '');
        return dn === DEMO_STUDENT_CN || dn === '聖園彌香' || dn === '聖園未花' || dn === 'MisonoMika' || dn === '聖園ミカ';
      }) || null;
    } catch { return null; }
  }
  function setDemoMode(on) {
    const DL = DEMO_LABELS[window.__MMT_LOCALE] || DEMO_LABELS['zh-CN'];
    try {
      if (on) {
        if (window.mmtAi) { window.mmtAi._demoAiPrev = window.mmtAi.settings.enabled; window.mmtAi.settings.enabled = false; }
        if (window.mmtVoice) { window.mmtVoice._demoAutoPrev = window.mmtVoice.settings.auto; window.mmtVoice.settings.auto = false; }
        // 后台添加示例学生(不打开选择器、不切页面);已有则复用(全语言匹配简体名)
        const sid = demoStudentId();
        if (!sid) throw new Error('demo student not in library');
        let entry = myStudents.find((s) => Number(s.studentId) === Number(sid));
        if (!entry && typeof addStudentToMyList === 'function') {
          const chatId = addStudentToMyList(Number(sid));
          entry = myStudents.find((s) => String(s.id) === String(chatId));
        }
        if (!entry) throw new Error('demo student add failed');
        const chatId = entry.id;
        if (typeof renderContactList === 'function') renderContactList();
        // 种子对话(含回复框示例):仅在该学生还没有聊天记录时写入
        if (!chats[chatId] || chats[chatId].length === 0) {
          const uid = (p) => p + '_' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
          const t0 = Date.now();
          const mkItem = (o) => Object.assign({ id: uid('i') }, o);
          const mkBox = (role, items, dt) => ({ id: uid('b'), role, time: t0 + dt, items });
          chats[chatId] = [
            mkBox('sensei', [mkItem({ type: 'text', text: DL.seed1 })], 0),
            mkBox('student', [mkItem({ type: 'text', text: DL.seed2 })], 800),
            mkBox('sensei', [mkItem({ type: 'reply', title: DL.replyTitle, options: DL.replyOpts.slice() })], 1600),
            mkBox('student', [mkItem({ type: 'text', text: DL.seed3 })], 2400),
          ];
          saveChats();
        }
        // 当前若恰好开着该学生的聊天,刷新渲染;否则不动当前页面
        const st = window.__mmtChatState && window.__mmtChatState();
        if (st && String(st.id) === String(chatId) && typeof renderChat === 'function') renderChat();
        // 显示身份切换徽章(Demo 模式核心:手动扮演双方)
        const rs = document.getElementById('role-switch');
        if (rs) rs.style.removeProperty('display');
        toast(DL.onToast, true);
      } else {
        if (window.mmtAi) window.mmtAi.settings.enabled = window.mmtAi._demoAiPrev !== undefined ? window.mmtAi._demoAiPrev : true;
        if (window.mmtVoice) window.mmtVoice.settings.auto = window.mmtVoice._demoAutoPrev !== undefined ? window.mmtVoice._demoAutoPrev : false;
        const rs = document.getElementById('role-switch');
        if (rs) rs.style.setProperty('display', 'none');
        toast(DL.offToast, true);
      }
      try { localStorage.setItem(DEMO_LS, on ? '1' : '0'); } catch {}
    } catch (e) {
      toast(DL.errToast + String(e && e.message || e).slice(0, 60), false);
      try { localStorage.setItem(DEMO_LS, '0'); } catch {}
    }
  }
  window.mmtFeatures = { showDeployGuide: () => showDeployGuide(), setDemoMode: (on) => setDemoMode(on), demoStudentId: () => demoStudentId(), changeMyAvatar: () => openMyAvatarModal(), setMyAvatarShow: (v) => setMyAvatarShow(v), myAvatarShow: () => myAvatarShow(), showDonateModal: () => showDonateModal(), isDemoOn: () => { try { return localStorage.getItem(DEMO_LS) === '1'; } catch { return false; } } };

  // 启动时:Demo 模式若处于开启状态(上次会话),恢复身份徽章显示;并追加瓷贴
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootstrap);
  else bootstrap();
  function bootstrap() {
    try {
      if ((localStorage.getItem(DEMO_LS) === '1')) {
        const rs = document.getElementById('role-switch');
        if (rs) rs.style.removeProperty('display');
      }
    } catch {}
    const tick = () => {
      const tiles = document.getElementById('more-tiles');
      buildArrowMoreBtn();
      if (tiles) { buildFeatureTiles(); return true; }
      return false;
    };
    if (tick()) return;
    let tries = 0;
    const timer = setInterval(() => {
      if (tick() || ++tries > 40) clearInterval(timer);
    }, 500);
  }
})();
