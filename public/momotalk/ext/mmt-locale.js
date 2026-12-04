/*!
 * ForJiang · MomoTalk 桌面版
 * 注入补丁：四语词典、T() 接管、页面状态桥、ForJiang 品牌接管
 *
 * Author: ForJiang <https://forjiang.github.io>
 * Copyright (c) 2026 ForJiang. Released under the GPL-3.0-or-later.
 */

// MomoTalk 多语言补丁 —— 由服务器注入到 <head>，在页面脚本之前定义语言，
// DOMContentLoaded 后接管 window.T 并重跑 fillStaticTexts()，原网页文件不做任何修改。
(() => {
  const LOCALES = {
    'zh-CN': { studentsTitle: '语音设置', studentsPlaceholder: '语音设置' },
    'zh-TW': {
      imageLoadFail: '圖片載入失敗', imgErrorTitle: '圖片載入失敗', imgErrorRes: '錯誤資源：',
      imgErrorReasons: '可能的原因：伺服器檔案不存在、路徑設定錯誤、跨域限制或圖片損壞。',
      imgErrorOk: '知道了', docTitleSuffix: '自訂聊天', importBtn: '匯入', exportBtn: '匯出',
      navMessages: '訊息', navMore: '更多', moreTitle: '更多', loadingLibrary: '正在讀取學生資料…',
      developerTag: '開發者', donateEntry: '贊助 · Buy me a coffee', aboutTitle: '關於',
      generalTitle: '一般設定', studentsTitle: '語音設置', appInfoTitle: '應用資訊', versionLabel: '版本',
      contactTitle: '聯絡我們', qqLabel: 'QQ 交流群', wechatLabel: '企業微信', emailLabel: '信箱',
      wechatTap: '點擊訪問 ›', studentsPlaceholder: '語音設置', tutorialEntry: '教學',
      tutorialSubtitle: '點擊文字介紹跳轉影片', generalVideoTitle: '影片設定',
      generalDefaultSiteLabel: '預設跳轉影片網站',
      generalDefaultSiteHint: '點擊教學裡的文字介紹時優先開啟該網站；若該影片沒有這個網站的連結，會自動改用另一個。',
      searchPlaceholder: '搜尋已新增的學生或形態...', chatPlaceholder: '輸入訊息或圖片連結...',
      sendBtn: '傳送', developerLink: '開發者主頁', creditsTitle: '銘謝 & 開發團隊',
      privacyNote: '本站所有資料不收集、不上傳，儲存在本地，請做好備份或開啟自動備份，避免遺失',
      closeBtn: '關閉', donateNoImage: '未設定贊助圖片', siteXiaohongshu: '小紅書', siteChannels: '影片號',
      tutorialLoading: '正在讀取教學…', tutorialErrorTitle: '無法讀取教學內容',
      tutorialErrorHint: '請確認 resources/video.json 存在且可存取。', tutorialReload: '重新讀取',
      tutorialEmpty: '暫無教學內容', tutorialEmptyHint: '在 resources/video.json 中填入影片後重新整理即可顯示',
      tutorialLinkMissing: '暫無連結', tutorialTitle: '教學', loadErrorTitle: '無法讀取學生資料',
      loadErrorHint: '請確認 resources/students.json 與 HTML 位於同一目錄，並透過 http(s) 服務存取。', reloadBtn: '重新讀取',
      emptySearch: '沒有找到符合的學生形態', emptyMyStudents: '還沒有新增學生',
      emptyHint: '點擊下方 + 從學生庫中選擇', imagePlaceholder: '[圖片]', mePrefix: '[我]',
      skinPreview: '暫無訊息', startChat: '開始與 {name} 聊天吧',
      manageSubtitle: '{name} · 共 {count} 個對話框', unreadPlaceholder: '未讀數量（僅列表顯示）',
      manageTitle: '管理會話', manageCancel: '取消', manageClear: '清空紀錄', manageRemove: '移出列表',
      manageSave: '儲存', notReadyTitle: '提示', notReadyBody: '學生資料尚未載入完成，請稍候或檢查 resources/students.json。', notReadyOk: '知道了',
      pickerPlaceholder: '搜尋學生姓名或形態…', pickerTitle: '選擇學生形態', pickerDone: '完成',
      pickerEmpty: '沒有符合的學生形態', pickerAdded: '已新增', pickerAdd: '＋ 新增',
      pickerMore: '還有 {n} 個形態未顯示，請輸入關鍵字搜尋', chatEmpty: '與 {name} 的聊天從這裡開始',
      senseiName: 'Sensei', roleSensei: '老師', roleStudent: '學生', editRoleLine: '身份：{role}',
      editTitle: '編輯訊息', editCancel: '取消', editDelete: '刪除', editSave: '儲存',
      storageFullTitle: '本地儲存已滿',
      storageFullBody: '瀏覽器本地儲存空間不足，最新訊息可能沒有儲存成功。建議先點右上角「匯出」備份資料，再清理不再需要的會話。',
      importUnknown: '無法識別的檔案格式', importLibNotReady: '學生資料尚未載入完成',
      importDone: '匯入完成：新增 {added} 個學生形態，合併 {merged} 個會話。',
      importDoneTitle: '匯入結果', importSkipped: '已略過 {n} 條重複訊息。',
      importMissing: '有 {n} 個 id 在目前學生庫中不存在，已略過。', importFailTitle: '匯入失敗',
      configFailTitle: '無法讀取設定檔', configFailHint: '請確認 resources/running_datas.json 存在且可存取。',
      appendBtn: '追加', playBtn: '播放', playStopBtn: '停止', playbackStop: '停止',
      playbackProgress: '播放中 {current}/{total}', playEmpty: '還沒有聊天內容可以播放',
      screenshotBtn: '截圖', screenshotTitle: '聊天截圖', screenshotCreating: '正在產生截圖…',
      screenshotSave: '儲存圖片', screenshotFailTitle: '截圖失敗',
      screenshotUnavailable: '截圖模組未載入，請檢查 resources/chat_screenshot.js',
      morePanelTitle: '更多', moreEmoji: '社團表情', moreImage: '本地圖片', moreReply: '回覆框',
      moreStory: '好感故事', moreNarration1: '旁白1', moreNarration2: '旁白2',
      replyTitle: '回覆', replyDefault: '嗯？還好吧……', replyTitleLabel: '標題', replyContentLabel: '內容',
      replySendTitle: '傳送回覆框', replyEditTitle: '編輯回覆框', replyEmpty: '內容不能為空',
      storyTitle: '好感故事', storyBtnLabel: '按鈕文字', storyDefaultBtn: '進入{name}的好感故事',
      storySendTitle: '傳送好感故事框', storyEditTitle: '編輯好感故事框',
      narrationSendTitle1: '傳送旁白1', narrationSendTitle2: '傳送旁白2',
      narrationEditTitle1: '編輯旁白1', narrationEditTitle2: '編輯旁白2',
      narrationContentLabel: '旁白內容', narrationPlaceholder: '輸入旁白內容…',
      narrationHint1: '旁白1：置中淡灰色小字，適合場景或心理描寫。',
      narrationHint2: '旁白2：置中灰底黑字，適合系統提示、時間說明等。', narrationEmpty: '內容不能為空',
      itemTypeText: '文字', itemTypeImage: '圖片', itemTypeEmoji: '表情', itemTypeReply: '回覆',
      itemTypeStory: '好感', itemTypeNarration1: '旁白1', itemTypeNarration2: '旁白2',
      boxEditTitle: '訊息盒子', boxItemCount: '共 {n} 條訊息',
      itemEdit: '編輯', itemEditTitle: '編輯訊息', itemDelete: '刪除', itemDeleteTitle: '刪除訊息',
      itemDeleteConfirm: '確定刪除這條訊息嗎？', boxAppend: '追加訊息', boxAppendConfirm: '追加',
      boxChangeSender: '更換傳送者', boxMoveUp: '上移', boxMoveDown: '下移',
      boxDelete: '刪除訊息盒子', boxDeleteTitle: '刪除訊息盒子', boxDeleteConfirm: '確定刪除這個訊息盒子嗎？',
      boxMergePrev: '與上一個訊息盒子合併', boxMergeFirst: '這是第一個訊息盒子，沒有可合併的上一個',
      boxMergeRole: '上一個訊息盒子傳送者不同，無法合併', boxMerged: '已合併到上一個訊息盒子',
      appendMismatchTitle: '傳送者不一致', appendMismatchBody: '上一個訊息盒子來自 {last}，目前身份是 {cur}。要怎麼做？',
      appendNewBox: '新建盒子', appendConvert: '改身份並追加', confirmDeleteBtn: '刪除',
      imagePreviewTitle: '查看圖片', emojiPlaceholder: '[表情]',
      localImageInvalid: '請選擇圖片檔案', localImageFail: '圖片處理失敗',
      generalBackupTitle: '資料與備份', autoBackupLabel: '自動備份',
      autoBackupHint: '開啟後，每次退出聊天頁面會自動下載聊天內容（JSON）。預設關閉。',
      studentPlayTitle: '播放設定', animTimeLabel: '打字動畫時間',
      animTimeHint: '播放時，學生傳送訊息前會顯示三個點的打字動畫，時長即這裡的動畫時間（700ms~2000ms）。',
      animPreviewTitle: '動畫預覽', animPreviewHint: '預覽：三個點輪流變小。',
      pullRefresh: '下拉重新整理', releaseRefresh: '釋放以重新整理', refreshing: '重新整理中…', refreshDone: '重新整理完成',
      importBoxes: '新增 {n} 個訊息盒子。', moreDiff: '表情差分', diffTitle: '表情差分 · {name}',
      diffUntitled: '立繪差分', noDiff: '該學生暫無表情差分',
      onlyStudentDiff: '「表情差分」只有學生可以傳送', onlySenseiReply: '「回覆框」只有老師可以傳送',
      onlySenseiStory: '「好感故事框」只有老師可以傳送', onlySenseiTip: '只有老師可以傳送',
      replyDefault2: '確實突然有點餓了……', replyOptionsLabel: '回覆選項（可新增多個）',
      replyAddOption: '＋ 新增選項', replyOptionsHint: '播放模式中點擊其中一個選項後，該選項會作為訊息播放；非播放模式下回覆框不可點擊。',
      replyOptionPlaceholder: '輸入一個回覆選項…', replyAtLeastOne: '至少保留一個回覆選項',
      replyMaxOptions: '最多新增 6 個選項', replyPlayOnly: '回覆框只能在播放模式中選擇',
      playSelectReply: '請選擇一個回覆以繼續', animTimeInputLabel: '鍵盤輸入',
      customStudentTitle: '新增自訂學生', customStudentIdLabel: '唯一編號：',
      customStudentAddBtn: '＋ 新增學生', customStudentNamePlaceholder: '學生姓名',
      customStudentNameRequired: '請輸入學生姓名', customStudentAdded: '已新增學生：{name}',
      customStudentSaveFail: '自訂學生儲存失敗，本地儲存空間可能不足',
      customStudentDeleteTitle: '刪除自訂學生',
      customStudentDeleteConfirm: '確定刪除學生「{name}」嗎？該學生的聊天紀錄也會一併刪除。',
      customStudentEmpty: '還沒有自訂學生', contactCreated: '建立', contactModified: '修改',
      pickerReadd: '＋ 再新增一個', boxSplit: '獨立為一個訊息盒子',
      boxSplitSelect: '勾選後可獨立為新的訊息盒子',
      boxSplitHint: '勾選訊息後，可把它們獨立為另一個訊息盒子；未勾選的訊息保留在原盒子',
      boxSplitDone: '已獨立為一個訊息盒子', generalDataTitle: '本地資料',
      clearLocalData: '刪除本地資料', clearLocalDataHint: '刪除後無法恢復，建議先在右上角匯出備份。',
      clearLocalDataTitle: '刪除本地資料',
      clearLocalDataConfirm: '將刪除全部本地資料：聊天紀錄、我的學生、自訂學生與一般設定。刪除後無法恢復，確定繼續嗎？',
    },
    en: {
      imageLoadFail: 'Failed to load image', imgErrorTitle: 'Image failed to load', imgErrorRes: 'Problem resource:',
      imgErrorReasons: 'Possible causes: file missing on the server, wrong path, cross-origin restrictions, or a corrupted image.',
      imgErrorOk: 'OK', docTitleSuffix: 'Custom Chat', importBtn: 'Import', exportBtn: 'Export',
      navMessages: 'Chats', navMore: 'More', moreTitle: 'More', loadingLibrary: 'Loading student data…',
      developerTag: 'Developer', donateEntry: 'Support · Buy me a coffee', aboutTitle: 'About',
      generalTitle: 'General', studentsTitle: 'Voice', appInfoTitle: 'App Info', versionLabel: 'Version',
      contactTitle: 'Contact Us', qqLabel: 'QQ Group', wechatLabel: 'WeChat Work', emailLabel: 'Email',
      wechatTap: 'Open ›', studentsPlaceholder: 'Voice', tutorialEntry: 'Tutorials',
      tutorialSubtitle: 'Tap a title to open the video', generalVideoTitle: 'Video Settings',
      generalDefaultSiteLabel: 'Preferred video site',
      generalDefaultSiteHint: 'Used when tapping a tutorial title; falls back to the other site if the video has no link for it.',
      searchPlaceholder: 'Search added students or forms...', chatPlaceholder: 'Type a message or image URL...',
      sendBtn: 'Send', developerLink: "Developer's page", creditsTitle: 'Credits & Team',
      privacyNote: 'Nothing is collected or uploaded — everything stays on this device. Back up regularly or enable auto-backup so you never lose your chats.',
      closeBtn: 'Close', donateNoImage: 'No donation image configured', siteXiaohongshu: 'Xiaohongshu',
      siteChannels: 'Channels', tutorialLoading: 'Loading tutorials…', tutorialErrorTitle: 'Failed to load tutorials',
      tutorialErrorHint: 'Make sure resources/video.json exists and is reachable.', tutorialReload: 'Retry',
      tutorialEmpty: 'No tutorials yet', tutorialEmptyHint: 'Add videos to resources/video.json and refresh to show them',
      tutorialLinkMissing: 'No link yet', tutorialTitle: 'Tutorials', loadErrorTitle: 'Failed to load student data',
      loadErrorHint: 'Make sure resources/students.json sits next to the HTML and is served over http(s).', reloadBtn: 'Retry',
      emptySearch: 'No matching student forms', emptyMyStudents: 'No students added yet',
      emptyHint: 'Tap + below to pick from the student library', imagePlaceholder: '[Image]', mePrefix: '[Me]',
      skinPreview: 'No messages yet', startChat: 'Start chatting with {name}',
      manageSubtitle: '{name} · {count} boxes', unreadPlaceholder: 'Unread count (list only)',
      manageTitle: 'Manage Chat', manageCancel: 'Cancel', manageClear: 'Clear History', manageRemove: 'Remove',
      manageSave: 'Save', notReadyTitle: 'Notice', notReadyBody: "Student data hasn't finished loading. Please wait or check resources/students.json.",
      notReadyOk: 'OK', pickerPlaceholder: 'Search students or forms…', pickerTitle: 'Pick a Student Form',
      pickerDone: 'Done', pickerEmpty: 'No matching student forms', pickerAdded: 'Added', pickerAdd: '＋ Add',
      pickerMore: '{n} more forms hidden — type a keyword to search',
      chatEmpty: 'This is the beginning of your chat with {name}', senseiName: 'Sensei',
      roleSensei: 'Sensei', roleStudent: 'Student', editRoleLine: 'Role: {role}', editTitle: 'Edit Message',
      editCancel: 'Cancel', editDelete: 'Delete', editSave: 'Save', storageFullTitle: 'Storage Full',
      storageFullBody: 'Local storage is full; the latest messages may not have been saved. Use Export in the top-right corner to back up, then remove old chats.',
      importUnknown: 'Unrecognized file format', importLibNotReady: "Student data hasn't finished loading",
      importDone: 'Import complete: added {added} student forms, merged {merged} chats.',
      importDoneTitle: 'Import Result', importSkipped: 'Skipped {n} duplicate messages.',
      importMissing: '{n} ID(s) not found in the current student library and skipped.',
      importFailTitle: 'Import Failed', configFailTitle: 'Failed to load config',
      configFailHint: 'Make sure resources/running_datas.json exists and is reachable.',
      appendBtn: 'Append', playBtn: 'Play', playStopBtn: 'Stop', playbackStop: 'Stop',
      playbackProgress: 'Playing {current}/{total}', playEmpty: 'No messages to play yet',
      screenshotBtn: 'Shot', screenshotTitle: 'Chat Screenshot', screenshotCreating: 'Generating screenshot…',
      screenshotSave: 'Save Image', screenshotFailTitle: 'Screenshot Failed',
      screenshotUnavailable: 'Screenshot module not loaded — check resources/chat_screenshot.js',
      morePanelTitle: 'More', moreEmoji: 'Stickers', moreImage: 'Image', moreReply: 'Reply Box',
      moreStory: 'Bond Story', moreNarration1: 'Narration 1', moreNarration2: 'Narration 2',
      replyTitle: 'Reply', replyDefault: 'Hmm? Pretty good…', replyTitleLabel: 'Title', replyContentLabel: 'Content',
      replySendTitle: 'Send Reply Box', replyEditTitle: 'Edit Reply Box', replyEmpty: 'Content cannot be empty',
      storyTitle: 'Bond Story', storyBtnLabel: 'Button text', storyDefaultBtn: "Go to {name}'s Relationship Story",
      storySendTitle: 'Send Bond Story', storyEditTitle: 'Edit Bond Story',
      narrationSendTitle1: 'Send Narration 1', narrationSendTitle2: 'Send Narration 2',
      narrationEditTitle1: 'Edit Narration 1', narrationEditTitle2: 'Edit Narration 2',
      narrationContentLabel: 'Narration', narrationPlaceholder: 'Enter narration text…',
      narrationHint1: 'Narration 1: centered light-grey text for scenes or inner thoughts.',
      narrationHint2: 'Narration 2: centered grey pill for system notices or timestamps.',
      narrationEmpty: 'Content cannot be empty',
      itemTypeText: 'Text', itemTypeImage: 'Image', itemTypeEmoji: 'Sticker', itemTypeReply: 'Reply',
      itemTypeStory: 'Story', itemTypeNarration1: 'Narr. 1', itemTypeNarration2: 'Narr. 2',
      boxEditTitle: 'Message Box', boxItemCount: '{n} item(s)',
      itemEdit: 'Edit', itemEditTitle: 'Edit Item', itemDelete: 'Delete', itemDeleteTitle: 'Delete Item',
      itemDeleteConfirm: 'Delete this item?', boxAppend: 'Append Item', boxAppendConfirm: 'Append',
      boxChangeSender: 'Switch Sender', boxMoveUp: 'Move Up', boxMoveDown: 'Move Down',
      boxDelete: 'Delete Box', boxDeleteTitle: 'Delete Box', boxDeleteConfirm: 'Delete this message box?',
      boxMergePrev: 'Merge with Previous Box', boxMergeFirst: 'This is the first box — nothing above it to merge',
      boxMergeRole: 'Previous box has a different sender and cannot be merged', boxMerged: 'Merged into previous box',
      appendMismatchTitle: 'Sender Mismatch', appendMismatchBody: 'Previous box is from {last}, current role is {cur}. What would you like to do?',
      appendNewBox: 'New Box', appendConvert: 'Switch & Append', confirmDeleteBtn: 'Delete',
      imagePreviewTitle: 'View Image', emojiPlaceholder: '[Sticker]',
      localImageInvalid: 'Please select an image file', localImageFail: 'Failed to process image',
      generalBackupTitle: 'Data & Backup', autoBackupLabel: 'Auto-backup',
      autoBackupHint: 'When enabled, downloads chat JSON automatically whenever you leave a chat. Off by default.',
      studentPlayTitle: 'Playback Settings', animTimeLabel: 'Typing animation duration',
      animTimeHint: 'Shows a three-dot typing animation for this duration (700ms–2000ms) before each student message during playback.',
      animPreviewTitle: 'Animation Preview', animPreviewHint: 'Preview: three dots pulsing in sequence.',
      pullRefresh: 'Pull to refresh', releaseRefresh: 'Release to refresh', refreshing: 'Refreshing…', refreshDone: 'Refreshed',
      importBoxes: 'Added {n} message box(es).', moreDiff: 'Expressions', diffTitle: 'Expressions · {name}',
      diffUntitled: 'Portraits', noDiff: 'No portrait expressions for this student',
      onlyStudentDiff: 'Expressions can only be sent by Student', onlySenseiReply: 'Reply Box can only be sent by Sensei',
      onlySenseiStory: 'Bond Story can only be sent by Sensei', onlySenseiTip: 'Sensei only',
      replyDefault2: 'Actually getting a little hungry…', replyOptionsLabel: 'Reply options (multiple allowed)',
      replyAddOption: '＋ Add Option', replyOptionsHint: 'Selecting an option during playback plays it as a message; options are inactive outside playback.',
      replyOptionPlaceholder: 'Enter a reply option…', replyAtLeastOne: 'Keep at least one reply option',
      replyMaxOptions: 'Up to 6 options allowed', replyPlayOnly: 'Reply options can only be chosen during playback',
      playSelectReply: 'Choose a reply to continue', animTimeInputLabel: 'Exact ms',
      customStudentTitle: 'Add Custom Student', customStudentIdLabel: 'Unique ID:',
      customStudentAddBtn: '＋ Add Student', customStudentNamePlaceholder: 'Student name',
      customStudentNameRequired: 'Please enter a student name', customStudentAdded: 'Student added: {name}',
      customStudentSaveFail: 'Failed to save custom student — local storage may be full',
      customStudentDeleteTitle: 'Delete Custom Student',
      customStudentDeleteConfirm: 'Delete "{name}"? All chats with this student will also be removed.',
      customStudentEmpty: 'No custom students yet', contactCreated: 'Created', contactModified: 'Updated',
      pickerReadd: '＋ Add Another', boxSplit: 'Split into New Box',
      boxSplitSelect: 'Select items to split into a new box',
      boxSplitHint: 'Checked items move into a new box; unchecked items stay in the original box',
      boxSplitDone: 'Split into a new message box', generalDataTitle: 'Local Data',
      clearLocalData: 'Delete Local Data', clearLocalDataHint: 'Cannot be undone — back up via Export first.',
      clearLocalDataTitle: 'Delete Local Data',
      clearLocalDataConfirm: 'This deletes all chats, added students, custom students, and general settings permanently. Continue?',
    },
    ja: {
      imageLoadFail: '画像の読み込みに失敗しました', imgErrorTitle: '画像の読み込みに失敗しました',
      imgErrorRes: '問題のリソース:',
      imgErrorReasons: '考えられる原因：サーバーにファイルが存在しない、パスの設定ミス、クロスオリジン制限、画像の破損など。',
      imgErrorOk: 'OK', docTitleSuffix: 'カスタムチャット', importBtn: 'インポート', exportBtn: 'エクスポート',
      navMessages: 'チャット', navMore: 'その他', moreTitle: 'その他', loadingLibrary: '生徒データを読み込み中…',
      developerTag: '開発者', donateEntry: '支援 · Buy me a coffee', aboutTitle: 'このアプリについて',
      generalTitle: '一般設定', studentsTitle: '音声設定', appInfoTitle: 'アプリ情報', versionLabel: 'バージョン',
      contactTitle: 'お問い合わせ', qqLabel: 'QQグループ', wechatLabel: 'WeChat Work', emailLabel: 'メール',
      wechatTap: '開く ›', studentsPlaceholder: '音声設定', tutorialEntry: 'チュートリアル',
      tutorialSubtitle: 'タイトルをタップして動画へ', generalVideoTitle: '動画設定',
      generalDefaultSiteLabel: '優先動画サイト',
      generalDefaultSiteHint: 'チュートリアルのタイトルをタップしたときに優先的に開くサイトです。その動画にこのサイトのリンクがない場合は、自動的にもう一方を使います。',
      searchPlaceholder: '追加した生徒や形態を検索...', chatPlaceholder: 'メッセージまたは画像URLを入力...',
      sendBtn: '送信', developerLink: '開発者ページ', creditsTitle: 'クレジット & 開発チーム',
      privacyNote: '当サイトはデータを収集・アップロードしません。すべて端末内に保存されます。自動バックアップや定期的な保存をおすすめします。',
      closeBtn: '閉じる', donateNoImage: '支援画像が未設定です', siteXiaohongshu: '小紅書（RED）',
      siteChannels: 'チャンネル', tutorialLoading: 'チュートリアルを読み込み中…',
      tutorialErrorTitle: 'チュートリアルを読み込めませんでした',
      tutorialErrorHint: 'resources/video.json が存在しアクセス可能か確認してください。', tutorialReload: '再読み込み',
      tutorialEmpty: 'チュートリアルはまだありません',
      tutorialEmptyHint: 'resources/video.json に動画を追加して更新すると表示されます', tutorialLinkMissing: 'リンクなし',
      tutorialTitle: 'チュートリアル', loadErrorTitle: '生徒データを読み込めませんでした',
      loadErrorHint: 'resources/students.json が HTML と同じ場所にあり http(s) 経由で読み込めるか確認してください。', reloadBtn: '再読み込み',
      emptySearch: '該当する生徒形態が見つかりません', emptyMyStudents: 'まだ生徒が追加されていません',
      emptyHint: '下の + をタップして生徒ライブラリから選択', imagePlaceholder: '[画像]', mePrefix: '[自分]',
      skinPreview: 'メッセージはまだありません', startChat: '{name} とのチャットを始めましょう',
      manageSubtitle: '{name} · 全 {count} 件', unreadPlaceholder: '未読数（リスト表示のみ）',
      manageTitle: 'チャットを管理', manageCancel: 'キャンセル', manageClear: '履歴を消去',
      manageRemove: 'リストから削除', manageSave: '保存', notReadyTitle: 'お知らせ',
      notReadyBody: '生徒データの読み込みが完了していません。resources/students.json を確認してください。', notReadyOk: 'OK',
      pickerPlaceholder: '生徒名や形態を検索…', pickerTitle: '生徒形態を選択', pickerDone: '完了',
      pickerEmpty: '該当する生徒形態がありません', pickerAdded: '追加済み', pickerAdd: '＋ 追加',
      pickerMore: '残り {n} 件の形態があります。キーワードで検索してください',
      chatEmpty: '{name} とのチャットはここから始まります', senseiName: 'Sensei',
      roleSensei: '先生', roleStudent: '生徒', editRoleLine: '身分：{role}', editTitle: 'メッセージを編集',
      editCancel: 'キャンセル', editDelete: '削除', editSave: '保存', storageFullTitle: 'ローカル保存領域がいっぱいです',
      storageFullBody: 'ブラウザのローカル保存領域が不足しています。最新のメッセージが保存されていない可能性があります。右上の「エクスポート」でバックアップしてから、不要なチャットを整理してください。',
      importUnknown: '認識できないファイル形式です', importLibNotReady: '生徒データの読み込みが完了していません',
      importDone: 'インポート完了：生徒形態 {added} 件を追加、チャット {merged} 件を統合しました。',
      importDoneTitle: 'インポート結果', importSkipped: '重複メッセージ {n} 件をスキップしました。',
      importMissing: '現在の生徒ライブラリに存在しない {n} 件の ID をスキップしました。',
      importFailTitle: 'インポートに失敗しました',
      configFailTitle: '設定ファイルを読み込めませんでした',
      configFailHint: 'resources/running_datas.json が存在しアクセス可能か確認してください。',
      appendBtn: '追加', playBtn: '再生', playStopBtn: '停止', playbackStop: '停止',
      playbackProgress: '再生中 {current}/{total}', playEmpty: '再生できるチャット履歴がありません',
      screenshotBtn: 'スクショ', screenshotTitle: 'チャット画像', screenshotCreating: '画像を生成中…',
      screenshotSave: '画像を保存', screenshotFailTitle: '画像生成失敗',
      screenshotUnavailable: 'スクリーンショットモジュール未読込（resources/chat_screenshot.js）',
      morePanelTitle: 'その他', moreEmoji: 'スタンプ', moreImage: 'ローカル画像', moreReply: '返信枠',
      moreStory: '絆ストーリー', moreNarration1: 'ナレーション1', moreNarration2: 'ナレーション2',
      replyTitle: '返信', replyDefault: 'うーん？まあまあかな……', replyTitleLabel: 'タイトル', replyContentLabel: '内容',
      replySendTitle: '返信枠を送信', replyEditTitle: '返信枠を編集', replyEmpty: '内容を入力してください',
      storyTitle: '絆ストーリー', storyBtnLabel: 'ボタン文字', storyDefaultBtn: '{name}の絆ストーリーへ',
      storySendTitle: '絆ストーリーを送信', storyEditTitle: '絆ストーリーを編集',
      narrationSendTitle1: 'ナレーション1を送信', narrationSendTitle2: 'ナレーション2を送信',
      narrationEditTitle1: 'ナレーション1を編集', narrationEditTitle2: 'ナレーション2を編集',
      narrationContentLabel: '内容', narrationPlaceholder: 'ナレーションを入力…',
      narrationHint1: 'ナレーション1：中央の薄いグレー文字（情景や心理描写向け）。',
      narrationHint2: 'ナレーション2：中央のグレー枠黒文字（システム通知や時刻表示向け）。',
      narrationEmpty: '内容を入力してください',
      itemTypeText: 'テキスト', itemTypeImage: '画像', itemTypeEmoji: 'スタンプ', itemTypeReply: '返信',
      itemTypeStory: '絆', itemTypeNarration1: 'ナレ1', itemTypeNarration2: 'ナレ2',
      boxEditTitle: 'メッセージ枠', boxItemCount: '全 {n} 件',
      itemEdit: '編集', itemEditTitle: '項目を編集', itemDelete: '削除', itemDeleteTitle: '項目を削除',
      itemDeleteConfirm: 'この項目を削除しますか？', boxAppend: '項目を追加', boxAppendConfirm: '追加',
      boxChangeSender: '送信者を切替', boxMoveUp: '上へ', boxMoveDown: '下へ',
      boxDelete: '枠を削除', boxDeleteTitle: 'メッセージ枠を削除', boxDeleteConfirm: 'このメッセージ枠を削除しますか？',
      boxMergePrev: '前の枠と統合', boxMergeFirst: '最初の枠のため統合対象がありません',
      boxMergeRole: '前の枠と送信者が異なるため統合できません', boxMerged: '前のメッセージ枠と統合しました',
      appendMismatchTitle: '送信者が一致しません', appendMismatchBody: '前の枠は {last}、現在は {cur} です。どうしますか？',
      appendNewBox: '新規枠を作成', appendConvert: '身分を変更して追加', confirmDeleteBtn: '削除',
      imagePreviewTitle: '画像プレビュー', emojiPlaceholder: '[スタンプ]',
      localImageInvalid: '画像ファイルを選択してください', localImageFail: '画像の処理に失敗しました',
      generalBackupTitle: 'データとバックアップ', autoBackupLabel: '自動バックアップ',
      autoBackupHint: '有効にすると、チャット画面を閉じるたびに JSON を自動ダウンロードします（既定オフ）。',
      studentPlayTitle: '再生設定', animTimeLabel: '入力アニメーション時間',
      animTimeHint: '再生時、生徒の送信前に 3 点アニメーションを指定時間（700ms〜2000ms）表示します。',
      animPreviewTitle: 'プレビュー', animPreviewHint: 'プレビュー：3 つの点が順番に縮小します。',
      pullRefresh: '引き下げて更新', releaseRefresh: '離して更新', refreshing: '更新中…', refreshDone: '更新完了',
      importBoxes: 'メッセージ枠 {n} 件を追加しました。', moreDiff: '表情差分', diffTitle: '表情差分 · {name}',
      diffUntitled: '立ち絵差分', noDiff: 'この生徒の表情差分はありません',
      onlyStudentDiff: '「表情差分」は生徒のみ送信できます', onlySenseiReply: '「返信枠」は先生のみ送信できます',
      onlySenseiStory: '「絆ストーリー」は先生のみ送信できます', onlySenseiTip: '先生のみ送信可能',
      replyDefault2: '確かにお腹が空いてきたかも……', replyOptionsLabel: '返信選択肢（複数追加可）',
      replyAddOption: '＋ 選択肢を追加', replyOptionsHint: '再生モードで選択した項目が送信されます。通常時はクリックできません。',
      replyOptionPlaceholder: '選択肢を入力…', replyAtLeastOne: '少なくとも 1 つの選択肢が必要です',
      replyMaxOptions: '最大 6 個まで追加できます', replyPlayOnly: '返信枠は再生モード中のみ選択できます',
      playSelectReply: '続けるには返信を選択してください', animTimeInputLabel: '数値入力',
      customStudentTitle: 'カスタム生徒を追加', customStudentIdLabel: '固有ID：',
      customStudentAddBtn: '＋ 生徒を追加', customStudentNamePlaceholder: '生徒名',
      customStudentNameRequired: '生徒名を入力してください', customStudentAdded: '生徒を追加しました：{name}',
      customStudentSaveFail: 'カスタム生徒の保存に失敗しました（保存容量不足の可能性）',
      customStudentDeleteTitle: 'カスタム生徒を削除',
      customStudentDeleteConfirm: '生徒「{name}」を削除しますか？チャット履歴も同時に削除されます。',
      customStudentEmpty: 'カスタム生徒はまだいません', contactCreated: '作成', contactModified: '更新',
      pickerReadd: '＋ もう 1 件追加', boxSplit: '新しい枠として分離',
      boxSplitSelect: '分離する項目にチェック',
      boxSplitHint: 'チェックした項目を新しい枠に分離し、残りは元の枠に保持します',
      boxSplitDone: '新しいメッセージ枠として分離しました', generalDataTitle: 'ローカルデータ',
      clearLocalData: 'ローカルデータを消去', clearLocalDataHint: '復元できません。事前にエクスポートでバックアップしてください。',
      clearLocalDataTitle: 'ローカルデータを消去',
      clearLocalDataConfirm: 'チャット履歴・追加した生徒・カスタム生徒・一般設定をすべて削除します。よろしいですか？',
    },
  };

  // ── 布局调整：添加学生入口从底部导航移入「更多」页顶部 ──
  const ADD_LABELS = {
    'zh-CN': { add: '添加学生', imp: '导入学生数据', exp: '导出学生数据' },
    'zh-TW': { add: '新增學生', imp: '匯入學生資料', exp: '匯出學生資料' },
    en: { add: 'Add Student', imp: 'Import Student Data', exp: 'Export Student Data' },
    ja: { add: '生徒を追加', imp: '生徒データをインポート', exp: '生徒データをエクスポート' },
  };
  const addLabel = (ADD_LABELS[window.__MMT_LOCALE] || ADD_LABELS['zh-CN']).add;
  const impLabel = (ADD_LABELS[window.__MMT_LOCALE] || ADD_LABELS['zh-CN']).imp;
  const expLabel = (ADD_LABELS[window.__MMT_LOCALE] || ADD_LABELS['zh-CN']).exp;

  function escHtml(s) {
    if (typeof escapeHtml === 'function') return escapeHtml(s);
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function resolveEntryAndStudent(chatId) {
    try {
      const entry = (typeof myStudents !== 'undefined' && Array.isArray(myStudents))
        ? myStudents.find((s) => String(s.id) === String(chatId))
        : null;
      const stuId = entry && entry.studentId != null ? Number(entry.studentId) : Number(chatId);
      const stu = (typeof libraryById !== 'undefined' && libraryById && Number.isFinite(stuId))
        ? (libraryById[stuId] || null)
        : null;
      return { entry, stuId, stu };
    } catch {
      return { entry: null, stuId: NaN, stu: null };
    }
  }

  function baseCnNameOf(stu) {
    try {
      if (!stu) return '';
      if (stu.custom) return String(stu.displayName || '').trim();
      const f = (stu.familyName && (stu.familyName.cn || stu.familyName.nm)) || '';
      const g = (stu.givenName && (stu.givenName.cn || stu.givenName.nm)) || '';
      const base = (f + g).trim();
      return base || String(stu.displayName || '').trim();
    } catch { return ''; }
  }

  function cnNameOf(stu) {
    const base = baseCnNameOf(stu);
    if (!base) return '';
    return stu && stu.skinName ? (base + '（' + stu.skinName + '）') : base;
  }

  function moveAddEntry() {
    const navAdd = document.querySelector('.nav-add');
    if (navAdd) navAdd.style.setProperty('display', 'none');
    const main = document.getElementById('more-main');
    if (main && !document.getElementById('more-add-entry')) {
      const list = document.createElement('div');
      list.className = 'more-list';
      list.innerHTML = `
        <div class="more-list-item" id="more-add-entry" onclick="openStudentPicker()">
          <span class="mmt-ico mmt-ico-box" style="color:#e56d84;background:#e56d84;"><svg viewBox="0 0 24 24" style="fill:#fff;"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg></span>
          <span style="color:#e56d84;font-weight:600;">${addLabel}</span>
          <span class="more-arrow">›</span>
        </div>
        <div class="more-list-item" id="more-import-entry" onclick="document.getElementById('file-import').click()">
          <span class="mmt-ico mmt-ico-box"><svg viewBox="0 0 24 24"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg></span>
          <span>${impLabel}</span><span class="more-arrow">›</span>
        </div>
        <div class="more-list-item" id="more-export-entry" onclick="typeof exportData === 'function' && exportData()">
          <span class="mmt-ico mmt-ico-box"><svg viewBox="0 0 24 24"><path d="M9 16h6v-6h4l-7-7-7 7h4v6zm-4 2h14v2H5v-2z"/></svg></span>
          <span>${expLabel}</span><span class="more-arrow">›</span>
        </div>`;
      main.insertBefore(list, main.firstChild);
    }
  }
  const migrateImgs = () => {
    try {
      if (window.__mmtChatState && window.__mmtChatState().normalizeImages(location.origin)) {
        if (typeof renderContactList === 'function') renderContactList();
      }
    } catch {}
  };

  // ── 浅色 / 深色主题系统（跨 Windows / macOS / Android / Web 同步生效，零闪烁）──
  const THEME_LS_KEY = 'mmt_theme_v1';
  const SUN_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0-5h0a1 1 0 0 1 1 1v2a1 1 0 1 1-2 0V3a1 1 0 0 1 1-1zm0 17a1 1 0 0 1 1 1v2a1 1 0 1 1-2 0v-2a1 1 0 0 1 1-1zM4.22 5.64a1 1 0 0 1 1.42-1.42l1.41 1.42a1 1 0 0 1-1.41 1.41L4.22 5.64zm12.73 12.72a1 1 0 0 1 1.41-1.41l1.42 1.41a1 1 0 1 1-1.42 1.42l-1.41-1.42zM2 12a1 1 0 0 1 1-1h2a1 1 0 1 1 0 2H3a1 1 0 0 1-1-1zm17 0a1 1 0 0 1 1-1h2a1 1 0 1 1 0 2h-2a1 1 0 0 1-1-1zM5.64 19.78a1 1 0 0 1-1.42-1.42l1.42-1.41a1 1 0 1 1 1.41 1.41l-1.41 1.42zm12.72-12.73a1 1 0 0 1-1.41-1.41l1.41-1.42a1 1 0 1 1 1.42 1.42l-1.42 1.41z"/></svg>';
  const MOON_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  function normalizeTheme(v) { return v === 'dark' ? 'dark' : 'light'; }
  function readSavedTheme() {
    try { return normalizeTheme(localStorage.getItem(THEME_LS_KEY)); } catch { return 'light'; }
  }
  let currentTheme = readSavedTheme();

  function injectThemeStyles() {
    if (typeof document === 'undefined' || !document.createElement) return;
    if (document.getElementById('mmt-theme-style')) return;
    const st = document.createElement('style');
    st.id = 'mmt-theme-style';
    st.textContent = `
      .mmt-theme-quick-btn{position:absolute;right:calc(14px + env(safe-area-inset-right));top:calc(14px + env(safe-area-inset-top));
        width:32px;height:32px;border-radius:10px;border:none;background:rgba(255,255,255,.22);color:#fff;
        display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:25;
        transition:background .18s ease,transform .12s ease;}
      .mmt-theme-quick-btn:hover{background:rgba(255,255,255,.34);}
      .mmt-theme-quick-btn:active{transform:scale(.92);}
      .mmt-theme-quick-btn svg{width:17px;height:17px;fill:currentColor;display:block;}

      html.mmt-dark{
        color-scheme:dark;
        --momotalk-pink:#d46880;
        --momotalk-pink-dark:#be566d;
        --bg-color:#141720;
        --bubble-bg:#212634;
        --text-color:#edf1f7;
        --text-muted:#97a1b5;
        --student-bubble:#2d364a;
        --sensei-bubble:#3768a0;
      }
      html.mmt-dark body{background-color:#0f1219 !important;color:#edf1f7 !important;}
      html.mmt-dark .app-container{background-color:#141720 !important;box-shadow:0 0 30px rgba(0,0,0,.55) !important;}
      html.mmt-dark .header,html.mmt-dark .chat-header,html.mmt-dark .more-header{background-color:#c65d75 !important;color:#fff !important;}
      html.mmt-dark #list-page,html.mmt-dark #chat-page,html.mmt-dark #more-page{background:#161922 !important;color:#edf1f7 !important;}
      html.mmt-dark .search-bar{background:#181c26 !important;border-bottom-color:#262c3b !important;}
      html.mmt-dark .search-input{background:#232836 !important;border-color:#32394c !important;color:#edf1f7 !important;}
      html.mmt-dark .search-input:focus{background:#282e3e !important;border-color:#d46880 !important;}
      html.mmt-dark .search-input::placeholder,html.mmt-dark input::placeholder,html.mmt-dark textarea::placeholder{color:#7d879c !important;}
      html.mmt-dark .contact-item{border-bottom-color:#232836 !important;background:transparent;}
      html.mmt-dark .contact-item:hover,html.mmt-dark .picker-item:hover{background:rgba(212,104,128,.12) !important;}
      html.mmt-dark .contact-item:active,html.mmt-dark .picker-item:active{background:rgba(212,104,128,.2) !important;}
      html.mmt-dark .contact-name,html.mmt-dark .picker-name,html.mmt-dark .dev-name,html.mmt-dark .credit-name,
      html.mmt-dark .tutorial-title,html.mmt-dark .setting-label,html.mmt-dark .about-label,
      html.mmt-dark .modal-title,html.mmt-dark .box-name{color:#edf1f7 !important;}
      html.mmt-dark .contact-preview,html.mmt-dark .contact-dates,html.mmt-dark .empty-tip,
      html.mmt-dark .dev-tag,html.mmt-dark .credit-role,html.mmt-dark .tutorial-desc,
      html.mmt-dark .setting-hint,html.mmt-dark .about-value,html.mmt-dark .picker-empty,
      html.mmt-dark .loading-tip,html.mmt-dark .donate-hint,html.mmt-dark .more-placeholder{color:#97a1b5 !important;}
      html.mmt-dark .about-link .about-value,html.mmt-dark .dev-link{color:#f08a9c !important;}
      html.mmt-dark .bottom-nav{background:#181c26 !important;border-top-color:#262c3b !important;}
      html.mmt-dark .nav-item{color:#8c96ab !important;}
      html.mmt-dark .nav-item.active{color:#f08a9c !important;}
      html.mmt-dark .chat-content{background:#141720 !important;}
      html.mmt-dark .playback-bar{background:#1f2432 !important;border-bottom-color:#2c3345 !important;color:#edf1f7 !important;}
      html.mmt-dark .msg-bubble{background:var(--student-bubble) !important;color:#edf1f7 !important;}
      html.mmt-dark .msg-box.sensei .msg-bubble{background:var(--sensei-bubble) !important;color:#fff !important;}
      html.mmt-dark .reply-panel{background:#202534 !important;border-color:#30384c !important;}
      html.mmt-dark .reply-label{color:#a8b8d0 !important;}
      html.mmt-dark .reply-inner{background:#293044 !important;color:#edf1f7 !important;border-color:#38425c !important;}
      html.mmt-dark .story-panel{background:#2a2028 !important;border-color:#4b303c !important;}
      html.mmt-dark .story-label{color:#f3a0b2 !important;}
      html.mmt-dark .story-btn{background:#d46880 !important;color:#fff !important;}
      html.mmt-dark .narration1{background:#232836 !important;color:#b8c1d4 !important;}
      html.mmt-dark .narration2{background:#2a3040 !important;color:#dde4f0 !important;}
      html.mmt-dark .typing-bubble{background:#2d364a !important;}
      html.mmt-dark .typing-dot{background:#b8c4d9 !important;}
      html.mmt-dark .chat-input-area{background:#181c26 !important;border-top-color:#262c3b !important;}
      html.mmt-dark .chat-input{background:#232836 !important;border-color:#32394c !important;color:#edf1f7 !important;}
      html.mmt-dark .chat-input:focus{background:#282e3e !important;border-color:#d46880 !important;}
      html.mmt-dark .round-btn,html.mmt-dark .append-btn{background:#232836 !important;border-color:#343c50 !important;color:#e4eaf5 !important;}
      html.mmt-dark .round-btn svg{fill:#c7d0e2 !important;}
      html.mmt-dark .round-btn.open{background:#34222b !important;border-color:#c65d75 !important;}
      html.mmt-dark .round-btn.open svg{fill:#f08a9c !important;}
      html.mmt-dark .chat-more-panel,html.mmt-dark .emoji-panel{background:#181c26 !important;border-top-color:#262c3b !important;}
      html.mmt-dark .more-tile-icon{background:#232836 !important;border:1px solid #2e3547;}
      html.mmt-dark .more-tile-label{color:#a8b2c7 !important;}
      html.mmt-dark .emoji-cell:hover,html.mmt-dark .emoji-cell:active{background:#2b3142 !important;}
      html.mmt-dark .more-body{background:#141720 !important;}
      html.mmt-dark .more-dev-card,html.mmt-dark .more-list,html.mmt-dark .about-card,
      html.mmt-dark #mmt-tutorial-guide .g-card{background:#1d212c !important;border:1px solid #2a3042;box-shadow:0 4px 16px rgba(0,0,0,.28) !important;}
      html.mmt-dark .more-list-item,html.mmt-dark .about-row,html.mmt-dark .credit-item,
      html.mmt-dark .tutorial-item,html.mmt-dark .picker-item{border-bottom-color:#292f40 !important;color:#edf1f7 !important;}
      html.mmt-dark .more-list-item:hover{background:rgba(212,104,128,.1) !important;}
      html.mmt-dark .more-list-item:active{background:rgba(212,104,128,.18) !important;}
      html.mmt-dark .about-section-title,html.mmt-dark #mmt-tutorial-guide .g-title{color:#f08a9c !important;}
      html.mmt-dark #mmt-tutorial-guide .g-step{color:#cfd6e4 !important;}
      html.mmt-dark #mmt-tutorial-guide .g-num{background:rgba(212,104,128,.22) !important;color:#f499ac !important;}
      html.mmt-dark #mmt-tutorial-guide .g-tip{background:#252a38 !important;color:#a8b2c7 !important;}
      html.mmt-dark #mmt-tutorial-guide kbd,html.mmt-dark #mmt-tutorial-guide code{background:#282e3e !important;border-color:#3a4258 !important;color:#f6a4b5 !important;}
      html.mmt-dark .mmt-ico-box{background:rgba(212,104,128,.2) !important;color:#f399ab !important;}
      html.mmt-dark .segmented{background:#252a38 !important;border-color:#343c50 !important;}
      html.mmt-dark .seg-btn,html.mmt-dark #mmt-more-options .seg-btn{background:#232836 !important;border-color:#343c50 !important;color:#b2bccf !important;}
      html.mmt-dark .seg-btn.active,html.mmt-dark #mmt-more-options .seg-btn.active{background:#d46880 !important;border-color:#d46880 !important;color:#fff !important;}
      html.mmt-dark #mmt-more-options input[type="checkbox"],html.mmt-dark .mmt-ai-card input[type="checkbox"],
      html.mmt-dark .mmt-voice-card input[type="checkbox"]{background:#343c50 !important;border-color:#454f69 !important;}
      html.mmt-dark #mmt-more-options input[type="checkbox"]:checked,html.mmt-dark .mmt-ai-card input[type="checkbox"]:checked,
      html.mmt-dark .mmt-voice-card input[type="checkbox"]:checked{background:#d46880 !important;border-color:#d46880 !important;}
      html.mmt-dark .switch-track{background:#343c50 !important;}
      html.mmt-dark .modal-overlay{background:rgba(8,10,16,.7) !important;}
      html.mmt-dark .modal-content{background:#1d212c !important;border:1px solid #2e3547;color:#edf1f7 !important;}
      html.mmt-dark .modal-input,html.mmt-dark .form-input,html.mmt-dark .anim-time-input,
      html.mmt-dark #more-general input[type=text],html.mmt-dark #more-general input[type=password],
      html.mmt-dark #more-general textarea,html.mmt-dark #more-general select,
      html.mmt-dark #more-students input[type=text],html.mmt-dark #more-students select,
      html.mmt-dark #mmt-persona-overlay textarea{background:#252a38 !important;border-color:#384056 !important;color:#edf1f7 !important;}
      html.mmt-dark .modal-btn.cancel{background:#2a3040 !important;color:#d2daea !important;}
      html.mmt-dark .custom-avatar-picker,html.mmt-dark .typing-preview{background:#252a38 !important;border-color:#384056 !important;color:#c7d0e2 !important;}
      html.mmt-dark #more-general .arow,html.mmt-dark #mmt-persona-overlay .arow,
      html.mmt-dark #more-students .vrow,html.mmt-dark #more-students .gs-name{color:#cfd6e4 !important;}
      html.mmt-dark #more-general .status,html.mmt-dark #mmt-persona-overlay .status,
      html.mmt-dark #more-general .hint,html.mmt-dark #mmt-persona-overlay .hint,
      html.mmt-dark #more-students .hint{color:#97a1b5 !important;}
      html.mmt-dark #more-general .mini,html.mmt-dark #mmt-persona-overlay .mini,
      html.mmt-dark #more-students .mini{background:#2c2430 !important;border-color:#4d3441 !important;color:#f399ab !important;}
      html.mmt-dark #mmt-persona-overlay .mmt-pwin,html.mmt-dark #mmt-deploy-overlay .dg-win,
      html.mmt-dark #mmt-wechat-qr-overlay > div,html.mmt-dark #mmt-donate-overlay > div,
      html.mmt-dark #mmt-myavatar-overlay > div,html.mmt-dark #mmt-clear-overlay > div{background:#1d212c !important;border:1px solid #2e3547;color:#edf1f7 !important;}
      html.mmt-dark #mmt-persona-overlay .mmt-phead,html.mmt-dark #mmt-deploy-overlay .dg-head{background:#c65d75 !important;}
      html.mmt-dark #mmt-persona-overlay .mmt-pfoot,html.mmt-dark #mmt-deploy-overlay .dg-foot{background:#181c26 !important;border-top-color:#2b3142 !important;}
      html.mmt-dark #mmt-deploy-overlay .dg-body{background:#1d212c !important;color:#edf1f7 !important;}
      html.mmt-dark #mmt-deploy-overlay .dg-p,html.mmt-dark #mmt-deploy-overlay .dg-c2{color:#d5dce9 !important;}
      html.mmt-dark #mmt-deploy-overlay .dg-c3,html.mmt-dark #mmt-deploy-overlay .dg-tip{color:#97a1b5 !important;}
      html.mmt-dark #mmt-deploy-overlay .dg-row{background:#27202b !important;border-left-color:#d46880 !important;}
      html.mmt-dark #mmt-deploy-overlay .dg-row.alt{background:#232836 !important;border-left-color:#4d566d !important;}
      html.mmt-dark #mmt-deploy-overlay .dg-c1{color:#f399ab !important;}
      html.mmt-dark #mmt-deploy-overlay .dg-foot button{background:#2c2430 !important;border-color:#4d3441 !important;color:#f399ab !important;}
      html.mmt-dark .mmt-donate-folder{background:#1d212c !important;border-color:#2e3547 !important;}
      html.mmt-dark .mmt-donate-folder-btn{background:#232836 !important;color:#edf1f7 !important;}
      html.mmt-dark .mmt-donate-folder-btn:hover{background:#2c3244 !important;}
      html.mmt-dark .mmt-donate-folder-name{color:#edf1f7 !important;}
      html.mmt-dark .mmt-donate-folder-sub{background:#181c26 !important;border-color:#343c50 !important;color:#a8b2c7 !important;}
      html.mmt-dark .mmt-donate-folder-body{background:#181c26 !important;border-top-color:#2b3142 !important;}
      html.mmt-dark .mmt-donate-qr-card{background:#1d212c !important;border-color:#2e3547 !important;color:#edf1f7 !important;}
      html.mmt-dark .mmt-donate-qr-card img,html.mmt-dark #mmt-wechat-qr-overlay img,html.mmt-dark .donate-img{background:#fff;padding:6px;border-radius:10px;}
      html.mmt-dark .mmt-contrib-card > div:first-child{border-bottom-color:#2b3142 !important;}
    `;
    (document.head || document.documentElement).appendChild(st);
  }

  function syncThemeControls() {
    const isDark = currentTheme === 'dark';
    const sw = typeof document !== 'undefined' && document.getElementById('opt-theme-switch');
    if (sw && sw.querySelectorAll) {
      sw.querySelectorAll('.seg-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.theme === currentTheme);
      });
    }
    const qbtn = typeof document !== 'undefined' && document.getElementById('mmt-theme-quick-btn');
    if (qbtn) {
      qbtn.innerHTML = isDark ? SUN_SVG : MOON_SVG;
      qbtn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
      qbtn.title = OL.themeToggleTip;
    }
  }

  function applyTheme(theme, persist) {
    currentTheme = normalizeTheme(theme);
    const isDark = currentTheme === 'dark';
    if (typeof document !== 'undefined' && document.documentElement) {
      const root = document.documentElement;
      if (root.classList) root.classList.toggle('mmt-dark', isDark);
      if (root.dataset) root.dataset.mmtTheme = currentTheme;
      if (root.style) root.style.colorScheme = isDark ? 'dark' : 'light';
      let meta = document.querySelector && document.querySelector('meta[name="theme-color"]');
      if (!meta && document.head && document.createElement) {
        meta = document.createElement('meta');
        meta.name = 'theme-color';
        document.head.appendChild(meta);
      }
      if (meta) meta.setAttribute('content', isDark ? '#c65d75' : '#f08a9c');
    }
    injectThemeStyles();
    if (persist) {
      try { localStorage.setItem(THEME_LS_KEY, currentTheme); } catch {}
    }
    syncThemeControls();
    try {
      if (typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
        window.dispatchEvent(new CustomEvent('mmt-theme-change', { detail: { theme: currentTheme } }));
      }
    } catch {}
    return currentTheme;
  }

  window.mmtTheme = {
    get: () => currentTheme,
    set: (mode) => applyTheme(mode, true),
    toggle: () => applyTheme(currentTheme === 'dark' ? 'light' : 'dark', true),
  };

  // ── 「其它选项」分组：语言切换 / 主题外观 / 窗口置顶 / 备份 / 清空本地数据 ──
  const OPT_LABELS = {
    'zh-CN': { group: '其它选项', lang: '语言', theme: '外观模式', themeLight: '浅色', themeDark: '深色', themeToggleTip: '切换浅色 / 深色模式', aot: '窗口置顶', backup: '备份全部数据（选择位置）', clear: '清空本地数据', guide: '新电脑部署指南', demo: 'Demo 模式（手动编辑与播放）', myav: '更换我的头像', myavhide: '显示我的头像' },
    'zh-TW': { group: '其它選項', lang: '語言', theme: '外觀模式', themeLight: '淺色', themeDark: '深色', themeToggleTip: '切換淺色／深色模式', aot: '視窗置頂', backup: '備份全部資料（選擇位置）', clear: '清空本機資料', guide: '新電腦部署指南', demo: 'Demo 模式（手動編輯與播放）', myav: '更換我的頭像', myavhide: '顯示我的頭像' },
    en: { group: 'Other Options', lang: 'Language', theme: 'Appearance', themeLight: 'Light', themeDark: 'Dark', themeToggleTip: 'Toggle Light / Dark Mode', aot: 'Always on Top', backup: 'Back Up All Data (Choose Location)', clear: 'Clear Local Data', guide: 'Deployment Guide', demo: 'Demo Mode (Manual Edit & Playback)', myav: 'Change My Avatar', myavhide: 'Show My Avatar' },
    ja: { group: 'その他の設定', lang: '言語', theme: '外観モード', themeLight: 'ライト', themeDark: 'ダーク', themeToggleTip: 'ライト／ダークモード切替', aot: '常に手前に表示', backup: '全データをバックアップ（保存先を選択）', clear: 'ローカルデータを消去', guide: '新PCセットアップガイド', demo: 'デモモード（編集・再生）', myav: '自分のアイコン変更', myavhide: '自分のアイコンを表示' },
  };
  const OL = OPT_LABELS[window.__MMT_LOCALE] || OPT_LABELS['zh-CN'];
  applyTheme(currentTheme, false);

  function buildThemeQuickBtn() {
    const header = document.querySelector && document.querySelector('#list-page .header');
    if (!header || document.getElementById('mmt-theme-quick-btn')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'mmt-theme-quick-btn';
    btn.className = 'mmt-theme-quick-btn';
    btn.setAttribute('aria-label', OL.themeToggleTip);
    btn.addEventListener('click', () => window.mmtTheme.toggle());
    header.appendChild(btn);
    syncThemeControls();
  }

  function buildMoreOptions() {
    const main = document.getElementById('more-main');
    if (!main || document.getElementById('mmt-more-options')) return;
    const list = document.createElement('div');
    list.className = 'more-list';
    list.id = 'mmt-more-options';
    list.innerHTML = `
      <div class="more-list-item" id="opt-lang-item">
        <span class="mmt-ico mmt-ico-box"><svg viewBox="0 0 24 24"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zm6.93 6h-2.95c-.32-1.25-.78-2.45-1.38-3.56 1.84.63 3.37 1.91 4.33 3.56zM12 4.04c.83 1.2 1.48 2.53 1.91 3.96h-3.82c.43-1.43 1.08-2.76 1.91-3.96zM4.26 14C4.1 13.36 4 12.69 4 12s.1-1.36.26-2h3.38c-.08.66-.14 1.32-.14 2 0 .68.06 1.34.14 2H4.26zm.82 2h2.95c.32 1.25.78 2.45 1.38 3.56-1.84-.63-3.37-1.9-4.33-3.56zm2.95-8H5.08c.96-1.66 2.49-2.93 4.33-3.56C8.81 5.55 8.35 6.75 8.03 8zM12 19.96c-.83-1.2-1.48-2.53-1.91-3.96h3.82c-.43 1.43-1.08 2.76-1.91 3.96zM14.34 14H9.66c-.09-.66-.16-1.32-.16-2 0-.68.07-1.35.16-2h4.68c.09.65.16 1.32.16 2 0 .68-.07 1.34-.16 2zm.25 5.56c.6-1.11 1.06-2.31 1.38-3.56h2.95c-.96 1.65-2.49 2.93-4.33 3.56zM16.36 14c.08-.66.14-1.32.14-2 0-.68-.06-1.34-.14-2h3.38c.16.64.26 1.31.26 2s-.1 1.36-.26 2h-3.38z"/></svg></span>
        <span>${OL.lang}</span>
        <div class="segmented" id="opt-lang-switch">
          <button type="button" class="seg-btn" data-loc="zh-CN">简</button>
          <button type="button" class="seg-btn" data-loc="zh-TW">繁</button>
          <button type="button" class="seg-btn" data-loc="en">EN</button>
          <button type="button" class="seg-btn" data-loc="ja">日</button>
        </div>
      </div>
      <div class="more-list-item" id="opt-theme-item">
        <span class="mmt-ico mmt-ico-box">${MOON_SVG}</span>
        <span>${OL.theme}</span>
        <div class="segmented" id="opt-theme-switch">
          <button type="button" class="seg-btn" data-theme="light">${OL.themeLight}</button>
          <button type="button" class="seg-btn" data-theme="dark">${OL.themeDark}</button>
        </div>
      </div>
      <div class="more-list-item" id="opt-aot-item">
        <span class="mmt-ico mmt-ico-box"><svg viewBox="0 0 24 24"><path d="M16 9V4h1c.55 0 1-.45 1-1s-.45-1-1-1H7c-.55 0-1 .45-1 1s.45 1 1 1h1v5c0 1.66-1.34 3-3 3v2h5.97v7l1 1 1-1v-7H18v-2c-1.66 0-3-1.34-3-3z"/></svg></span>
        <span>${OL.aot}</span>
        <input type="checkbox" id="opt-aot-toggle">
      </div>
      <div class="more-list-item" id="opt-myav-item" style="cursor:pointer;">
        <span class="mmt-ico mmt-ico-box"><svg viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg></span>
        <span>${OL.myav}</span>
        <span class="more-arrow">›</span>
      </div>
      <div class="more-list-item" id="opt-myavhide-item">
        <span class="mmt-ico mmt-ico-box"><svg viewBox="0 0 24 24"><path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17a5 5 0 1 1 0-10 5 5 0 0 1 0 10zm0-8a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/></svg></span>
        <span>${OL.myavhide}</span>
        <input type="checkbox" id="opt-myavhide-toggle">
      </div>
      <div class="more-list-item" id="opt-guide-item" style="cursor:pointer;">
        <span class="mmt-ico mmt-ico-box"><svg viewBox="0 0 24 24"><path d="M19 2H6c-1.2 0-2 .9-2 2v16c0 1.1.9 2 2 2h13c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V8h10v2z"/></svg></span>
        <span id="opt-guide-label">${OL.guide}</span>
        <span class="more-arrow">›</span>
      </div>
      <div class="more-list-item" id="opt-demo-item" style="cursor:pointer;">
        <span class="mmt-ico mmt-ico-box"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span>
        <span id="opt-demo-label">${OL.demo}</span>
        <input type="checkbox" id="opt-demo-toggle">
      </div>
      <div class="more-list-item" id="opt-backup-item" style="cursor:pointer;">
        <span class="mmt-ico mmt-ico-box"><svg viewBox="0 0 24 24"><path d="M17 1H7c-1.1 0-2 .9-2 2v18l7-3 7 3V3c0-1.1-.9-2-2-2z"/></svg></span>
        <span>${OL.backup}</span><span class="more-arrow">›</span>
      </div>
      <div class="more-list-item" id="opt-clear-item" style="cursor:pointer;">
        <span class="mmt-ico mmt-ico-box" style="background:rgba(217,83,79,.12);color:#d9534f;"><svg viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg></span>
        <span style="color:#d9534f;">${OL.clear}</span><span class="more-arrow" style="color:#d9534f;">›</span>
      </div>`;
    main.appendChild(list);

    // 语言高亮 + 点击切换（主进程会重载窗口以应用新语言）
    const markLang = () => {
      const cur = window.__MMT_LOCALE || 'zh-CN';
      list.querySelectorAll('#opt-lang-switch .seg-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.loc === cur);
      });
    };
    markLang();
    list.querySelectorAll('#opt-lang-switch .seg-btn').forEach((b) => {
      b.addEventListener('click', () => {
        if (b.dataset.loc === (window.__MMT_LOCALE || 'zh-CN')) return;
        window.mmtShell.setLocale(b.dataset.loc); // 主进程重载窗口应用
      });
    });

    // 浅色 / 深色模式切换（立即生效并持久化至 localStorage）
    syncThemeControls();
    list.querySelectorAll('#opt-theme-switch .seg-btn').forEach((b) => {
      b.addEventListener('click', () => {
        window.mmtTheme.set(b.dataset.theme);
      });
    });

    // 置顶开关（读取当前状态，切换经主进程；整行可点）
    const aot = list.querySelector('#opt-aot-toggle');
    window.mmtShell.isAlwaysOnTop().then((v) => { aot.checked = !!v; }).catch(() => {});
    aot.addEventListener('change', () => { window.mmtShell.setAlwaysOnTop(aot.checked); });
    const aotRow = list.querySelector('#opt-aot-item');
    if (aotRow) {
      aotRow.style.cursor = 'pointer';
      aotRow.addEventListener('click', (e) => { if (e.target === aot) return; aot.checked = !aot.checked; aot.dispatchEvent(new Event('change')); });
    }

    // 备份 / 清空
    const demoT = list.querySelector('#opt-demo-toggle');
    if (demoT) {
      demoT.checked = (localStorage.getItem('mmt_demo_mode_v1') === '1');
      demoT.addEventListener('change', () => { window.mmtFeatures && window.mmtFeatures.setDemoMode && window.mmtFeatures.setDemoMode(demoT.checked); });
    }
    list.querySelector('#opt-backup-item').addEventListener('click', () => window.mmtShell.backupAll());
    const demoItem = list.querySelector('#opt-demo-item');
    if (demoItem) demoItem.addEventListener('click', (e) => {
      if (e.target === demoT) return; // 点开关本身不重复触发
      demoT.checked = !demoT.checked;
      demoT.dispatchEvent(new Event('change'));
    });
    const guideItemEl = list.querySelector('#opt-guide-item');
    if (guideItemEl) guideItemEl.addEventListener('click', () => window.mmtFeatures && window.mmtFeatures.showDeployGuide && window.mmtFeatures.showDeployGuide());
    const myavEl = list.querySelector('#opt-myav-item');
    if (myavEl) myavEl.addEventListener('click', () => window.mmtFeatures && window.mmtFeatures.changeMyAvatar && window.mmtFeatures.changeMyAvatar());
    // 显示我的头像开关(默认开;关闭后老师消息不显示自定义头像)
    const myavHide = list.querySelector('#opt-myavhide-toggle');
    if (myavHide) {
      myavHide.checked = window.mmtFeatures && window.mmtFeatures.myAvatarShow ? window.mmtFeatures.myAvatarShow() : true;
      myavHide.addEventListener('change', () => { window.mmtFeatures && window.mmtFeatures.setMyAvatarShow && window.mmtFeatures.setMyAvatarShow(myavHide.checked); });
      const row = list.querySelector('#opt-myavhide-item');
      row.style.cursor = 'pointer';
      row.addEventListener('click', (e) => { if (e.target === myavHide) return; myavHide.checked = !myavHide.checked; myavHide.dispatchEvent(new Event('change')); });
    }

    list.querySelector('#opt-clear-item').addEventListener('click', () => window.mmtShell.clearAll());
  }

  // ── 更多页入口图标（Apple 列表风格）──
  const ICO = {
    'tutorial-entry': '<svg viewBox="0 0 24 24"><path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/></svg>',
    'about-entry': '<svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>',
    'general-entry': '<svg viewBox="0 0 24 24"><path d="M3 17v2h6v-2H3zM3 5v2h10V5H3zM13 21v-2h8v-2h-8v-2h-2v6h2zM21 11v-2h-8v2h8zM15 3h-2v2H3v2h10v2h2V3zM21 21v-2h-6v2h6zM21 13v-2h-2v2h2zM13 9v2h2V9h-2zM3 13h2v-2H3v2z"/></svg>',
    'students-entry': '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>',
  };
  function addEntryIcons() {
    for (const [id, svg] of Object.entries(ICO)) {
      const span = document.getElementById(id);
      const item = span ? span.closest('.more-list-item') : null;
      if (item && !item.querySelector('.mmt-ico')) {
        item.insertAdjacentHTML('afterbegin', '<span class="mmt-ico mmt-ico-box">' + svg + '</span>');
      }
    }
  }

  // ── 开发者卡片移入「关于」面板顶部 ──
  function moveDevCard() {
    const av = document.getElementById('developer-avatar');
    const card = av ? av.closest('.more-dev-card') : null;
    const about = document.getElementById('more-about');
    if (!card || !about || card.parentElement === about) return;
    about.insertBefore(card, about.firstChild);
  }

  // ── 清理视频功能残留：教程提示、通用设置入口与面板、指南里的 video.json 步骤 ──
  function removeVideoUi() {
    document.getElementById('tutorial-hint')?.remove();
    document.getElementById('general-video-title')?.closest('.about-card')?.remove();
    document.querySelectorAll('#mmt-tutorial-guide .g-step').forEach((el) => {
      if (el.textContent.includes('video.json')) el.remove();
    });
  }

  // ── 聊天框旁的身份切换按钮（老师/学生）：Demo 模式关闭时隐藏，开启时保留显示 ──
  function hideRoleSwitch() {
    const el = document.getElementById('role-switch');
    if (!el) return;
    try {
      if (localStorage.getItem('mmt_demo_mode_v1') === '1') {
        el.style.removeProperty('display');
        return;
      }
    } catch {}
    el.style.setProperty('display', 'none');
  }

  // ── 聊天页：顶栏「清空聊天记录」按钮（确认弹窗复用页面 showModal）──
  const CC_LABELS = {
    'zh-CN': { title: '清空聊天记录', confirm: '确定清空与「{name}」的全部聊天记录？此操作无法恢复。', clear: '清空', cancel: '取消' },
    'zh-TW': { title: '清空聊天紀錄', confirm: '確定清空與「{name}」的全部聊天紀錄？此操作無法恢復。', clear: '清空', cancel: '取消' },
    en: { title: 'Clear Chat History', confirm: 'Clear the entire chat with "{name}"? This cannot be undone.', clear: 'Clear', cancel: 'Cancel' },
    ja: { title: 'チャット履歴を消去', confirm: '「{name}」とのチャット履歴をすべて消去しますか？元に戻せません。', clear: '消去', cancel: 'キャンセル' },
  };
  function buildClearChat() {
    if (document.getElementById('mmt-clear-chat')) return;
    const shot = document.getElementById('btn-screenshot');
    const header = document.querySelector('.chat-header');
    if (!header || !shot) return;
    const L = CC_LABELS[window.__MMT_LOCALE] || CC_LABELS['zh-CN'];
    const btn = document.createElement('button');
    btn.id = 'mmt-clear-chat';
    btn.title = L.title;
    // 复用上游顶栏按钮样式,流内排在相机截图按钮右侧(旧版 absolute 定位会压住 v8 新增的相机按钮)
    btn.className = 'chat-tool-btn';
    btn.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" style="display:block"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>';
    btn.addEventListener('click', () => {
      const st = window.__mmtChatState && window.__mmtChatState();
      if (!st || st.id == null) return;
      const esc = escHtml(st.name || '');
      window.showModal(L.title,
        `<div style="font-size:13px;color:#666;line-height:1.8;text-align:center;">${L.confirm.replace('{name}', esc)}</div>`,
        [
          { text: L.cancel, class: 'cancel', onClick: () => window.closeModal() },
          { text: L.clear, class: 'danger', onClick: () => { window.closeModal(); const s = window.__mmtChatState(); if (s) s.clearChat(); } },
        ]);
    });
    if (shot.parentNode) shot.parentNode.insertBefore(btn, shot.nextSibling);
    else header.appendChild(btn);
  }

  // ── 聊天页：粘贴 / 拖拽发送本地图片（存盘 /u/ → 图片消息；同时接管瓷贴本地选图落盘）──
  const IMG_ERR_LABELS = {
    'zh-CN': '图片格式不支持或保存失败',
    'zh-TW': '圖片格式不支援或儲存失敗',
    en: 'Unsupported image format or save failed',
    ja: '非対応の画像形式または保存に失敗しました',
  };
  function buildImageSend() {
    if (document.getElementById('mmt-img-bound')) return;
    const input = document.getElementById('chat-input');
    if (!input) return;

    const sendImage = async (file) => {
      if (!file || !file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const url = await window.mmtImages.save(reader.result);
          if (!url) {
            document.querySelectorAll('.mmt-img-toast').forEach((t) => t.remove());
            const t = document.createElement('div');
            t.className = 'mmt-img-toast';
            t.style.background = 'rgba(217,83,79,.95)';
            t.textContent = IMG_ERR_LABELS[window.__MMT_LOCALE] || IMG_ERR_LABELS['zh-CN'];
            document.body.appendChild(t);
            setTimeout(() => t.remove(), 3000);
            return;
          }
          input.value = url;
          window.sendMessage();
        } catch {}
      };
      reader.readAsDataURL(file);
    };

    const marker = document.createElement('div');
    marker.id = 'mmt-img-bound';
    marker.style.display = 'none';
    document.body.appendChild(marker);

    input.addEventListener('paste', (e) => {
      const f = [...(e.clipboardData?.files || [])].find((x) => x.type.startsWith('image/'));
      if (f) { e.preventDefault(); sendImage(f); }
    });

    let dragDepth = 0;
    document.addEventListener('dragenter', (e) => {
      if (e.dataTransfer && [...(e.dataTransfer.types || [])].includes('Files')) {
        dragDepth++;
        document.body.classList.add('mmt-dragging');
      }
    });
    document.addEventListener('dragleave', () => {
      dragDepth = Math.max(0, dragDepth - 1);
      if (dragDepth === 0) document.body.classList.remove('mmt-dragging');
    });
    document.addEventListener('dragover', (e) => e.preventDefault());
    document.addEventListener('drop', (e) => {
      e.preventDefault();
      dragDepth = 0;
      document.body.classList.remove('mmt-dragging');
      const f = [...(e.dataTransfer?.files || [])].find((x) => x.type.startsWith('image/'));
      if (f) sendImage(f);
    });
  }

  function patchLocalImageTile() {
    if (typeof window.onLocalImage !== 'function' || window.onLocalImage.__mmtDisk) return;
    const orig = window.onLocalImage;
    window.onLocalImage = function (event) {
      const file = event && event.target && event.target.files && event.target.files[0];
      if (!file || typeof compressImage !== 'function' || !window.mmtImages) {
        return orig.apply(this, arguments);
      }
      event.target.value = '';
      if (!/^image\//.test(file.type || '')) {
        if (typeof showToast === 'function') showToast(window.T('localImageInvalid', null, '请选择图片文件'));
        return;
      }
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const dataUrl = await compressImage(String(e.target.result), 800, 0.72);
          if (typeof currentStudentId === 'undefined' || !currentStudentId) return;
          const savedUrl = (await window.mmtImages.save(dataUrl)) || dataUrl;
          const box = emptyBox(currentRole);
          box.items.push(newItem('image', { src: savedUrl }));
          chatBoxes().push(box);
          saveChats();
          renderChat();
          if (typeof closeMorePanel === 'function') closeMorePanel();
          try {
            if (currentRole === 'sensei' && localStorage.getItem('mmt_demo_mode_v1') !== '1'
                && window.mmtAi && window.mmtAi.settings && window.mmtAi.settings.enabled
                && typeof window.mmtAi.generate === 'function') {
              setTimeout(() => window.mmtAi.generate(), 600);
            }
          } catch {}
        } catch (err) {
          console.error('图片处理失败：', err);
          if (typeof showToast === 'function') showToast(window.T('localImageFail', null, '图片处理失败'));
        }
      };
      reader.onerror = () => {
        if (typeof showToast === 'function') showToast(window.T('localImageFail', null, '图片处理失败'));
      };
      reader.readAsDataURL(file);
    };
    window.onLocalImage.__mmtDisk = true;
  }

  function patchReplyEditorModal() {
    if (typeof window.openReplyEditor !== 'function' || window.openReplyEditor.__mmtDedup) return;
    const orig = window.openReplyEditor;
    window.openReplyEditor = function () {
      const body = document.getElementById('modal-body');
      if (body && body.__mmtPrevReplyClick) {
        body.removeEventListener('click', body.__mmtPrevReplyClick);
        body.__mmtPrevReplyClick = null;
      }
      if (!body) return orig.apply(this, arguments);
      const origAdd = body.addEventListener;
      body.addEventListener = function (type, listener, options) {
        if (type === 'click') body.__mmtPrevReplyClick = listener;
        return origAdd.call(this, type, listener, options);
      };
      try {
        return orig.apply(this, arguments);
      } finally {
        delete body.addEventListener;
      }
    };
    window.openReplyEditor.__mmtDedup = true;
  }

  // ── 发送防连点：同一内容 400ms 内不重复入队 ──
  function patchSendGuard() {
    if (typeof window.sendMessage !== 'function' || window.sendMessage.__mmtGuard) return;
    const orig = window.sendMessage;
    window.sendMessage = function () {
      const i = document.getElementById('chat-input');
      const t = (i && i.value ? i.value : '').trim();
      const nowTs = Date.now();
      if (t && nowTs - (window.__mmtLastSend || 0) < 400 && window.__mmtLastText === t) return; // 忽略连点
      window.__mmtLastSend = nowTs;
      window.__mmtLastText = t;
      return orig.apply(this, arguments);
    };
    const g = window.sendMessage;
    g.__mmtGuard = true;
    if (orig.__mmtAiHooked) g.__mmtAiHooked = true; // 透传钩子标志，避免被二次包装
  }

  // ── 输入框发送图片链接 → 图片消息 ──
  function patchCommitSendImg() {
    if (typeof window.commitSendText !== 'function' || window.commitSendText.__mmtImg) return;
    const orig = window.commitSendText;
    window.commitSendText = function (text, append) {
      try {
        const t = String(text || '').trim();
        if (t && typeof isImageUrl === 'function' && isImageUrl(t)
            && typeof newItem === 'function' && typeof chatBoxes === 'function'
            && typeof emptyBox === 'function'
            && typeof currentStudentId !== 'undefined' && currentStudentId) {
          const boxes = chatBoxes();
          const box = emptyBox(currentRole);
          box.items.push(newItem('image', { src: t }));
          boxes.push(box);
          saveChats();
          renderChat();
          return;
        }
      } catch {}
      return orig.apply(this, arguments);
    };
    window.commitSendText.__mmtImg = true;
  }

  // ── 教程：向「教程」分区注入图文使用指南（支持四语 + 按平台展示快捷键）──
  const isMacPlatform = /Mac|iPhone|iPad/i.test((typeof navigator !== 'undefined' && (navigator.platform || navigator.userAgent)) || '');
  const kbdExportImg = isMacPlatform ? '⌘⇧E' : 'Ctrl+Shift+E';
  const kbdBackup = isMacPlatform ? '⌘⇧B' : 'Ctrl+Shift+B';
  const GUIDE_CONTENT = {
    'zh-CN': `
      <div class="g-card">
        <div class="g-title">快速上手</div>
        <div class="g-step"><span class="g-num">1</span><span>进入 <b>更多 → ＋ 添加学生</b> 打开学生库，搜索并选择学生形态，点"添加"后按"完成"；也可在 <b>语音设置</b> 下方创建自定义学生。</span></div>
        <div class="g-step"><span class="g-num">2</span><span>在"消息"列表点学生进入对话，输入后按回车或点"发送"。<b>发送图片</b>：点输入框右侧"＋/箭头"打开瓷贴选<b>本地图片</b>，或直接<b>把图片拖进窗口</b>、<b>粘贴截图</b>。</span></div>
        <div class="g-step"><span class="g-num">3</span><span><b>长按/右键任意气泡</b>可编辑、拆分、合并或删除；<b>长按联系人</b>可设置未读数、清空记录、移出列表。</span></div>
        <div class="g-step"><span class="g-num">4</span><span>聊天页右上角的<b>垃圾桶按钮</b>可一键清空当前对话；切换语言（简/繁/EN/日）时学生名字会自动变成对应官方译名。</span></div>
      </div>
      <div class="g-card">
        <div class="g-title">AI 自动回复</div>
        <div class="g-step"><span class="g-num">1</span><span>进入 <b>更多 → 通用设置 → 连接</b>。<b>本地模型目前暂仅支持 Ollama</b>（默认地址 <code>http://127.0.0.1:11434/v1</code>，API Key 留空）；也支持 DeepSeek / OpenAI 等云端 API。</span></div>
        <div class="g-step"><span class="g-num">2</span><span>勾选 <b>启用 AI 自动回复</b> 后每发一条消息学生自动回信；点击聊天中<b>学生头像或顶栏头像</b>可重新生成一条回复。</span></div>
        <div class="g-step"><span class="g-num">3</span><span><b>原作人设</b>：30 余位核心学生内置了贴合原作的性格与口癖（星野的大叔腔、白子的沉默、未花的"诶嘿嘿☆"……），自动匹配无需配置；点击聊天框顶栏或展开栏的「学生人设」按钮可随时编辑人设与补充当前情境设定。</span></div>
        <div class="g-step"><span class="g-num">4</span><span><b>图片识别</b>：发送图片后 AI 会先"看图"再回复；发过的图片也会出现在学生的回复选项里（提示词可用 [图:编号] 引导）。</span></div>
        <div class="g-step"><span class="g-num">5</span><span><b>长期记忆</b>：AI 会自动总结更早的对话并长期记住；可在聊天框的「学生人设」弹窗查看记忆状态或一键清除。</span></div>
        <div class="g-tip">API Key 保存在本机并经系统钥匙串加密，不会明文落盘。</div>
      </div>
      <div class="g-card">
        <div class="g-title">本地模型配置（目前暂仅支持 Ollama）</div>
        <div class="g-step"><span class="g-num">1</span><span><b>下载并安装 Ollama</b>：前往官网 <a href="https://ollama.com/download" target="_blank" rel="noopener noreferrer">https://ollama.com/download</a> 下载安装（Windows 可运行 <code>OllamaSetup.exe</code> 或执行 <code>winget install Ollama.Ollama</code>；macOS 下载 DMG 安装），安装后启动 Ollama 保持后台运行。</span></div>
        <div class="g-step"><span class="g-num">2</span><span><b>远程拉取模型</b>：打开系统终端（PowerShell / 终端）执行以下命令拉取所需模型：<br>• 默认聊天模型（推荐）：<code>ollama pull qwen2.5:7b</code><br>• 轻量聊天模型（低显存/内存设备推荐）：<code>ollama pull qwen2.5:1.5b</code><br>• 图片识别视觉模型（可选）：<code>ollama pull qwen2.5vl:3b</code><br>• 查看已下载模型：<code>ollama list</code>（若未自动启动服务可执行 <code>ollama serve</code>）。</span></div>
        <div class="g-step"><span class="g-num">3</span><span><b>在 MomoTalk 中启用</b>：进入 <b>更多 → 通用设置 → 连接</b>，确认 API 地址为 <code>http://127.0.0.1:11434/v1</code>、API Key 留空，点击<b>「拉取」</b>从下拉框选择本机已下载模型（若未下载 <code>qwen2.5:7b</code>，应用也会自动切换至本机已有的聊天模型），最后点<b>「测试」</b>确认回复正常即可开始对话。</span></div>
      </div>
      <div class="g-card">
        <div class="g-title">语音朗读</div>
        <div class="g-step"><span class="g-num">1</span><span>每条学生消息旁有朗读小按钮，点一下朗读；在 <b>更多 → 语音设置</b> 里可开启"自动朗读新消息"，支持 0.5–2 倍语速与"试听"。</span></div>
        <div class="g-step"><span class="g-num">2</span><span>四种引擎：<b>系统 TTS</b>（默认，自动分配音色与音高）、<b>VoiceStudio</b>、<b>GPT-SoVITS</b>（按学生配参考音频）、<b>RVC 变声</b>（支持按学生分配模型）。</span></div>
      </div>
      <div class="g-card">
        <div class="g-title">导出与备份</div>
        <div class="g-step"><span class="g-num">1</span><span><b>聊天长图</b>：打开聊天点顶栏相机按钮，或菜单 文件 → 导出聊天长图（<kbd>${kbdExportImg}</kbd>）。</span></div>
        <div class="g-step"><span class="g-num">2</span><span><b>一键备份与恢复</b>：菜单 文件 → 备份数据（<kbd>${kbdBackup}</kbd>），或 更多 → 其它选项 → 备份全部数据；恢复时选择导入或直接把 .json <b>拖进窗口</b>。</span></div>
        <div class="g-tip">所有数据只存在本机；换电脑把备份文件带过去导入即可。</div>
      </div>`,
    'zh-TW': `
      <div class="g-card">
        <div class="g-title">快速上手</div>
        <div class="g-step"><span class="g-num">1</span><span>進入 <b>更多 → ＋ 新增學生</b> 開啟學生庫，搜尋並選擇形態後按「完成」；也可在 <b>語音設置</b> 下方建立自訂學生。</span></div>
        <div class="g-step"><span class="g-num">2</span><span>輸入後按 Enter 或點「傳送」。<b>傳送圖片</b>：點輸入欄右側展開磁貼選<b>本地圖片</b>，或直接<b>拖曳圖片進視窗</b>、<b>貼上截圖</b>。</span></div>
        <div class="g-step"><span class="g-num">3</span><span><b>長按/右鍵氣泡</b>可編輯、拆分或合併訊息；<b>長按聯絡人</b>可管理未讀數與會話。</span></div>
      </div>
      <div class="g-card">
        <div class="g-title">本地模型設定（目前暫僅支援 Ollama）</div>
        <div class="g-step"><span class="g-num">1</span><span><b>下載並安裝 Ollama</b>：前往 <a href="https://ollama.com/download" target="_blank" rel="noopener noreferrer">https://ollama.com/download</a> 下載安裝（Windows 可用 <code>OllamaSetup.exe</code> 或執行 <code>winget install Ollama.Ollama</code>），啟動並保持背景執行。</span></div>
        <div class="g-step"><span class="g-num">2</span><span><b>遠端拉取模型</b>：於終端機執行 <code>ollama pull qwen2.5:7b</code>（預設推薦）或 <code>ollama pull qwen2.5:1.5b</code>（輕量模型），如需識圖可再執行 <code>ollama pull qwen2.5vl:3b</code>；可用 <code>ollama list</code> 查看已下載模型。</span></div>
        <div class="g-step"><span class="g-num">3</span><span><b>在 MomoTalk 啟用</b>：前往 <b>更多 → 一般設定 → 連線</b>，確認位址為 <code>http://127.0.0.1:11434/v1</code>（API Key 留空），點「拉取」選擇已安裝模型並點「測試」驗證連線（支援 DeepSeek / OpenAI 雲端介面與 30+ 原作人設）。</span></div>
      </div>
      <div class="g-card">
        <div class="g-title">語音朗讀</div>
        <div class="g-step"><span class="g-num">1</span><span>於 <b>更多 → 語音設置</b> 切換系統 TTS / VoiceStudio / GPT-SoVITS / RVC 變聲。API Key 經系統鑰匙圈加密保存。</span></div>
      </div>`,
    en: `
      <div class="g-card">
        <div class="g-title">Quick Start</div>
        <div class="g-step"><span class="g-num">1</span><span>Open <b>More → ＋ Add Student</b> to pick characters from the library, or create custom students under <b>Voice</b> settings.</span></div>
        <div class="g-step"><span class="g-num">2</span><span>To <b>send images</b>, open the More tiles beside the input box and tap <b>Image</b>, or drag-and-drop / paste images directly into the chat window.</span></div>
        <div class="g-step"><span class="g-num">3</span><span><b>Long-press or right-click</b> a bubble to edit, split, or merge boxes; long-press a contact to manage unread counts or clear history.</span></div>
      </div>
      <div class="g-card">
        <div class="g-title">Local Models (Ollama Supported Currently)</div>
        <div class="g-step"><span class="g-num">1</span><span><b>Download & install Ollama</b>: Visit <a href="https://ollama.com/download" target="_blank" rel="noopener noreferrer">https://ollama.com/download</a> (on Windows run <code>OllamaSetup.exe</code> or <code>winget install Ollama.Ollama</code>), then launch Ollama so it runs in the background.</span></div>
        <div class="g-step"><span class="g-num">2</span><span><b>Pull models remotely</b>: Run <code>ollama pull qwen2.5:7b</code> (recommended) or <code>ollama pull qwen2.5:1.5b</code> (lightweight) in your terminal; optionally run <code>ollama pull qwen2.5vl:3b</code> for vision. Check installed models with <code>ollama list</code> (start manually via <code>ollama serve</code> if needed).</span></div>
        <div class="g-step"><span class="g-num">3</span><span><b>Connect in MomoTalk</b>: Open <b>More → General → Connection</b>, keep <code>http://127.0.0.1:11434/v1</code> (leave API Key blank), click <b>Fetch</b> to pick an installed model, and click <b>Test</b>. OpenAI-compatible cloud APIs (DeepSeek, OpenAI, Moonshot) are also supported.</span></div>
      </div>
      <div class="g-card">
        <div class="g-title">Voice & Security</div>
        <div class="g-step"><span class="g-num">1</span><span>Choose System TTS, VoiceStudio, GPT-SoVITS, or RVC under <b>More → Voice</b>. API keys are encrypted via OS keychain.</span></div>
      </div>`,
    ja: `
      <div class="g-card">
        <div class="g-title">クイックスタート</div>
        <div class="g-step"><span class="g-num">1</span><span><b>その他 → ＋ 生徒を追加</b> からキャラクターを追加できます（<b>音声設定</b> 画面の下部でカスタム生徒も作成可能）。</span></div>
        <div class="g-step"><span class="g-num">2</span><span>画像を送信するには入力欄横のパネルから<b>ローカル画像</b>を選ぶか、ウィンドウへ直接ドラッグ＆ドロップ／貼り付けします。</span></div>
        <div class="g-step"><span class="g-num">3</span><span>吹き出しを<b>長押し／右クリック</b>すると編集・分割・統合が可能。連打や再生成は生徒アイコンをクリックしてください。</span></div>
      </div>
      <div class="g-card">
        <div class="g-title">ローカルモデル設定（現在は Ollama のみ対応）</div>
        <div class="g-step"><span class="g-num">1</span><span><b>Ollama のダウンロードと導入</b>：<a href="https://ollama.com/download" target="_blank" rel="noopener noreferrer">https://ollama.com/download</a> から導入し（Windows は <code>OllamaSetup.exe</code> または <code>winget install Ollama.Ollama</code>）、起動して常駐させます。</span></div>
        <div class="g-step"><span class="g-num">2</span><span><b>モデルをリモート取得（pull）</b>：ターミナルで <code>ollama pull qwen2.5:7b</code>（推奨）または <code>ollama pull qwen2.5:1.5b</code>（軽量）を実行します。画像認識には <code>ollama pull qwen2.5vl:3b</code> を取得し、<code>ollama list</code> で確認できます。</span></div>
        <div class="g-step"><span class="g-num">3</span><span><b>MomoTalk で利用する</b>：<b>その他 → 一般設定 → 接続</b> でアドレス <code>http://127.0.0.1:11434/v1</code>（API Key 空欄）のまま「取得」→「テスト」を実行すると会話できます（DeepSeek / OpenAI 互換 API も利用可能）。</span></div>
      </div>
      <div class="g-card">
        <div class="g-title">音声機能</div>
        <div class="g-step"><span class="g-num">1</span><span><b>その他 → 音声設定</b> でシステム TTS / VoiceStudio / GPT-SoVITS / RVC を切り替えられます。API Key は OS キーチェーンで暗号化されます。</span></div>
      </div>`,
  };
  function buildTutorialGuide() {
    const anchor = document.getElementById('tutorial-list');
    if (!anchor || document.getElementById('mmt-tutorial-guide')) return;
    const css = document.createElement('style');
    css.textContent = `
      #mmt-tutorial-guide{margin-bottom:14px;}
      #mmt-tutorial-guide .g-card{background:#fff;border-radius:14px;padding:14px 15px;
        box-shadow:0 2px 10px rgba(90,40,60,.06);margin-bottom:12px;}
      #mmt-tutorial-guide .g-title{font-size:13.5px;font-weight:700;color:#2b2230;
        display:flex;align-items:center;gap:6px;margin-bottom:9px;}
      #mmt-tutorial-guide .g-step{display:flex;gap:9px;margin:7px 0;font-size:12.5px;
        line-height:1.7;color:#4a4150;}
      #mmt-tutorial-guide .g-step > span:last-child{min-width:0;overflow-wrap:anywhere;}
      #mmt-tutorial-guide .g-num{flex:none;width:18px;height:18px;border-radius:50%;
        background:#fdf0f3;color:#e56d84;font-size:11px;font-weight:700;
        display:flex;align-items:center;justify-content:center;margin-top:2px;}
      #mmt-tutorial-guide .g-tip{font-size:11.5px;color:#8d8394;line-height:1.7;margin-top:8px;
        padding:7px 10px;background:#fdf0f3;border-radius:8px;}
      #mmt-tutorial-guide kbd{background:#f6eff1;border:1px solid #eadbe0;border-bottom-width:2px;
        border-radius:5px;padding:0 5px;font-size:11px;font-family:inherit;color:#5a5060;}
      #mmt-tutorial-guide code{background:#f7eef1;border:1px solid #eedbe2;border-radius:5px;
        padding:1px 5px;font-size:11.5px;font-family:ui-monospace,Consolas,monospace;color:#b8405c;}
      #mmt-tutorial-guide a{color:#d95472;text-decoration:underline;word-break:break-all;}
      #mmt-tutorial-guide ~ #tutorial-empty{display:none !important;}
      #mmt-tutorial-guide + #tutorial-list{margin-top:2px;}
      .bottom-nav .nav-add{display:none !important;}
      .header-tools{display:none !important;}
      #mmt-more-options .segmented{display:flex;gap:4px;}
      #mmt-more-options .seg-btn{border:1px solid #eee0e5;background:#fff;color:#8d8394;
        border-radius:8px;padding:4px 10px;font-size:11.5px;cursor:pointer;transition:all .15s;}
      #mmt-more-options .seg-btn.active{background:#e56d84;border-color:#e56d84;color:#fff;}
      #mmt-more-options .more-list-item{display:flex;align-items:center;gap:10px;}
      #mmt-more-options .more-list-item > span:nth-child(2){margin-right:auto;}
      .more-list-item, .contact-item, .picker-item, .role-switch,
      .back-btn, .more-back-btn, .nav-item, .nav-add,
      .dev-link, .more-link, .setting-row .seg-btn { cursor: pointer; }
      .contact-item, .picker-item { transition: background .15s ease, transform .1s ease; }
      .contact-item:hover, .picker-item:hover { background: rgba(240, 138, 156, .08); }
      .contact-item:active, .picker-item:active { background: rgba(240, 138, 156, .15); transform: scale(.995); }
      .picker-item.added { opacity: .55; }
      .role-switch:hover, .role-switch:active { filter: brightness(1.06); }
      .role-switch, .back-btn, .more-back-btn, .nav-item, .nav-add { transition: transform .12s ease, background .15s ease, color .2s ease; }
      .nav-item:hover, .nav-add:hover { transform: translateY(-2px); }
      .nav-item:active, .nav-add:active { transform: scale(.92); }
      .back-btn:active, .more-back-btn:active { transform: scale(.92); }
      button:focus-visible, .more-list-item:focus-visible, .contact-item:focus-visible,
      .picker-item:focus-visible, [role="button"]:focus-visible, .role-switch:focus-visible {
        outline: 2px solid rgba(240, 138, 156, .7); outline-offset: 2px; }
      @keyframes mmtIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
      @keyframes mmtPop{from{opacity:0;transform:scale(.94) translateY(10px)}to{opacity:1;transform:none}}
      #more-page.active{animation:mmtIn .24s ease;}
      .more-panel.active{animation:mmtIn .2s ease;}
      .more-header{position:relative;}
      .more-header-title{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);margin:0;}
      .modal-overlay.active{animation:mmtIn .18s ease;}
      .modal-overlay.active .modal-content{animation:mmtPop .2s ease;}
      .more-list-item{transition:background .15s ease;}
      .more-list-item:hover{background:rgba(240,138,156,.07);}
      .more-list-item:active{background:rgba(240,138,156,.13);}
      .about-card{transition:box-shadow .2s ease;}
      .about-card:hover{box-shadow:0 4px 16px rgba(90,40,60,.08);}
      @media (min-width: 1080px) {
        #more-general.active, #more-students.active {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0 14px;
          align-items: start;
          padding-bottom: 8px;
        }
        #more-general.active > .about-card:first-child,
        #more-students.active > .about-card:first-child,
        #more-general.active > .about-card.card-2col {
          grid-column: 1 / -1;
        }
        #more-general.active > .about-card,
        #more-students.active > .about-card {
          margin-bottom: 12px;
        }
      }
      .mini:active,.send-btn:active{transform:scale(.97);}
      .mini,.send-btn{transition:transform .12s ease,filter .15s ease;}
      .more-back-btn,#more-back-btn{border-radius:50%;transition:background .15s ease;}
      .more-back-btn:hover,#more-back-btn:hover{background:rgba(255,255,255,.22);}
      input[type=range]{accent-color:#e56d84;}
      ::-webkit-scrollbar{width:8px;height:8px;}
      ::-webkit-scrollbar-thumb{background:rgba(229,109,132,.3);border-radius:4px;}
      ::-webkit-scrollbar-thumb:hover{background:rgba(229,109,132,.5);}
      ::-webkit-scrollbar-track{background:transparent;}
      /* iOS 风格开关：严格限定到桌面设置分组，避免误伤上游 .box-edit-check 与 .switch-input */
      #mmt-more-options input[type="checkbox"],
      .mmt-ai-card input[type="checkbox"],
      .mmt-voice-card input[type="checkbox"]{appearance:none;-webkit-appearance:none;width:44px;height:26px;
        border-radius:13px;background:#e2d8de;border:1px solid #d0c3ca;position:relative;cursor:pointer;
        transition:background .2s;flex:none;margin:0;vertical-align:middle;}
      #mmt-more-options input[type="checkbox"]::before,
      .mmt-ai-card input[type="checkbox"]::before,
      .mmt-voice-card input[type="checkbox"]::before{content:'';position:absolute;left:2px;top:2px;width:20px;height:20px;
        border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:transform .2s;}
      #mmt-more-options input[type="checkbox"]:checked,
      .mmt-ai-card input[type="checkbox"]:checked,
      .mmt-voice-card input[type="checkbox"]:checked{background:#e56d84;}
      #mmt-more-options input[type="checkbox"]:checked::before,
      .mmt-ai-card input[type="checkbox"]:checked::before,
      .mmt-voice-card input[type="checkbox"]:checked::before{transform:translateX(18px);}
      #more-main .more-list-item, #more-about .about-card .more-list-item{display:flex;align-items:center;gap:10px;}
      .more-list-item .more-arrow{margin-left:auto;color:#c9a3ad;flex:none;}
      .mmt-ico{width:21px;height:21px;flex:none;color:#e56d84;display:flex;align-items:center;justify-content:center;}
      .mmt-ico svg{width:19px;height:19px;fill:currentColor;display:block;}
      .mmt-ico-box{width:30px;height:30px;border-radius:8px;background:rgba(240,138,156,.14);
        display:flex;align-items:center;justify-content:center;flex:none;}
      #privacy-note{display:none !important;}
      body.mmt-dragging{outline:2px dashed #f0a4b4;outline-offset:-4px;}
      .mmt-img-toast{position:fixed;top:56px;left:50%;transform:translateX(-50%);z-index:10000;
        color:#fff;font-size:12px;padding:8px 14px;border-radius:10px;max-width:80%;
        box-shadow:0 6px 18px rgba(0,0,0,.25);overflow-wrap:anywhere;}
      #mmt-tutorial-guide ~ #tutorial-empty{display:none !important;}
      #mmt-tutorial-guide ~ .tutorial-hint{display:none;}
    `;
    document.head.appendChild(css);

    const guide = document.createElement('div');
    guide.id = 'mmt-tutorial-guide';
    guide.innerHTML = GUIDE_CONTENT[window.__MMT_LOCALE] || GUIDE_CONTENT['zh-CN'];
    const hint = document.getElementById('tutorial-hint');
    (hint && hint.parentElement ? hint.parentElement : anchor.parentElement).insertBefore(guide, anchor);
  }

  // ── 页面状态桥：供语音/AI 扩展读写会话（适配 v8 复合 chatId -> entry.studentId）──
  window.__mmtChatState = function () {
    try {
      const sid = currentStudentId;
      const { stuId, stu } = resolveEntryAndStudent(sid);
      // 把一个 box 展开为扁平消息列表(text/image/emoji/reply/story/narration)
      const flattenBox = (box) => (box.items || []).map((it) => {
        let text = '';
        if (it.type === 'image') text = '[图片]';
        else if (it.type === 'emoji') text = '[表情]';
        else if (it.type === 'reply') text = '[回复选项: ' + (it.options || []).join(' / ') + ']';
        else if (it.type === 'story') text = '[好感故事]';
        else text = String(it.text || '');
        return {
          role: box.role,
          text: text,
          rawUrl: it.type === 'image' ? String(it.src || '') : '',
        };
      });
      const flat = (arr) => (arr || []).reduce((out, b) => out.concat(flattenBox(b)), []);
      return {
        id: sid,
        studentId: Number.isFinite(stuId) ? stuId : null,
        name: stu ? stu.displayName : '',
        nameCn: stu ? cnNameOf(stu) : '',
        baseNameCn: stu ? baseCnNameOf(stu) : '',
        role: currentRole,
        count: flat(chats[sid]).length,
        older: (from, to) => flat(chats[sid]).slice(from, to),
        history: flat(chats[sid]).slice(-40),
        pushStudent(text, targetChatId) {
          const targetSid = targetChatId != null ? targetChatId : sid;
          if (!targetSid) return;
          chats[targetSid] = chats[targetSid] || [];
          const tsNow = () => (typeof now === 'function' ? now() : Date.now());
          const isImg = (typeof isImageUrl === 'function') && isImageUrl(String(text || ''));
          const item = isImg
            ? { id: (typeof uid === 'function') ? uid('i') : 'i' + tsNow(), type: 'image', src: String(text) }
            : { id: (typeof uid === 'function') ? uid('i') : 'i' + tsNow(), type: 'text', text: String(text) };
          const boxes = chats[targetSid];
          const last = boxes.length ? boxes[boxes.length - 1] : null;
          if (last && last.role === 'student') {
            last.items.push(item);
            last.time = tsNow();
          } else {
            boxes.push({ id: (typeof uid === 'function') ? uid('b') : 'b' + tsNow(), role: 'student', time: tsNow(), items: [item] });
          }
          if (String(currentStudentId) !== String(targetSid)) {
            const ent = myStudents.find((s) => String(s.id) === String(targetSid));
            if (ent) { ent.unread = (ent.unread || 0) + 1; saveMyStudents(); }
          }
          saveChats();
          renderContactList();
          if (String(currentStudentId) === String(targetSid)) renderChat();
        },
        normalizeImages(origin) {
          let changed = false;
          for (const k of Object.keys(chats)) {
            for (const b of chats[k]) {
              for (const it of (b.items || [])) {
                const v = String((it.type === 'image' ? it.src : it.text) || '');
                if (/^(u\/|\/u\/).+\.(png|jpe?g|gif|webp)$/i.test(v)) {
                  const fixed = origin + '/' + v.replace(/^\//, '');
                  if (it.type === 'image') it.src = fixed; else { it.type = 'image'; it.src = fixed; delete it.text; }
                  changed = true;
                }
              }
            }
          }
          if (changed) {
            saveChats();
            renderContactList();
            if (currentStudentId) renderChat();
          }
          return changed;
        },
        clearChat() {
          delete chats[sid];
          const entry = myStudents.find((s) => String(s.id) === String(sid));
          if (entry) entry.unread = 0; // 记录清空了，未读角标一并清零
          saveMyStudents();
          saveChats();
          renderContactList();
          renderChat();
        },
      };
    } catch (e) { return null; }
  };

  // 学生名单（供语音设置的学生音色分配使用，适配 v8 s.studentId）
  function applyLocaleNames() {
    const loc = window.__MMT_LOCALE || 'zh-CN';
    if (loc === 'zh-CN') return 0;
    const F = { 'zh-TW': ['tw', 'cn', 'nm'], 'ja': ['jp', 'nm'], 'en': ['en', 'nm'] }[loc] || ['cn', 'nm'];
    const nmOf = (o) => { for (const f of F) { const v = String((o && o[f]) || '').trim(); if (v) return v; } return ''; };
    let n = 0;
    for (const id in libraryById) {
      const s = libraryById[id];
      if (!s || s.custom) continue;
      const fam = nmOf(s.familyName || {}), giv = nmOf(s.givenName || {});
      if (!fam && !giv) continue;
      const full = (typeof buildDisplayName === 'function' && buildDisplayName(fam, giv)) || (fam + giv) || '';
      if (!full) continue;
      const mm = String(s.displayName || '').match(/^([^（]*)(（[^）]*）)?(（#\d+）)?$/);
      const suffix = mm ? ((mm[2] || '') + (mm[3] || '')) : '';
      const nn = full + suffix;
      if (nn !== s.displayName) { s.displayName = nn; s.shortName = giv || full; n++; }
    }
    return n;
  }

  let localeNamesApplied = false;
  function tryApplyLocaleNames() {
    if (localeNamesApplied) return true;
    const ready = (typeof libraryReady !== 'undefined') ? libraryReady : false;
    if (ready && typeof renderContactList === 'function') {
      try {
        if (applyLocaleNames() > 0 || (window.__MMT_LOCALE || 'zh-CN') !== 'zh-CN') renderContactList();
      } catch {}
      localeNamesApplied = true;
      return true;
    }
    return false;
  }

  // 挂钩 renderContactList：即使 loadLibrary 在稍后或下拉刷新重跑，也能即时完成学生译名同步（无泄漏轮询）
  function patchContactRenderForLocale() {
    if (typeof window.renderContactList !== 'function' || window.renderContactList.__mmtLocaleHook) return;
    const orig = window.renderContactList;
    window.renderContactList = function () {
      if (typeof libraryReady !== 'undefined' && libraryReady) {
        try { applyLocaleNames(); } catch {}
      }
      return orig.apply(this, arguments);
    };
    window.renderContactList.__mmtLocaleHook = true;
  }

  window.__mmtStudentList = function () {
    try {
      return myStudents.map((s) => {
        const stuId = s.studentId != null ? s.studentId : s.id;
        const stu = libraryById[stuId] || null;
        return {
          id: s.id,
          studentId: stuId,
          name: stu ? stu.displayName : ('#' + stuId),
          nameCn: stu ? cnNameOf(stu) : '',
        };
      });
    } catch { return []; }
  };

  // 统一合并启动调度器（替代原本 13 个分散 setInterval 轮询）
  let initTicks = 0;
  function runAllPatches() {
    moveAddEntry();
    buildMoreOptions();
    buildThemeQuickBtn();
    addEntryIcons();
    moveDevCard();
    removeVideoUi();
    hideRoleSwitch();
    buildClearChat();
    buildImageSend();
    buildTutorialGuide();
    patchLocalImageTile();
    patchReplyEditorModal();
    patchSendGuard();
    patchCommitSendImg();
    patchContactRenderForLocale();
    migrateImgs();
    tryApplyLocaleNames();
    const readyDone = !!document.getElementById('mmt-tutorial-guide')
      && !!document.getElementById('mmt-clear-chat')
      && !!document.getElementById('mmt-img-bound')
      && !!(window.sendMessage && window.sendMessage.__mmtGuard)
      && !!(window.commitSendText && window.commitSendText.__mmtImg)
      && !!(window.onLocalImage && window.onLocalImage.__mmtDisk)
      && !!(window.openReplyEditor && window.openReplyEditor.__mmtDedup);
    return readyDone && localeNamesApplied;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', runAllPatches);
  else runAllPatches();
  const bootTimer = setInterval(() => {
    const allDone = runAllPatches();
    if (allDone || ++initTicks >= 40) clearInterval(bootTimer);
  }, 250);

  const locale = window.__MMT_LOCALE || 'zh-CN';
  try { localStorage.setItem('mmt_locale', locale); } catch {}

  // ── ForJiang 品牌署名：接管开发者信息展示，移除原开发者相关内容 ──
  const CONTACT_LABELS = {
    'zh-CN': { bili: 'B站', biliValue: 'b23.tv/edD6tm9', site: '个人网站' },
    'zh-TW': { bili: 'B站', biliValue: 'b23.tv/edD6tm9', site: '個人網站' },
    en: { bili: 'Bilibili', biliValue: 'b23.tv/edD6tm9', site: 'Website' },
    ja: { bili: 'ビリビリ', biliValue: 'b23.tv/edD6tm9', site: 'ウェブサイト' },
  };
  const FJ = window.__MMT_FJ || {};
  // 上游署名(GPL-3.0 义务):关于页开发者卡片标注网页版原作 zako老师
  const UPSTREAM_LABELS = {
    'zh-CN': '网页版原作:zako老师',
    'zh-TW': '網頁版原作:zako老師',
    en: 'Original web version by zako-sensei',
    ja: 'Web版原作:zako先生',
  };
  const CONTRIBUTOR_LABELS = {
    'zh-CN': { tag: '贡献者', site: '个人网站', github: 'GitHub 主页', wechatQr: '微信二维码', viewQr: '点击查看 ›', qrTitle: '{name} · 微信二维码', qrTip: '打开微信扫一扫添加好友', close: '关闭' },
    'zh-TW': { tag: '貢獻者', site: '個人網站', github: 'GitHub 主頁', wechatQr: '微信二維碼', viewQr: '點擊查看 ›', qrTitle: '{name} · 微信二維碼', qrTip: '開啟微信掃一掃加為好友', close: '關閉' },
    en: { tag: 'Contributor', site: 'Website', github: 'GitHub', wechatQr: 'WeChat QR', viewQr: 'View QR ›', qrTitle: '{name} · WeChat QR', qrTip: 'Scan in WeChat to add as friend', close: 'Close' },
    ja: { tag: 'コントリビューター', site: 'ウェブサイト', github: 'GitHub', wechatQr: 'WeChat QRコード', viewQr: '表示 ›', qrTitle: '{name} · WeChat QRコード', qrTip: 'WeChatでスキャンして友だち追加', close: '閉じる' },
  };
  const DEFAULT_CONTRIBUTORS = [
    {
      id: 'shiroya',
      name: '星野白夜',
      avatar: './__fj/shiroya-avatar.jpg',
      contact: {
        site: 'https://hoshinoshiroya.uk',
        github: 'https://github.com/hoshinohatsuka',
        wechatQr: './__fj/shiroya-wechat.jpg',
      },
    },
  ];
  function isSafeBrandUrl(u) {
    return typeof u === 'string' && /^(?:https?:\/\/|\.?\/|\/)[^\s"'<>]+$/i.test(u.trim());
  }
  function showWechatQrModal(name, qrSrc) {
    if (!isSafeBrandUrl(qrSrc)) return null;
    document.getElementById('mmt-wechat-qr-overlay')?.remove();
    const CL = CONTRIBUTOR_LABELS[window.__MMT_LOCALE] || CONTRIBUTOR_LABELS['zh-CN'];
    const ov = document.createElement('div');
    ov.id = 'mmt-wechat-qr-overlay';
    ov.style.cssText = 'position:fixed;inset:0;background:rgba(43,34,48,.55);z-index:9004;display:flex;align-items:center;justify-content:center;padding:18px;';

    const win = document.createElement('div');
    win.style.cssText = 'background:#fff;border-radius:16px;width:100%;max-width:360px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 18px 50px rgba(40,20,30,.3);';

    const head = document.createElement('div');
    head.style.cssText = 'padding:12px 16px;background:#e56d84;color:#fff;font-weight:600;font-size:14.5px;display:flex;align-items:center;justify-content:space-between;';
    const titleSpan = document.createElement('span');
    titleSpan.textContent = CL.qrTitle.replace('{name}', name || '');
    const closeIcon = document.createElement('button');
    closeIcon.type = 'button';
    closeIcon.className = 'mmt-wxqr-close';
    closeIcon.textContent = '✕';
    closeIcon.style.cssText = 'border:none;background:rgba(255,255,255,.25);color:#fff;width:26px;height:26px;border-radius:8px;cursor:pointer;font-size:13px;';
    head.append(titleSpan, closeIcon);

    const body = document.createElement('div');
    body.style.cssText = 'padding:18px 16px;display:flex;flex-direction:column;align-items:center;gap:10px;';
    const img = document.createElement('img');
    img.src = qrSrc;
    img.alt = CL.wechatQr;
    img.style.cssText = 'width:min(100%, 280px);border-radius:10px;display:block;border:1px solid #f0e3e8;';
    const tip = document.createElement('div');
    tip.textContent = CL.qrTip;
    tip.style.cssText = 'font-size:12px;color:#8a7a83;text-align:center;';
    body.append(img, tip);

    const foot = document.createElement('div');
    foot.style.cssText = 'padding:10px 16px 14px;border-top:1px solid #f0e3e8;';
    const doneBtn = document.createElement('button');
    doneBtn.type = 'button';
    doneBtn.className = 'mmt-wxqr-done';
    doneBtn.textContent = CL.close;
    doneBtn.style.cssText = 'width:100%;padding:9px 0;border-radius:10px;border:none;background:#e56d84;color:#fff;font-weight:600;font-size:13px;cursor:pointer;';
    foot.appendChild(doneBtn);

    win.append(head, body, foot);
    ov.appendChild(win);
    document.body.appendChild(ov);

    const close = () => ov.remove();
    closeIcon.onclick = close;
    doneBtn.onclick = close;
    ov.addEventListener('click', (e) => { if (e.target === ov) close(); });
    return ov;
  }
  function renderContributors() {
    const about = document.getElementById('more-about');
    if (!about) return;
    const list = (Array.isArray(FJ.contributors) && FJ.contributors.length) ? FJ.contributors : DEFAULT_CONTRIBUTORS;
    const CL = CONTRIBUTOR_LABELS[window.__MMT_LOCALE] || CONTRIBUTOR_LABELS['zh-CN'];

    let wrap = document.getElementById('mmt-contributors-wrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'mmt-contributors-wrap';
      const credits = document.getElementById('credits-card');
      if (credits && credits.parentElement === about) about.insertBefore(wrap, credits);
      else about.appendChild(wrap);
    }
    wrap.innerHTML = '';

    for (const c of list) {
      if (!c || !c.name) continue;
      const card = document.createElement('div');
      card.className = 'about-card mmt-contrib-card';
      if (c.id) card.setAttribute('data-contributor-id', String(c.id));

      const head = document.createElement('div');
      head.style.cssText = 'display:flex;align-items:center;gap:14px;padding-bottom:12px;border-bottom:1px solid #f4f4f4;margin-bottom:2px;';
      if (isSafeBrandUrl(c.avatar)) {
        const img = document.createElement('img');
        img.className = 'dev-avatar mmt-contrib-avatar';
        img.src = c.avatar;
        img.alt = c.name;
        img.setAttribute('referrerpolicy', 'no-referrer');
        head.appendChild(img);
      }
      const info = document.createElement('div');
      info.className = 'dev-info';
      const tag = document.createElement('div');
      tag.className = 'dev-tag';
      tag.textContent = CL.tag;
      const nm = document.createElement('div');
      nm.className = 'dev-name mmt-contrib-name';
      nm.textContent = c.name;
      info.append(tag, nm);
      head.appendChild(info);
      card.appendChild(head);

      const cc = c.contact || {};
      if (cc.site && isSafeBrandUrl(cc.site)) {
        const a = document.createElement('a');
        a.className = 'about-row about-link mmt-contrib-site';
        a.href = cc.site;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        const l = document.createElement('span');
        l.className = 'about-label';
        l.textContent = CL.site;
        const v = document.createElement('span');
        v.className = 'about-value';
        v.textContent = cc.site.replace(/^https?:\/\//, '');
        a.append(l, v);
        card.appendChild(a);
      }
      if (cc.github && isSafeBrandUrl(cc.github)) {
        const a = document.createElement('a');
        a.className = 'about-row about-link mmt-contrib-github';
        a.href = cc.github;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        const l = document.createElement('span');
        l.className = 'about-label';
        l.textContent = CL.github;
        const v = document.createElement('span');
        v.className = 'about-value';
        v.textContent = cc.github.replace(/^https?:\/\//, '');
        a.append(l, v);
        card.appendChild(a);
      }
      if (cc.wechatQr && isSafeBrandUrl(cc.wechatQr)) {
        const row = document.createElement('div');
        row.className = 'about-row about-link mmt-contrib-wx';
        row.setAttribute('role', 'button');
        row.setAttribute('tabindex', '0');
        row.style.cursor = 'pointer';
        const l = document.createElement('span');
        l.className = 'about-label';
        l.textContent = CL.wechatQr;
        const v = document.createElement('span');
        v.className = 'about-value';
        v.textContent = CL.viewQr;
        row.append(l, v);
        row.onclick = () => showWechatQrModal(c.name, cc.wechatQr);
        card.appendChild(row);
      }

      wrap.appendChild(card);
    }
  }
  function applyUpstreamCredit() {
    const nameEl = document.getElementById('developer-name');
    if (!nameEl || !nameEl.parentNode) return;
    let up = document.getElementById('mmt-upstream-credit');
    if (!up) {
      up = document.createElement('div');
      up.id = 'mmt-upstream-credit';
      up.style.cssText = 'font-size:11.5px;color:#8a7a83;margin-top:3px;line-height:1.5;';
      const a = document.createElement('a');
      a.href = 'https://github.com/zakosensei/MomoTalk';
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = UPSTREAM_LABELS[window.__MMT_LOCALE] || UPSTREAM_LABELS['zh-CN'];
      a.style.cssText = 'color:#8a7a83;text-decoration:underline;text-underline-offset:2px;';
      up.appendChild(a);
      nameEl.parentNode.insertBefore(up, nameEl.nextSibling);
    } else {
      const a = up.querySelector('a');
      if (a) a.textContent = UPSTREAM_LABELS[window.__MMT_LOCALE] || UPSTREAM_LABELS['zh-CN'];
    }
  }
  function applyBrand() {
    if (!FJ.name) return;
    const nameEl = document.getElementById('developer-name');
    if (nameEl) nameEl.textContent = FJ.name;
    const av = document.getElementById('developer-avatar');
    if (av && FJ.avatar) { av.src = FJ.avatar; av.style.display = ''; }
    // 开发者主页链接移除:与"联系我们 → 个人网站"重复
    const link = document.getElementById('developer-link');
    if (link) link.style.setProperty('display', 'none');
    applyUpstreamCredit();
    const ver = document.getElementById('about-version');
    if (ver && FJ.version) ver.textContent = FJ.version;
    // 致谢与赞赏入口保持移除
    const credits = document.getElementById('credits-card');
    if (credits) credits.style.setProperty('display', 'none');
    // 赞助入口:显示 ForJiang 的微信/支付宝收款码弹窗(替换上游赞赏)
    const DONATE_ENTRY_LABELS = {
      'zh-CN': '赞助开发者（微信 / 支付宝）',
      'zh-TW': '贊助開發者（微信 / 支付寶）',
      en: 'Sponsor (WeChat / Alipay)',
      ja: '開発者を支援（WeChat / Alipay）',
    };
    const donate = document.getElementById('donate-entry');
    if (donate) {
      donate.textContent = DONATE_ENTRY_LABELS[locale] || DONATE_ENTRY_LABELS['zh-CN'];
      const row = donate.closest('.more-list-item');
      if (row) {
        row.style.setProperty('display', '');
        row.onclick = () => window.mmtFeatures && window.mmtFeatures.showDonateModal && window.mmtFeatures.showDonateModal();
      }
    }

    // 联系方式：填充 ForJiang 的（B站 / 个人网站 / 邮箱）
    const C = FJ.contact;
    const ct = document.getElementById('contact-title');
    if (ct) ct.style.setProperty('display', C ? '' : 'none');
    const CL = CONTACT_LABELS[locale] || CONTACT_LABELS['zh-CN'];
    const qqRow = document.getElementById('contact-qq');
    if (qqRow) {
      const row = qqRow.closest('.about-row');
      if (row) {
        if (C && C.bilibili) {
          row.style.setProperty('display', '');
          row.style.cursor = 'pointer';
          row.onclick = () => window.open(C.bilibili, '_blank', 'noopener,noreferrer');
          const lbl = document.getElementById('qq-label');
          if (lbl) lbl.textContent = CL.bili;
          qqRow.textContent = CL.biliValue;
        } else if (row) row.style.setProperty('display', 'none');
      }
    }
    const wx = document.getElementById('contact-wechat');
    if (wx) {
      if (C && C.site) {
        wx.href = C.site;
        wx.style.setProperty('display', '');
        const lbl = document.getElementById('wechat-label');
        if (lbl) lbl.textContent = CL.site;
        const val = wx.querySelector('.about-value');
        if (val) val.textContent = C.site.replace(/^https?:\/\//, '');
      } else wx.style.setProperty('display', 'none');
    }
    const em = document.getElementById('contact-email');
    if (em) {
      if (C && C.email) {
        em.href = 'mailto:' + C.email;
        em.style.setProperty('display', '');
        const val = document.getElementById('contact-email-value');
        if (val) val.textContent = C.email;
      } else em.style.setProperty('display', 'none');
    }
    renderContributors();
  }
  function wrapFill(name) {
    const orig = window[name];
    if (typeof orig !== 'function') return;
    window[name] = function () {
      const r = orig.apply(this, arguments);
      try { applyBrand(); } catch {}
      return r;
    };
  }
  function initBrand() {
    let wrappedAll = true;
    ['fillDeveloperInfo', 'fillAboutInfo', 'fillStaticTexts'].forEach((fn) => {
      if (typeof window[fn] === 'function') {
        if (!window[fn].__mmtBrandWrap) {
          wrapFill(fn);
          if (typeof window[fn] === 'function') window[fn].__mmtBrandWrap = true;
        }
      } else wrappedAll = false;
    });
    try { applyBrand(); } catch {}
    return wrappedAll && !!document.getElementById('mmt-upstream-credit');
  }
  function bootBrand() {
    if (initBrand()) return;
    let n = 0;
    const t = setInterval(() => {
      if (initBrand() || ++n >= 20) clearInterval(t);
    }, 300);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootBrand);
  else bootBrand();

  if (!LOCALES[locale]) {
    window.__mmtI18nReady = true;
    return;
  }

  const DICT = LOCALES[locale];
  document.addEventListener('DOMContentLoaded', () => {
    if (typeof window.T !== 'function') return;
    const origT = window.T;
    window.T = (key, vars, fallback) => {
      const mine = DICT[key];
      if (mine == null) return origT(key, vars, fallback);
      if (vars) {
        return String(mine).replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? vars[k] : m));
      }
      return mine;
    };
    try {
      if (typeof fillStaticTexts === 'function') fillStaticTexts();
      if (typeof renderContactList === 'function') renderContactList();
      if (typeof fillAboutInfo === 'function') fillAboutInfo();
    } catch {}
    document.title = 'MomoTalk - ' + window.T('docTitleSuffix', null, '自定义聊天');
    window.__mmtI18nReady = true;
  });
})();
