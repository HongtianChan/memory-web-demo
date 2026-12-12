/* Memory：prefs → storage → views → chat/speech → events → boot */
(function () {
  const app = document.getElementById("app");
  const player = document.getElementById("player");
  const live = document.getElementById("live");

  /* —— prefs & i18n —— */
  const PREFS_KEY = "fyp-pianke-prefs";
  const defaultPrefs = {
    name: "",
    theme: "dark",
    lang: "zh",
    shareLocation: true,
    localOnly: true,
    fontScale: "md",
    largeTargets: false,
    reduceMotion: false
  };

  function loadPrefs() {
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      if (!raw) return Object.assign({}, defaultPrefs);
      return Object.assign({}, defaultPrefs, JSON.parse(raw));
    } catch (error) {
      return Object.assign({}, defaultPrefs);
    }
  }

  const state = {
    screen: "home",
    activeId: null,
    revealed: false,
    playing: false,
    confirmDelete: false,
    message: "",
    draft: "",
    findQuery: "",
    findDate: "",
    chat: [],
    chatDraft: "",
    chatFocus: false,
    listening: false,
    listenMode: null,
    photoOpen: false,
    photoOpenId: null,
    listView: "timeline",
    deckIndex: 0,
    calMonth: "",
    railOpen: true,
    settingsOpen: false,
    settingsEnter: false,
    settingsTab: "account",
    docFocus: false,
    sync: "idle",
    deleteId: null,
    oneTapStatus: "idle",
    oneTapNote: "",
    prefs: loadPrefs()
  };

  function savePrefs() {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(state.prefs));
    } catch (error) {}
  }

  function applyTheme() {
    const theme = state.prefs.theme === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.style.colorScheme = theme;
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.setAttribute("content", theme);
  }

  function applyA11y() {
    const scale = state.prefs.fontScale === "lg" || state.prefs.fontScale === "xl"
      ? state.prefs.fontScale
      : "md";
    document.documentElement.setAttribute("data-font", scale);
    document.documentElement.classList.toggle("large-targets", !!state.prefs.largeTargets);
    document.documentElement.classList.toggle("reduce-motion", !!state.prefs.reduceMotion);
  }

  const STRINGS = {
    zh: {
      today: "今天",
      chat: "对话",
      find: "查找",
      settings: "设置",
      memory: "Memory",
      chatHello: "可以问「最近怎么样」「总结一下」，或随便提一件事。",
      chatEmpty: "今天遇到了什么事情，记下来吧。",
      chatPlace: "提问、总结，或点麦克风…",
      chatRecent: "最近",
      chatFoundOne: "有这一条。",
      chatFoundMany: "有这几条。",
      chatNone: "我在现有记录里没找到相关内容。",
      chatHelp: "我可以：在本机检索记录后回答或总结，按词／标签／地点查找，找某一天，或统计条数。不经过外网模型。",
      chatNoData: "还没有记录。先记下一条，我才能回答。",
      listen: "语音输入",
      listening: "正在听…",
      stopListen: "停止听写",
      speechUnsupported: "这里用不了语音输入。",
      speechDenied: "没有麦克风权限。",
      voiceSaved: "已记下，文字和录音都留着。",
      voiceAudioOnly: "已记下这段声音。",
      voiceTooShort: "声音太短，没保存。",
      account: "账号",
      appearance: "外观",
      privacy: "隐私",
      language: "语言",
      theme: "主题",
      themeDark: "深色",
      themeLight: "浅色",
      displayName: "显示名称",
      save: "保存",
      close: "关闭",
      back: "返回",
      toggleRail: "收起侧栏",
      openRail: "打开侧栏",
      localOnly: "内容只留在本机",
      shareLocation: "提取地理位置",
      clearAll: "清空本机内容",
      cleared: "已清空",
      timeline: "时间线",
      media: "版图",
      calendar: "日历",
      addEntry: "记下一条",
      focusMode: "专注模式",
      exitFocus: "退出专注",
      syncIdle: "已同步",
      syncing: "正在同步",
      nameHint: "怎么称呼你",
      langZh: "中文",
      langEn: "English",
      accountHint: "账号信息只存在这台浏览器里。",
      deleteTitle: "删掉这条记忆？",
      deleteCancel: "先不删",
      deleteConfirm: "删掉",
      thinkToday: "今天想一想",
      writeThis: "记下",
      tags: "标签",
      tagPlace: "加标签，回车确认",
      removeTag: "去掉标签",
      placeLabel: "地点",
      placePlace: "地点名称",
      placeSaved: "地点已更新",
      placeHint: "可手改地名",
      takenAt: "拍摄",
      savedAt: "记下",
      tagAdded: "已加标签",
      autoTagged: "已按照片加上标签",
      mediaMeta: "媒体信息",
      fontScale: "字号",
      fontMd: "标准",
      fontLg: "较大",
      fontXl: "更大",
      largeTargets: "更大按钮与点击区",
      reduceMotion: "减少动画",
      a11yHint: "适合长时间阅读或视力需要。",
      removeMedia: "移除附件",
      mediaAdded: "已放入附件",
      mediaLimit: "一条最多 12 个附件。",
      chatRagLead: "根据本机检索到的记录：",
      chatRagOne: "根据这一条记录：",
      record: "录音",
      recordStart: "点一下开始",
      recordStop: "点一下停止",
      recordIdleTop: "点一下",
      recordIdleBottom: "开始",
      recordBusyTop: "录音中",
      recordBusyBottom: "点一下停",
      recordDenied: "麦克风被拒绝了。请到「设置」里允许 Safari 使用麦克风，再点一次。",
      recordUnsupported: "这个浏览器录不了。",
      recordSaveFail: "没保存下来。"
    },
    en: {
      today: "Today",
      chat: "Chat",
      find: "Search",
      settings: "Settings",
      memory: "Memory",
      chatHello: "Ask “how’s it going”, “summarize”, or name something you wrote.",
      chatEmpty: "What happened today? Write it down.",
      chatPlace: "Ask, summarize, or tap the mic…",
      chatRecent: "Recent",
      chatFoundOne: "Here’s one.",
      chatFoundMany: "Here are a few.",
      chatNone: "I couldn’t find that in your entries.",
      chatHelp: "I retrieve entries on-device, then answer or summarize by word, tag, or place—no cloud model.",
      chatNoData: "No entries yet. Save one first, then ask me.",
      listen: "Voice input",
      listening: "Listening…",
      stopListen: "Stop listening",
      speechUnsupported: "Voice input isn’t available here.",
      speechDenied: "Microphone permission was denied.",
      voiceSaved: "Saved—text and audio kept.",
      voiceAudioOnly: "Saved the voice note.",
      voiceTooShort: "That clip was too short to keep.",
      account: "Account",
      appearance: "Appearance",
      privacy: "Privacy",
      language: "Language",
      theme: "Theme",
      themeDark: "Dark",
      themeLight: "Light",
      displayName: "Display name",
      save: "Save",
      close: "Close",
      back: "Back",
      toggleRail: "Hide sidebar",
      openRail: "Show sidebar",
      localOnly: "Keep everything on this device",
      shareLocation: "Extract location",
      clearAll: "Clear local data",
      cleared: "Cleared",
      timeline: "Timeline",
      media: "Media",
      calendar: "Calendar",
      addEntry: "New entry",
      focusMode: "Focus Mode",
      exitFocus: "Exit Focus Mode",
      syncIdle: "Up to date",
      syncing: "Syncing",
      nameHint: "Your name",
      langZh: "中文",
      langEn: "English",
      accountHint: "Account details stay in this browser only.",
      deleteTitle: "Delete this memory?",
      deleteCancel: "Keep it",
      deleteConfirm: "Delete",
      thinkToday: "A thought for today",
      writeThis: "Write",
      tags: "Tags",
      tagPlace: "Add a tag, press Enter",
      removeTag: "Remove tag",
      placeLabel: "Place",
      placePlace: "Place name (editable)",
      placeSaved: "Place updated",
      placeHint: "Edit the place name; the map stays if coordinates exist.",
      takenAt: "Taken",
      savedAt: "Saved",
      tagAdded: "Tag added",
      autoTagged: "Tagged from the photo",
      mediaMeta: "Media info",
      fontScale: "Text size",
      fontMd: "Standard",
      fontLg: "Large",
      fontXl: "Extra large",
      largeTargets: "Larger buttons and tap targets",
      reduceMotion: "Reduce motion",
      a11yHint: "Helps with reading comfort and motor ease.",
      removeMedia: "Remove attachment",
      mediaAdded: "Attachment added",
      mediaLimit: "Up to 12 attachments per entry.",
      chatRagLead: "Based on entries retrieved on-device:",
      chatRagOne: "Based on this entry:",
      record: "Record",
      recordStart: "Tap to start",
      recordStop: "Tap to stop",
      recordIdleTop: "Tap to",
      recordIdleBottom: "Start",
      recordBusyTop: "Recording",
      recordBusyBottom: "Tap to stop",
      recordDenied: "The microphone was blocked. Allow Safari to use it in Settings, then tap again.",
      recordUnsupported: "This browser can’t record.",
      recordSaveFail: "Couldn’t save that recording."
    }
  };

  function t(key) {
    const pack = STRINGS[state.prefs.lang === "en" ? "en" : "zh"];
    return pack[key] || STRINGS.zh[key] || key;
  }

  applyTheme();
  applyA11y();

  /* —— storage —— */
  let db;
  let memories = [];
  const urls = new Map();

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function say(text) {
    live.textContent = "";
    window.setTimeout(function () {
      live.textContent = text;
    }, 30);
  }

  function formatWhen(iso) {
    const date = new Date(iso);
    const start = function (value) {
      return new Date(value.getFullYear(), value.getMonth(), value.getDate());
    };
    const diff = Math.round((start(new Date()) - start(date)) / 86400000);
    const md = date.getMonth() + 1 + "月" + date.getDate() + "日";
    if (diff === 0) return "今天 · " + md;
    if (diff === 1) return "昨天 · " + md;
    return md;
  }

  function formatDetailWhen(iso) {
    const date = new Date(iso);
    if (state.prefs.lang === "en") {
      return date.toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit"
      });
    }
    const h = date.getHours();
    const m = String(date.getMinutes()).padStart(2, "0");
    const ampm = h < 12 ? "上午" : "下午";
    const hour12 = h % 12 || 12;
    return (date.getMonth() + 1) + "月" + date.getDate() + "日，" + date.getFullYear() +
      " · " + ampm + " " + hour12 + ":" + m;
  }

  function stripHtml(html) {
    const node = document.createElement("div");
    node.innerHTML = String(html || "");
    return String(node.textContent || "").replace(/\s+/g, " ").trim();
  }

  function localDateInput(iso) {
    const date = new Date(iso);
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return date.getFullYear() + "-" + month + "-" + day;
  }

  /* Shared media meta shape for HCI ↔ media module exchange (local fields only). */
  function normalizeTags(value) {
    const list = Array.isArray(value) ? value : [];
    const seen = {};
    const out = [];
    list.forEach(function (item) {
      const tag = String(item || "").trim().replace(/\s+/g, " ");
      if (!tag) return;
      const key = tag.toLowerCase();
      if (seen[key]) return;
      seen[key] = true;
      out.push(tag.slice(0, 32));
    });
    return out.slice(0, 24);
  }

  function normalizePlace(place) {
    if (!place || typeof place !== "object") return null;
    const lat = typeof place.lat === "number" && isFinite(place.lat) ? place.lat : null;
    const lng = typeof place.lng === "number" && isFinite(place.lng) ? place.lng : null;
    const address = String(place.address || "").trim();
    if (lat == null && lng == null && !address) return null;
    const source = place.source === "exif" || place.source === "device" || place.source === "user"
      ? place.source
      : (address && place.corrected ? "user" : lat != null ? "exif" : "user");
    return {
      lat: lat,
      lng: lng,
      address: address,
      source: source,
      corrected: !!place.corrected
    };
  }

  function normalizeAttachments(list) {
    if (!Array.isArray(list)) return [];
    return list.filter(function (item) {
      return item && item.blob && (item.kind === "photo" || item.kind === "video");
    }).map(function (item) {
      return {
        id: item.id || crypto.randomUUID(),
        kind: item.kind,
        blob: item.blob,
        name: item.name || (item.blob && item.blob.name) || "",
        takenAt: item.takenAt || null
      };
    }).slice(0, 12);
  }

  function syncLegacyMedia(memory) {
    const attachments = normalizeAttachments(memory.attachments);
    memory.attachments = attachments;
    const firstPhoto = attachments.find(function (item) { return item.kind === "photo"; });
    const firstVideo = attachments.find(function (item) { return item.kind === "video"; });
    memory.photo = firstPhoto ? firstPhoto.blob : null;
    memory.video = firstVideo ? firstVideo.blob : null;
    return memory;
  }

  function ensureMemoryShape(memory) {
    if (!memory || typeof memory !== "object") return memory;
    memory.tags = normalizeTags(memory.tags);
    memory.place = normalizePlace(memory.place);
    memory.autoTagged = !!memory.autoTagged;
    if (memory.takenAt) {
      const taken = new Date(memory.takenAt);
      memory.takenAt = isNaN(taken.getTime()) ? null : taken.toISOString();
    } else {
      memory.takenAt = null;
    }
    let attachments = normalizeAttachments(memory.attachments);
    if (!attachments.length) {
      if (memory.photo) {
        attachments.push({
          id: crypto.randomUUID(),
          kind: "photo",
          blob: memory.photo,
          name: memory.photo.name || "",
          takenAt: memory.takenAt || null
        });
      }
      if (memory.video) {
        attachments.push({
          id: crypto.randomUUID(),
          kind: "video",
          blob: memory.video,
          name: memory.video.name || "",
          takenAt: null
        });
      }
    }
    memory.attachments = attachments;
    syncLegacyMedia(memory);
    return memory;
  }

  function memoryAttachments(memory) {
    return ensureMemoryShape(memory).attachments || [];
  }

  function findAttachment(memory, id) {
    return memoryAttachments(memory).find(function (item) { return item.id === id; }) || null;
  }

  function exchangeMediaMeta(memory) {
    const item = ensureMemoryShape(memory) || {};
    const attachments = memoryAttachments(item);
    return {
      id: item.id || null,
      createdAt: item.createdAt || null,
      takenAt: item.takenAt || null,
      tags: normalizeTags(item.tags),
      place: normalizePlace(item.place),
      media: {
        hasPhoto: attachments.some(function (row) { return row.kind === "photo"; }),
        hasVideo: attachments.some(function (row) { return row.kind === "video"; }),
        hasAudio: !!item.audio,
        count: attachments.length,
        items: attachments.map(function (row) {
          return { id: row.id, kind: row.kind, name: row.name || null, takenAt: row.takenAt || null };
        })
      }
    };
  }

  function mediaPlain(memory) {
    const attachments = memoryAttachments(memory);
    const photos = attachments.filter(function (item) { return item.kind === "photo"; }).length;
    const videos = attachments.filter(function (item) { return item.kind === "video"; }).length;
    const en = state.prefs.lang === "en";
    const parts = [];
    if (photos === 1) parts.push(en ? "1 photo" : "一张照片");
    else if (photos > 1) parts.push(en ? photos + " photos" : photos + " 张照片");
    if (videos === 1) parts.push(en ? "1 video" : "一段视频");
    else if (videos > 1) parts.push(en ? videos + " videos" : videos + " 段视频");
    if (!parts.length && memory.audio) parts.push(en ? "a voice note" : "一段声音");
    return parts.join(en ? ", " : "，");
  }

  function isImageFile(file) {
    if (!file) return false;
    if (file.type && file.type.indexOf("image/") === 0) return true;
    return /\.(jpe?g|png|gif|webp|heic|heif|bmp|tiff?)$/i.test(file.name || "");
  }

  function revokeMemoryUrls(id) {
    Array.from(urls.keys()).forEach(function (key) {
      if (key === id || String(key).indexOf(id + ":") === 0) {
        const prev = urls.get(key);
        if (prev) URL.revokeObjectURL(prev.url);
        urls.delete(key);
      }
    });
  }

  function memoryHaystack(memory) {
    const item = ensureMemoryShape(memory) || {};
    return [
      memoryPrompt(item),
      stripHtml(item.text),
      stripHtml(item.note),
      mediaPlain(item),
      (item.tags || []).join(" "),
      item.place && item.place.address,
      item.takenAt && formatWhen(item.takenAt),
      item.takenAt && formatDetailWhen(item.takenAt),
      formatWhen(item.createdAt),
      formatDetailWhen(item.createdAt)
    ].filter(Boolean).join("\n");
  }

  function openDb() {
    try { indexedDB.deleteDatabase("fyp-memory-demo"); } catch (error) {}
    return new Promise(function (resolve, reject) {
      const request = indexedDB.open("fyp-pianke", 1);
      request.onupgradeneeded = function () {
        request.result.createObjectStore("memories", { keyPath: "id" });
      };
      request.onsuccess = function () { resolve(request.result); };
      request.onerror = function () { reject(request.error); };
    });
  }

  function getAll() {
    return new Promise(function (resolve, reject) {
      const request = db.transaction("memories", "readonly").objectStore("memories").getAll();
      request.onsuccess = function () { resolve(request.result); };
      request.onerror = function () { reject(request.error); };
    });
  }

  let syncTimer = 0;

  function paintSyncIcon() {
    const btn = app.querySelector(".rail-sync");
    if (!btn) return;
    const syncing = state.sync === "syncing";
    btn.classList.toggle("is-syncing", syncing);
    btn.setAttribute("aria-label", syncing ? t("syncing") : t("syncIdle"));
    btn.innerHTML = syncing ? ICONS.cloudSync : ICONS.cloudOk;
  }

  function bumpSync() {
    state.sync = "syncing";
    paintSyncIcon();
    window.clearTimeout(syncTimer);
    syncTimer = window.setTimeout(function () {
      state.sync = "idle";
      paintSyncIcon();
    }, 1100);
  }

  function putRecord(record) {
    ensureMemoryShape(record);
    bumpSync();
    return new Promise(function (resolve, reject) {
      const tx = db.transaction("memories", "readwrite");
      const request = tx.objectStore("memories").put(record);
      request.onsuccess = function () { resolve(); };
      request.onerror = function () { reject(request.error); };
    });
  }

  function deleteRecord(id) {
    bumpSync();
    return new Promise(function (resolve, reject) {
      const tx = db.transaction("memories", "readwrite");
      const request = tx.objectStore("memories").delete(id);
      request.onsuccess = function () { resolve(); };
      request.onerror = function () { reject(request.error); };
    });
  }

  async function refresh() {
    memories = (await getAll()).map(ensureMemoryShape);
    memories.sort(function (a, b) { return b.createdAt.localeCompare(a.createdAt); });
  }

  function urlFor(id, blob) {
    const prev = urls.get(id);
    if (prev && prev.blob === blob) return prev.url;
    if (prev) URL.revokeObjectURL(prev.url);
    const url = URL.createObjectURL(blob);
    urls.set(id, { blob: blob, url: url });
    return url;
  }

  function current() {
    return memories.find(function (item) { return item.id === state.activeId; }) || memories[0] || null;
  }

  function pause() {
    player.pause();
    state.playing = false;
  }

  function messageHtml() {
    if (!state.message) return "";
    return '<p class="message">' + esc(state.message) + "</p>";
  }

  /* —— views —— */
  const ICONS = {
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z"/></svg>',
    find: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6"/><path d="m20 20-3.5-3.5"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6 9 12l6 6"/></svg>',
    trash: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16"/><path d="M9 7V5h6v2"/><path d="M7 7l1 13h8l1-13"/><path d="M10 11v6M14 11v6"/></svg>',
    write: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L18 10l-4-4L4 16z"/><path d="m13 7 4 4"/></svg>',
    mic: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
    photo: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="14" rx="2"/><circle cx="9" cy="10" r="1.4"/><path d="m4 16 4.2-3.2L12 15l3.2-3.2L20 16"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    chat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 6h14v9H9l-4 3z"/></svg>',
    send: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    timeline: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6h12M8 12h12M8 18h12"/><path d="M5 6h.01M5 12h.01M5 18h.01"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/></svg>',
    sidebar: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/></svg>',
    settings: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    attach: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 12.5V8.2a4 4 0 0 1 8 0v7.3a2.7 2.7 0 0 1-5.4 0V9.1"/></svg>',
    video: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="14" height="12" rx="2"/><path d="m17 10 4-2v8l-4-2z"/></svg>',
    type: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7V5h14v2"/><path d="M12 5v14"/><path d="M9 19h6"/></svg>',
    bold: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h7a3.5 3.5 0 0 1 0 7H7z"/><path d="M7 12h8a3.5 3.5 0 0 1 0 7H7z"/></svg>',
    list: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 7h11M9 12h11M9 17h11"/><path d="M5 7h.01M5 12h.01M5 17h.01"/></svg>',
    quote: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 8h4v5H9l2 3H7l-1-3V8z"/><path d="M14 8h4v5h-3l2 3h-4l-1-3V8z"/></svg>',
    table: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="14" rx="1"/><path d="M4 10h16M4 15h16M10 5v14M14 5v14"/></svg>',
    focus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/></svg>',
    cloudOk: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.2 17.5h9.3a3.7 3.7 0 0 0 .4-7.4 5.2 5.2 0 0 0-10 1.6A3.3 3.3 0 0 0 7.2 17.5z"/><path d="m9.4 12.8 1.7 1.7 3.3-3.4"/></svg>',
    cloudSync: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.2 17.5h9.3a3.7 3.7 0 0 0 .4-7.4 5.2 5.2 0 0 0-10 1.6A3.3 3.3 0 0 0 7.2 17.5z"/><g class="sync-spin"><path d="M12 8.2a3.2 3.2 0 0 1 3 2"/><path d="m14.6 8.6.6 1.8 1.8-.5"/><path d="M12 14.2a3.2 3.2 0 0 1-3-2"/><path d="m9.4 13.8-.6-1.8-1.8.5"/></g></svg>'
  };

  function toolBtn(action, label, name) {
    return '<button type="button" class="tool-btn" data-action="' + action + '" data-fmt="1" aria-label="' + esc(label) + '">' +
      ICONS[name] + "</button>";
  }

  function iconButton(action, label, name, pressed, caption) {
    const on = pressed ? " is-on" : "";
    const aria = pressed ? ' aria-pressed="true"' : "";
    const cap = caption ? '<span class="kind-caption">' + esc(caption) + "</span>" : "";
    return '<button type="button" class="icon-btn' + on + '" data-action="' + action + '" aria-label="' + esc(label) + '"' + aria + ">" +
      ICONS[name] + cap + "</button>";
  }

  function memoryKind(memory) {
    const attachments = memoryAttachments(memory);
    if (attachments.some(function (item) { return item.kind === "video"; })) return "video";
    if (attachments.some(function (item) { return item.kind === "photo"; })) return "photo";
    if (memory.audio) return "voice";
    return "text";
  }

  function isVideoFile(file) {
    if (!file) return false;
    if (file.type && file.type.indexOf("video/") === 0) return true;
    return /\.(mp4|webm|mov|m4v)$/i.test(file.name || "");
  }

  function mediaGalleryHtml(memory) {
    const attachments = memoryAttachments(memory);
    if (!attachments.length) return "";
    const many = attachments.length > 1 ? " is-many" : "";
    const items = attachments.map(function (item) {
      if (item.kind === "video") {
        const label = (state.prefs.lang === "en" ? "Video · " : "视频 · ") + formatWhen(memory.createdAt);
        const play = attachments.length === 1 ? " autoplay" : "";
        return '<div class="media-item media-item-video" data-media-id="' + esc(item.id) + '">' +
          '<video class="video video-detail" controls muted defaultMuted' + play +
          ' playsinline preload="metadata" src="' +
          urlFor(memory.id + ":att:" + item.id, item.blob) + '" aria-label="' + esc(label) + '"></video>' +
          '<button type="button" class="media-remove" data-action="remove-media" data-media-id="' +
          esc(item.id) + '" aria-label="' + esc(t("removeMedia")) + '">' + ICONS.close + "</button></div>";
      }
      const alt = (state.prefs.lang === "en" ? "Open photo, " : "看大图，") +
        formatWhen(item.takenAt || memory.createdAt);
      return '<div class="media-item" data-media-id="' + esc(item.id) + '">' +
        '<button type="button" class="photo-open" data-action="open-photo" data-media-id="' + esc(item.id) +
        '" aria-label="' + esc(alt) + '">' +
        '<img class="photo" alt="" src="' + urlFor(memory.id + ":att:" + item.id, item.blob) + '">' +
        "</button>" +
        '<button type="button" class="media-remove" data-action="remove-media" data-media-id="' +
        esc(item.id) + '" aria-label="' + esc(t("removeMedia")) + '">' + ICONS.close + "</button></div>";
    }).join("");
    return '<div class="doc-media media-gallery' + many + '">' + items + "</div>";
  }

  function photoFullHtml() {
    const memory = current();
    if (!state.photoOpen || state.screen !== "revisit" || !memory) return "";
    const item = findAttachment(memory, state.photoOpenId) ||
      memoryAttachments(memory).find(function (row) { return row.kind === "photo"; });
    if (!item || item.kind !== "photo") return "";
    const alt = (state.prefs.lang === "en" ? "Photo from " : "照片 · ") +
      formatWhen(item.takenAt || memory.createdAt);
    return '<div class="photo-full" id="photo-full" data-action="close-photo" role="dialog" aria-modal="true" aria-label="大图">' +
      '<button type="button" class="icon-btn photo-full-close" data-action="close-photo" aria-label="收起照片">' +
      ICONS.close + "</button>" +
      '<img class="photo-full-img" alt="' + esc(alt) + '" src="' +
      urlFor(memory.id + ":att:" + item.id, item.blob) + '">' +
      "</div>";
  }

  function primaryLabel(memory) {
    if (state.playing) return "停";
    if (state.revealed) return "再听";
    return "听";
  }

  function memoryBodyHtml(memory) {
    let raw = memory.text || "";
    if (!raw && memory.note) raw = memory.note;
    if (!raw) return "";
    if (/<[a-z][\s\S]*>/i.test(raw)) return raw;
    return esc(raw).replace(/\n/g, "<br>");
  }

  function docEditorHtml(memory) {
    const plain = stripHtml(memory.text || memory.note || "");
    if (memory.audio && !plain && !state.revealed) return "";
    const placeholder = state.prefs.lang === "en" ? "Write something…" : "写点什么…";
    const body = memoryBodyHtml(memory);
    const empty = !stripHtml(body);
    const size = memory.fontSize === "sm" || memory.fontSize === "lg" ? memory.fontSize : "md";
    return '<div class="doc-editor size-' + size + (empty ? " is-empty" : "") + '"' +
      ' id="sentence" contenteditable="true" role="textbox" aria-multiline="true" spellcheck="true"' +
      ' data-field="text" data-id="' + esc(memory.id) + '"' +
      ' data-placeholder="' + esc(placeholder) + '">' + body + "</div>";
  }

  function confirmDeleteHtml() {
    if (!state.confirmDelete) return "";
    return '<div class="confirm-layer" role="presentation">' +
      '<button type="button" class="confirm-backdrop" data-action="cancel-delete" aria-label="' +
        esc(t("deleteCancel")) + '"></button>' +
      '<div class="confirm-modal" role="dialog" aria-modal="true" aria-labelledby="confirm-delete-title">' +
      '<h2 id="confirm-delete-title">' + esc(t("deleteTitle")) + "</h2>" +
      '<div class="confirm-actions">' +
      '<button type="button" class="secondary" data-action="cancel-delete">' + esc(t("deleteCancel")) + "</button>" +
      '<button type="button" class="primary confirm-danger" data-action="confirm-delete">' +
        esc(t("deleteConfirm")) + "</button>" +
      "</div></div></div>";
  }

  let bodySaveTimer = 0;

  function editablePlain(el) {
    return String(el.innerText || "").replace(/\u00a0/g, " ").replace(/\n+$/, "");
  }

  function normalizeEditorHtml(el) {
    if (!stripHtml(el.innerHTML)) {
      el.innerHTML = "";
      return "";
    }
    return el.innerHTML.replace(/\u00a0/g, " ");
  }

  function patchEntryTitle(memory) {
    const title = app.querySelector('.entry[data-id="' + memory.id + '"] .entry-title');
    if (title) title.textContent = snippet(memory) || formatWhen(memory.createdAt);
  }

  function saveEditableField(el) {
    const id = el.dataset.id;
    const field = el.dataset.field;
    if (!id || field !== "text") return;
    const memory = memories.find(function (item) { return item.id === id; });
    if (!memory) return;
    const next = el.classList.contains("doc-editor")
      ? normalizeEditorHtml(el)
      : editablePlain(el);
    if (!stripHtml(next) && !next) {
      el.innerHTML = "";
      el.classList.add("is-empty");
    } else {
      el.classList.remove("is-empty");
    }
    if ((memory[field] || "") === next) return;
    memory[field] = next;
    putRecord(memory).then(refresh).then(function () {
      patchEntryTitle(memory);
    });
  }

  function scheduleEditableSave(el) {
    window.clearTimeout(bodySaveTimer);
    bodySaveTimer = window.setTimeout(function () {
      saveEditableField(el);
    }, 450);
  }

  function flushEditorToMemory(memory) {
    const ed = document.getElementById("sentence");
    if (!ed || !memory || ed.dataset.id !== memory.id) return;
    window.clearTimeout(bodySaveTimer);
    const next = ed.classList.contains("doc-editor")
      ? normalizeEditorHtml(ed)
      : editablePlain(ed);
    memory.text = next;
  }

  function withDocEditor(fn) {
    const ed = document.getElementById("sentence");
    if (!ed) return;
    ed.focus();
    fn(ed);
    ed.classList.toggle("is-empty", !stripHtml(ed.innerHTML));
    scheduleEditableSave(ed);
  }

  function docToolbarHtml() {
    const micOn = state.listening && state.listenMode === "doc";
    const micLabel = micOn ? t("stopListen") : t("listen");
    return '<div class="doc-toolbar" role="toolbar" aria-label="编辑">' +
      '<label class="tool-btn" aria-label="' + esc(state.prefs.lang === "en" ? "Add photo or video" : "添加照片或视频") +
        '" title="' + esc(state.prefs.lang === "en" ? "Add photo or video" : "添加照片或视频") + '">' +
      ICONS.attach +
      '<input type="file" accept="image/jpeg,image/png,image/heic,image/heif,image/webp,.jpg,.jpeg,.png,.heic,.heif,.webp,video/mp4,video/webm,video/quicktime,video/*" data-action="attach-media" multiple hidden></label>' +
      '<button type="button" class="tool-btn' + (micOn ? " is-on" : "") +
        '" data-action="toggle-doc-listen" aria-label="' + esc(micLabel) + '" title="' + esc(micLabel) + '"' +
        ' aria-pressed="' + (micOn ? "true" : "false") + '">' + ICONS.mic + "</button>" +
      toolBtn("fmt-size", "字号", "type") +
      toolBtn("fmt-bold", "粗体", "bold") +
      toolBtn("fmt-list", "列表", "list") +
      toolBtn("fmt-quote", "引用", "quote") +
      toolBtn("fmt-table", "表格", "table") +
      "</div>";
  }

  function isSameLocalDay(iso, now) {
    const date = new Date(iso);
    return date.getFullYear() === now.getFullYear()
      && date.getMonth() === now.getMonth()
      && date.getDate() === now.getDate();
  }

  function dateKey(value) {
    const date = value instanceof Date ? value : new Date(value);
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return date.getFullYear() + "-" + month + "-" + day;
  }


  const PROMPTS = [
    { zh: "今天有哪一件事，你想留下来？", en: "What happened today that you’d like to keep?" },
    { zh: "最近一次让你觉得安心的时刻是什么？", en: "When did you last feel at ease?" },
    { zh: "有谁是你今天忽然想起的？", en: "Who came to mind today?" },
    { zh: "今天吃的东西里，哪一口还记得？", en: "What taste from today do you still remember?" },
    { zh: "窗外现在是什么样子？", en: "What does it look like outside the window right now?" },
    { zh: "最近一次走路，路上有什么？", en: "What did you notice on your last walk?" },
    { zh: "有没有一张你想再看一眼的脸？", en: "Is there a face you’d like to see again?" },
    { zh: "哪一件旧物你还留着？", en: "What old thing do you still keep?" },
    { zh: "今天的光线让你想起什么？", en: "What does today’s light remind you of?" },
    { zh: "有没有一句你今天想对谁说的话？", en: "Is there something you wanted to say to someone today?" },
    { zh: "最近一次笑出声，是因为什么？", en: "What last made you laugh out loud?" },
    { zh: "家里哪个角落你最常待？", en: "Which corner of home do you linger in most?" },
    { zh: "你还记得第一次来这个地方吗？", en: "Do you remember the first time you came here?" },
    { zh: "今天有没有听到一句特别的话？", en: "Did you hear something that stayed with you today?" },
    { zh: "哪一道你常做的菜，是跟谁学的？", en: "Who taught you a dish you still cook?" },
    { zh: "最近一次和人一起吃饭，是什么时候？", en: "When did you last eat with someone?" },
    { zh: "天气像今天这样的时候，你通常会做什么？", en: "What do you usually do when the weather is like this?" },
    { zh: "有没有一首你会跟着哼的歌？", en: "Is there a song you still hum?" },
    { zh: "你希望明天醒来先看到什么？", en: "What would you like to see first tomorrow?" },
    { zh: "哪件衣服你还想再穿一次？", en: "Is there something you’d like to wear again?" },
    { zh: "今天有没有停下来看了看天？", en: "Did you stop to look at the sky today?" },
    { zh: "有谁的声音，你最近很想再听见？", en: "Whose voice have you been missing?" },
    { zh: "你保存的一张旧照片里，当时在做什么？", en: "In an old photo you kept, what were you doing?" },
    { zh: "最近一次出门，你注意到了什么？", en: "What did you notice the last time you went out?" },
    { zh: "小时候的一条街，你还记得吗？", en: "Do you still remember a street from childhood?" },
    { zh: "今天有没有一件事，做得比预想的慢，但很好？", en: "Did something take longer than planned today, and turn out well?" },
    { zh: "你喜欢把什么留在手边？", en: "What do you like to keep close at hand?" },
    { zh: "最近一次让你觉得被照顾，是什么时候？", en: "When did you last feel looked after?" },
    { zh: "如果现在给远方的人捎一句，你会说什么？", en: "If you could send a line to someone far away, what would it be?" },
    { zh: "今天最安静的一会儿，发生了什么？", en: "What happened in the quietest part of today?" },
    { zh: "有没有一个季节，总是把你带回去？", en: "Is there a season that always takes you back?" }
  ];

  function todayPromptIndex() {
    const key = dateKey(new Date());
    let n = 0;
    for (let i = 0; i < key.length; i += 1) n = (n * 33 + key.charCodeAt(i)) >>> 0;
    return n % PROMPTS.length;
  }

  function promptText(index) {
    const item = PROMPTS[index];
    if (!item) return "";
    return state.prefs.lang === "en" ? item.en : item.zh;
  }

  function memoryPrompt(memory) {
    if (typeof memory.promptIndex === "number" && PROMPTS[memory.promptIndex]) {
      return promptText(memory.promptIndex);
    }
    return memory.prompt || "";
  }

  function todayPrompt() {
    return promptText(todayPromptIndex());
  }

  function promptCardHtml() {
    return '<button type="button" class="prompt-card" data-action="answer-prompt">' +
      '<span class="prompt-label">' + esc(t("thinkToday")) + "</span>" +
      '<span class="prompt-text">' + esc(todayPrompt()) + "</span>" +
      '<span class="prompt-go">' + esc(t("writeThis")) + "</span></button>";
  }

  function formatTime(iso) {
    const date = new Date(iso);
    const hour = date.getHours();
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const period = hour < 12 ? "上午" : "下午";
    const hour12 = hour % 12 || 12;
    return period + hour12 + ":" + minutes;
  }

  function firstSentence(text) {
    const raw = String(text || "").trim().replace(/\s+/g, " ");
    if (!raw) return "";
    const cut = raw.search(/[。！？!?]/);
    const piece = cut === -1 ? raw : raw.slice(0, cut);
    return piece.length > 16 ? piece.slice(0, 16) : piece;
  }

  function placeName(memory) {
    return memory.place && memory.place.address ? memory.place.address : "";
  }

  function shortPlace(address) {
    if (!address) return "";
    const part = address.split(/[，,、]/)[0].trim();
    return part.length > 12 ? part.slice(0, 12) : part;
  }

  function boardTitle(items) {
    if (!items.length) return "";
    const now = new Date();
    const allToday = items.every(function (memory) {
      return isSameLocalDay(memory.createdAt, now);
    });
    const places = items.map(placeName).filter(Boolean);
    const sharedPlace = places.length === items.length && places.every(function (item) {
      return item === places[0];
    });
    if (items.length === 1) {
      const memory = items[0];
      const sentence = firstSentence(stripHtml(memory.text || memory.note || ""));
      const place = shortPlace(placeName(memory));
      if (sentence && place) return sentence + " · " + place;
      if (sentence) return sentence;
      if (place) return place;
      return formatWhen(memory.createdAt).replace(/^今天 · /, "今天");
    }
    if (allToday && sharedPlace) return "今天，" + shortPlace(places[0]);
    if (sharedPlace) return shortPlace(places[0]);
    if (allToday) return "今天";
    const newest = new Date(items[0].createdAt);
    const oldest = new Date(items[items.length - 1].createdAt);
    const newestLabel = (newest.getMonth() + 1) + "月" + newest.getDate() + "日";
    const oldestLabel = (oldest.getMonth() + 1) + "月" + oldest.getDate() + "日";
    if (oldestLabel === newestLabel) return oldestLabel;
    return oldestLabel + "到" + newestLabel;
  }

  function memoryStats() {
    const photos = memories.filter(function (memory) {
      return memoryAttachments(memory).length > 0;
    }).length;
    const days = {};
    memories.forEach(function (memory) {
      days[dateKey(memory.createdAt)] = true;
    });
    const keys = Object.keys(days).sort();
    let streak = 0;
    const cursor = new Date();
    if (!days[dateKey(cursor)]) cursor.setDate(cursor.getDate() - 1);
    while (days[dateKey(cursor)]) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return {
      entries: memories.length,
      photos: photos,
      days: keys.length,
      streak: streak
    };
  }

  function tileClass(memory, index) {
    const kind = memoryKind(memory);
    if (kind === "photo" || kind === "video") {
      if (index % 7 === 0) return "tile tile-hero";
      if (index % 5 === 2) return "tile tile-tall";
      if (index % 4 === 1) return "tile tile-wide";
      return "tile tile-photo";
    }
    if (kind === "voice") return "tile tile-voice";
    return "tile tile-text";
  }

  function beadThumb(memory) {
    const attachments = memoryAttachments(memory);
    const count = attachments.length;
    const badge = count > 1 ? '<span class="tile-count">' + count + "</span>" : "";
    const photo = attachments.find(function (item) { return item.kind === "photo"; }) || null;
    const video = attachments.find(function (item) { return item.kind === "video"; }) || null;
    if (photo) {
      return '<img alt="" src="' + urlFor(memory.id + ":att:" + photo.id, photo.blob) + '">' + badge;
    }
    if (video) {
      return '<span class="bead-video">' +
        '<video class="video-preview" muted defaultMuted autoplay loop playsinline preload="auto" src="' +
        urlFor(memory.id + ":att:" + video.id, video.blob) + '"></video>' +
        '<span class="bead-video-mark" aria-hidden="true">' + ICONS.video + "</span></span>" + badge;
    }
    if (memory.audio && !stripHtml(memory.text || memory.note || "")) {
      return '<span class="bead-face bead-sound">' + ICONS.mic + "</span>";
    }
    return '<span class="bead-face bead-paper">' + esc(stripHtml(memory.text || memory.note || "")) + "</span>";
  }


  function tileHtml(memory, index) {
    const kind = memoryKind(memory);
    const where = placeName(memory);
    const kindLabel = kind === "voice" ? "，语音"
      : kind === "video" ? "，视频"
      : kind === "text" ? "，文字"
      : kind === "photo" ? "，照片" : "";
    const label = formatWhen(memory.createdAt) + (where ? "，" + where : "") + kindLabel;
    return '<button type="button" class="' + tileClass(memory, index) + '" data-action="open" data-id="' + esc(memory.id) + '" aria-label="' + esc(label) + '">' +
      beadThumb(memory) +
      '<span class="tile-cap">' + esc(formatWhen(memory.createdAt)) + "</span>" +
      "</button>";
  }

  function weekdayLabel(iso) {
    return "日一二三四五六".charAt(new Date(iso).getDay());
  }

  function entryMedia(memory) {
    if (memory.photo) {
      return '<span class="entry-media"><img alt="" src="' + urlFor(memory.id, memory.photo) + '"></span>';
    }
    if (memory.video) {
      return '<span class="entry-media is-video">' +
        '<video muted playsinline preload="metadata" src="' +
        urlFor(memory.id + ":video", memory.video) + '"></video>' +
        "</span>";
    }
    if (memory.audio) {
      return '<span class="entry-media is-sound">' + ICONS.mic + "</span>";
    }
    return '<span class="entry-media is-blank"></span>';
  }

  function entryListHtml(activeId) {
    let month = "";
    let lastDay = "";
    const rows = memories.map(function (memory, index) {
      const date = new Date(memory.createdAt);
      const label = date.getFullYear() + "年" + (date.getMonth() + 1) + "月";
      const dayKey = dateKey(date);
      const head = label !== month ? (month = label, '<p class="entry-month">' + esc(label) + "</p>") : "";
      const showBadge = dayKey !== lastDay;
      lastDay = dayKey;
      const on = memory.id === activeId ? " is-on" : "";
      const title = snippet(memory) || formatWhen(memory.createdAt);
      const badge = showBadge
        ? '<span class="entry-day"><span class="entry-week">' + weekdayLabel(memory.createdAt) + "</span>" +
          '<span class="entry-num">' + date.getDate() + "</span></span>"
        : '<span class="entry-day is-follow"></span>';
      return head +
        '<button type="button" class="entry' + on + '" data-action="open" data-id="' + esc(memory.id) + '">' +
        badge +
        '<span class="entry-copy"><span class="entry-title">' + esc(title) + "</span>" +
        '<span class="entry-time">' + esc(formatTime(memory.createdAt)) + "</span></span>" +
        entryMedia(memory) +
        "</button>";
    }).join("");
    return '<div class="entry-list" aria-label="' + esc(t("memory")) + '">' +
      (rows || '<p class="mid-empty">' + esc(state.prefs.lang === "en" ? "No entries yet." : "还没有记录。") + "</p>") +
      "</div>";
  }

  function deckSentence(text) {
    const raw = String(text || "").trim().replace(/\s+/g, " ");
    if (!raw) return "";
    const cut = raw.search(/[。！？!?]/);
    return cut === -1 ? raw : raw.slice(0, cut);
  }

  function deckDateLabel(memory) {
    const date = new Date(memory.createdAt);
    if (isNaN(date.getTime())) return "";
    return date.getFullYear() + "年" + (date.getMonth() + 1) + "月" + date.getDate() + "日";
  }

  function deckCaption(memory) {
    const sentence = deckSentence(stripHtml(memory.text || memory.note || ""));
    if (sentence) return sentence;
    const title = memoryPrompt(memory);
    if (title) return title;
    return mediaPlain(memory) || "";
  }

  function deckFace(memory) {
    const attachments = memoryAttachments(memory);
    const photo = attachments.find(function (item) { return item.kind === "photo"; });
    if (photo) return { kind: "photo", media: photo };
    const video = attachments.find(function (item) { return item.kind === "video"; });
    if (video) return { kind: "video", media: video };
    return { kind: "text", media: null };
  }

  function deckCardHtml(memory, index) {
    const face = deckFace(memory);
    const hasImage = face.kind === "photo" || face.kind === "video";
    const sentence = deckSentence(stripHtml(memory.text || memory.note || ""));
    const title = hasImage ? sentence : (sentence || memoryPrompt(memory) || mediaPlain(memory) || "");
    const dateLabel = deckDateLabel(memory);
    const tone = index % 5;
    let body = "";
    if (face.kind === "photo") {
      body = '<img class="deck-face" alt="" draggable="false" src="' +
        urlFor(memory.id + ":att:" + face.media.id, face.media.blob) + '">';
    } else if (face.kind === "video") {
      body = '<video class="deck-face video-preview" muted defaultMuted autoplay loop playsinline preload="metadata" src="' +
        urlFor(memory.id + ":att:" + face.media.id, face.media.blob) + '"></video>';
    } else {
      const text = stripHtml(memory.text || memory.note || "") || title || "这一篇";
      body = '<span class="deck-face deck-text">' + esc(text) + "</span>";
    }
    const plain = hasImage ? " has-photo" : " is-plain";
    const meta = '<span class="deck-meta">' +
      (dateLabel ? '<span class="deck-date">' + esc(dateLabel) + "</span>" : "") +
      (title ? '<span class="deck-cap">' + esc(title) + "</span>" : "") +
      "</span>";
    const label = (dateLabel ? dateLabel + " " : "") + title;
    return '<button type="button" class="deck-card' + plain + '" data-deck-card data-tone="' + tone +
      '" data-action="open" data-id="' + esc(memory.id) +
      '" aria-label="' + esc(label || formatWhen(memory.createdAt)) + '">' +
      '<span class="deck-clip">' + body + meta + "</span></button>";
  }

  function dayDeckHtml() {
    if (state.deckIndex >= memories.length) state.deckIndex = Math.max(0, memories.length - 1);
    if (state.deckIndex < 0) state.deckIndex = 0;
    return '<div class="day-deck" id="day-deck" tabindex="0" aria-roledescription="卡片">' +
      '<div class="day-deck-stage" id="day-deck-stage">' +
      memories.map(deckCardHtml).join("") +
      "</div></div>";
  }

  function boardHtml() {
    if (!memories.length) {
      return '<p class="mid-empty">' + esc(state.prefs.lang === "en" ? "No entries yet." : "还没有记录。") + "</p>";
    }
    if (phoneShell()) return dayDeckHtml();
    const title = boardTitle(memories);
    return (title ? '<h2 class="board-title">' + esc(title) + "</h2>" : "") +
      '<div class="board" role="list">' + memories.map(tileHtml).join("") + "</div>";
  }

  function calendarHtml() {
    const base = state.calMonth
      ? new Date(state.calMonth + "-01T12:00:00")
      : new Date();
    const year = base.getFullYear();
    const month = base.getMonth();
    const startWeek = new Date(year, month, 1).getDay();
    const daysIn = new Date(year, month + 1, 0).getDate();
    const byDay = {};
    memories.forEach(function (memory) {
      const date = new Date(memory.createdAt);
      if (date.getFullYear() !== year || date.getMonth() !== month) return;
      const day = date.getDate();
      if (!byDay[day]) byDay[day] = memory;
    });
    let cells = "";
    for (let i = 0; i < startWeek; i += 1) cells += '<span class="cal-cell is-empty"></span>';
    for (let day = 1; day <= daysIn; day += 1) {
      const memory = byDay[day];
      const today = isSameLocalDay(new Date(year, month, day).toISOString(), new Date()) ? " is-today" : "";
      if (memory) {
        const on = memory.id === state.activeId ? " is-on" : "";
        cells += '<button type="button" class="cal-cell has-mem' + on + today + '" data-action="open" data-id="' + esc(memory.id) + '">' + day + "</button>";
      } else {
        cells += '<span class="cal-cell' + today + '">' + day + "</span>";
      }
    }
    const prev = new Date(year, month - 1, 1);
    const next = new Date(year, month + 1, 1);
    return '<div class="calendar">' +
      '<div class="cal-nav">' +
      '<button type="button" class="icon-btn" data-action="cal-month" data-month="' + dateKey(prev).slice(0, 7) + '" aria-label="上个月">‹</button>' +
      "<h2>" + year + "年" + (month + 1) + "月</h2>" +
      '<button type="button" class="icon-btn" data-action="cal-month" data-month="' + dateKey(next).slice(0, 7) + '" aria-label="下个月">›</button>' +
      "</div>" +
      '<div class="cal-weeks"><span>日</span><span>一</span><span>二</span><span>三</span><span>四</span><span>五</span><span>六</span></div>' +
      '<div class="cal-grid">' + cells + "</div></div>";
  }

  function midBodyHtml() {
    if (state.listView === "media") return boardHtml();
    if (state.listView === "calendar") return calendarHtml();
    const activeId = state.screen === "revisit" ? (current() && current().id) : null;
    return entryListHtml(activeId);
  }

  function viewButton(action, name, label, key) {
    const on = state.listView === key ? " is-on" : "";
    return '<button type="button" class="view-btn' + on + '" data-action="' + action + '" title="' + esc(label) + '" aria-label="' + esc(label) + '"' +
      (state.listView === key ? ' aria-pressed="true"' : ' aria-pressed="false"') + ">" +
      ICONS[name] + "</button>";
  }

  function chatMidHtml() {
    return '<div class="chat-mid">' +
      "<h2>" + esc(t("chat")) + "</h2>" +
      '<p class="chat-mid-meta"><b>' + memories.length + "</b> " + esc(t("memory")) + "</p>" +
      "</div>";
  }

  function midHtml() {
    const railLabel = state.railOpen ? t("toggleRail") : t("openRail");
    const isChat = state.screen === "chat";
    const tools = isChat
      ? ""
      : '<div class="view-bar" role="toolbar" aria-label="' + esc(t("timeline")) + '">' +
        viewButton("view-timeline", "timeline", t("timeline"), "timeline") +
        viewButton("view-media", "photo", t("media"), "media") +
        viewButton("view-calendar", "calendar", t("calendar"), "calendar") +
        "</div>" +
        iconButton("go-find", t("find"), "find");
    return '<section class="mid" aria-label="' + esc(isChat ? t("chat") : t("memory")) + '">' +
      '<header class="mid-bar">' +
      '<div class="mid-bar-left">' +
      iconButton("toggle-rail", railLabel, "sidebar", state.railOpen) +
      tools +
      "</div></header>" +
      '<div class="mid-body">' + (isChat ? chatMidHtml() : midBodyHtml()) + "</div></section>";
  }

  let lastDocId = null;
  let deckSuppressClick = false;

  function memoryCardHtml(memory) {
    const enter = memory.id !== lastDocId;
    lastDocId = memory.id;
    const listen = memory.audio
      ? '<button type="button" class="listen-btn" id="reveal-btn" data-action="reveal">' + primaryLabel(memory) + "</button>"
      : "";
    const echoed = memoryPrompt(memory)
      ? '<p class="prompt-echo">' + esc(memoryPrompt(memory)) + "</p>"
      : "";
    return '<article class="doc' + (enter ? " doc-enter" : "") + '"' +
      (enter ? ' data-doc-enter="1"' : "") + ">" +
      '<div class="doc-body">' +
      echoed +
      listen +
      docEditorHtml(memory) +
      mediaGalleryHtml(memory) +
      tagsBlock(memory) +
      messageHtml() +
      "</div>" +
      '<div class="doc-place">' + placeBlock(memory) + "</div>" +
      "</article>";
  }

  function overviewHtml() {
    const stats = memoryStats();
    const year = new Date().getFullYear();
    const unit = state.prefs.lang === "en"
      ? ["entries", "media", "days", "streak"]
      : ["条", "媒体", "天", "连续"];
    return '<div class="overview">' +
      '<div class="overview-head">' +
      '<span class="overview-mark" aria-hidden="true"></span>' +
      "<div><h1>" + esc(t("memory")) + "</h1><p class=\"overview-year\">" + year + "</p></div></div>" +
      '<div class="overview-stats">' +
      "<div><b>" + stats.entries + "</b> <span>" + unit[0] + "</span></div>" +
      "<div><b>" + stats.photos + "</b> <span>" + unit[1] + "</span></div>" +
      "<div><b>" + stats.days + "</b> <span>" + unit[2] + "</span></div>" +
      "<div><b>" + stats.streak + "</b> <span>" + unit[3] + "</span></div></div>" +
      promptCardHtml() +
      "</div>";
  }

  function findInnerHtml() {
    const clearDate = state.findDate
      ? '<button type="button" class="linkish" data-action="clear-date">' +
        (state.prefs.lang === "en" ? "Any date" : "不限日期") + "</button>"
      : "";
    const kw = state.prefs.lang === "en" ? "Keyword / tag / place" : "关键词／标签／地点";
    const dateLabel = state.prefs.lang === "en" ? "Date (saved or taken)" : "日期（记下或拍摄）";
    return "<h1>" + esc(t("find")) + "</h1>" +
      '<div class="filters"><label class="field"><span>' + esc(kw) + "</span>" +
      '<input id="find-query" type="search" value="' + esc(state.findQuery) + '" autocomplete="off"></label>' +
      '<label class="field"><span>' + esc(dateLabel) + "</span>" +
      '<input id="find-date" type="date" value="' + esc(state.findDate) + '"></label></div>' +
      clearDate +
      resultsHtml();
  }

  function panelBodyHtml() {
    if (state.screen === "find") return findInnerHtml();
    return overviewHtml();
  }

  function panelHtml() {
    if (state.screen === "chat") {
      const chatOn = state.listening && state.listenMode === "chat";
      const micLabel = chatOn ? t("stopListen") : t("listen");
      return '<section class="panel panel-chat" aria-label="' + esc(t("chat")) + '">' +
        '<header class="panel-bar chat-bar"><h1 class="chat-title">' + esc(t("chat")) + "</h1></header>" +
        '<div class="chat-workspace">' +
        '<div class="chat-log" id="chat-log">' + chatLogHtml() + "</div>" +
        '<form class="chat-form" data-form="chat">' +
        '<label class="sr-only" for="chat-input">' + esc(t("chatPlace")) + "</label>" +
        '<input id="chat-input" name="text" type="text" value="' + esc(state.chatDraft) + '" placeholder="' +
          esc(chatOn ? t("listening") : t("chatPlace")) + '" autocomplete="off"' +
          (chatOn || !state.chatFocus ? " readonly" : "") + ">" +
        '<button type="button" class="icon-btn chat-mic' + (chatOn ? " is-on" : "") +
          '" data-action="toggle-listen" aria-label="' + esc(micLabel) + '" title="' + esc(micLabel) + '"' +
          (chatOn ? ' aria-pressed="true"' : ' aria-pressed="false"') + ">" +
          ICONS.mic + "</button>" +
        '<button type="submit" class="icon-btn chat-send" aria-label="' + esc(t("save")) + '">' + ICONS.send + "</button>" +
        "</form></div></section>";
    }
    if (state.screen === "revisit" && current()) {
      const memory = current();
      const focusLabel = state.docFocus ? t("exitFocus") : t("focusMode");
      return '<section class="panel panel-doc' + (state.docFocus ? " is-doc-focus" : "") + '" aria-label="' + esc(t("memory")) + '">' +
        '<header class="panel-bar doc-bar">' +
        '<div class="doc-bar-side doc-bar-left">' +
        (state.docFocus ? "" : iconButton("go-home", t("close"), "close")) +
        "</div>" +
        docTimeHtml(memory) +
        '<div class="doc-bar-side doc-bar-right">' +
        iconButton("ask-delete", "删掉", "trash") +
        iconButton("toggle-focus", focusLabel, "focus", state.docFocus) +
        '<button type="button" class="icon-btn add-btn" data-action="go-capture" aria-label="' + esc(t("addEntry")) + '">' +
        ICONS.plus + "</button>" +
        "</div></header>" +
        docToolbarHtml() +
        '<div class="panel-body">' + memoryCardHtml(memory) + "</div></section>";
    }
    return '<section class="panel" aria-label="' + esc(t("memory")) + '">' +
      '<header class="panel-bar">' +
      '<button type="button" class="icon-btn add-btn" data-action="go-capture" aria-label="' + esc(t("addEntry")) + '">' +
      ICONS.plus + "</button>" +
      "</header>" +
      '<div class="panel-body">' + panelBodyHtml() + "</div></section>";
  }

  function railItem(action, name, label, key) {
    const active = key === "chat" ? state.screen === "chat" : state.screen !== "chat";
    return '<button type="button" class="rail-item' + (active ? " is-on" : "") + '" data-action="' + action + '"' +
      ' aria-label="' + esc(label) + '"' +
      (active ? ' aria-current="page"' : "") + '>' +
      ICONS[name] + "<span>" + esc(label) + "</span></button>";
  }

  function railSyncHtml() {
    const syncing = state.sync === "syncing";
    return '<button type="button" class="rail-icon rail-sync' + (syncing ? " is-syncing" : "") + '"' +
      ' data-action="sync-now" aria-label="' + esc(syncing ? t("syncing") : t("syncIdle")) + '"' +
      ' title="' + esc(syncing ? t("syncing") : t("syncIdle")) + '">' +
      (syncing ? ICONS.cloudSync : ICONS.cloudOk) + "</button>";
  }

  function railHtml() {
    return '<nav class="rail" aria-label="' + esc(t("memory")) + '">' +
      '<div class="rail-head">' +
      '<button type="button" class="rail-icon' + (state.settingsOpen ? " is-on" : "") + '" data-action="open-settings"' +
      ' aria-label="' + esc(t("settings")) + '" title="' + esc(t("settings")) + '">' +
      ICONS.settings + "</button>" +
      railSyncHtml() +
      "</div>" +
      '<div class="rail-nav">' +
      railItem("go-home", "home", t("today"), "home") +
      railItem("go-chat", "chat", t("chat"), "chat") +
      "</div></nav>";
  }

  function settingsNavItem(key, label) {
    const on = state.settingsTab === key ? " is-on" : "";
    return '<button type="button" class="settings-nav-item' + on + '" data-action="settings-tab" data-tab="' + key + '">' +
      esc(label) + "</button>";
  }

  function settingsBodyHtml() {
    if (state.settingsTab === "appearance") {
      const scale = state.prefs.fontScale === "lg" || state.prefs.fontScale === "xl"
        ? state.prefs.fontScale
        : "md";
      return '<div class="settings-section">' +
        '<label class="field"><span>' + esc(t("language")) + "</span>" +
        '<select data-pref="lang">' +
        '<option value="zh"' + (state.prefs.lang !== "en" ? " selected" : "") + ">" + esc(t("langZh")) + "</option>" +
        '<option value="en"' + (state.prefs.lang === "en" ? " selected" : "") + ">" + esc(t("langEn")) + "</option>" +
        "</select></label>" +
        '<label class="field"><span>' + esc(t("theme")) + "</span>" +
        '<select data-pref="theme">' +
        '<option value="dark"' + (state.prefs.theme !== "light" ? " selected" : "") + ">" + esc(t("themeDark")) + "</option>" +
        '<option value="light"' + (state.prefs.theme === "light" ? " selected" : "") + ">" + esc(t("themeLight")) + "</option>" +
        "</select></label>" +
        '<label class="field"><span>' + esc(t("fontScale")) + "</span>" +
        '<select data-pref="fontScale">' +
        '<option value="md"' + (scale === "md" ? " selected" : "") + ">" + esc(t("fontMd")) + "</option>" +
        '<option value="lg"' + (scale === "lg" ? " selected" : "") + ">" + esc(t("fontLg")) + "</option>" +
        '<option value="xl"' + (scale === "xl" ? " selected" : "") + ">" + esc(t("fontXl")) + "</option>" +
        "</select></label>" +
        '<label class="settings-check"><input type="checkbox" data-pref="largeTargets"' +
        (state.prefs.largeTargets ? " checked" : "") + "> <span>" + esc(t("largeTargets")) + "</span></label>" +
        '<label class="settings-check"><input type="checkbox" data-pref="reduceMotion"' +
        (state.prefs.reduceMotion ? " checked" : "") + "> <span>" + esc(t("reduceMotion")) + "</span></label>" +
        '<p class="settings-hint">' + esc(t("a11yHint")) + "</p></div>";
    }
    if (state.settingsTab === "privacy") {
      return '<div class="settings-section">' +
        '<label class="settings-check"><input type="checkbox" data-pref="localOnly"' +
        (state.prefs.localOnly ? " checked" : "") + "> <span>" + esc(t("localOnly")) + "</span></label>" +
        '<label class="settings-check"><input type="checkbox" data-pref="shareLocation"' +
        (state.prefs.shareLocation ? " checked" : "") + "> <span>" + esc(t("shareLocation")) + "</span></label>" +
        '<button type="button" class="secondary settings-danger" data-action="clear-all">' + esc(t("clearAll")) + "</button>" +
        "</div>";
    }
    const initial = (state.prefs.name || "?").trim().slice(0, 1).toUpperCase() || "?";
    return '<div class="settings-section">' +
      '<div class="settings-profile">' +
      '<span class="settings-avatar" aria-hidden="true">' + esc(initial) + "</span>" +
      "<div><p class=\"settings-name\">" + esc(state.prefs.name || t("nameHint")) + "</p>" +
      '<p class="settings-hint">' + esc(t("accountHint")) + "</p></div></div>" +
      '<form data-form="account">' +
      '<label class="field"><span>' + esc(t("displayName")) + "</span>" +
      '<input name="name" type="text" value="' + esc(state.prefs.name) + '" autocomplete="nickname"></label>' +
      '<button type="submit" class="primary">' + esc(t("save")) + "</button></form></div>";
  }

  function settingsTitle() {
    if (state.settingsTab === "appearance") return t("appearance");
    if (state.settingsTab === "privacy") return t("privacy");
    return t("account");
  }

  function settingsHtml() {
    if (!state.settingsOpen) return "";
    const enter = state.settingsEnter ? " is-enter" : "";
    return '<div class="settings-layer" role="presentation">' +
      '<button type="button" class="settings-backdrop' + enter + '" data-action="close-settings" aria-label="' +
        esc(t("close")) + '"></button>' +
      '<div class="settings-modal' + enter + '" role="dialog" aria-modal="true" aria-label="' + esc(t("settings")) + '">' +
      '<aside class="settings-nav">' +
      settingsNavItem("account", t("account")) +
      settingsNavItem("appearance", t("appearance")) +
      settingsNavItem("privacy", t("privacy")) +
      "</aside>" +
      '<div class="settings-main">' +
      '<header class="settings-head"><h2>' + esc(settingsTitle()) + "</h2>" +
      '<button type="button" class="icon-btn" data-action="close-settings" aria-label="' + esc(t("close")) + '">' +
      ICONS.close + "</button></header>" +
      '<div class="settings-body">' + settingsBodyHtml() + "</div></div></div></div>";
  }

  function paintSettingsPanel() {
    const layer = app.querySelector(".settings-layer");
    const scope = layer || app.querySelector(".phone");
    const body = layer
      ? layer.querySelector(".settings-body")
      : app.querySelector('.phone-body[data-screen="settings"]');
    if (!scope || !body) {
      render();
      return;
    }
    scope.querySelectorAll(".settings-nav-item").forEach(function (btn) {
      btn.classList.toggle("is-on", btn.dataset.tab === state.settingsTab);
    });
    const title = scope.querySelector(".settings-head h2");
    if (title) title.textContent = settingsTitle();
    body.innerHTML = settingsBodyHtml();
  }

  function placeBlock(memory) {
    const place = normalizePlace(memory.place) || { lat: null, lng: null, address: "", source: "user", corrected: false };
    const hasCoords = typeof place.lat === "number" && typeof place.lng === "number";
    const corrected = place.corrected
      ? '<span class="place-flag">' + (state.prefs.lang === "en" ? "edited" : "已手改") + "</span>"
      : "";
    const sourceNote = place.source === "exif"
      ? (state.prefs.lang === "en" ? "from the file" : "来自拍摄位置")
      : place.source === "device"
        ? (state.prefs.lang === "en" ? "from device" : "来自本机定位")
        : (state.prefs.lang === "en" ? "manual" : "手写");
    return '<div class="place-block">' +
      '<label class="place-edit"><span class="place-label">' + esc(t("placeLabel")) +
      corrected + "</span>" +
      '<input type="text" id="place-address" data-field="place-address" value="' + esc(place.address) +
      '" placeholder="' + esc(t("placePlace")) + '" autocomplete="off">' +
      '<span class="place-hint">' + esc(t("placeHint")) +
      (hasCoords || place.address ? " · " + esc(sourceNote) : "") +
      "</span></label>" +
      (hasCoords ? mapHtml(memory) : "") +
      "</div>";
  }

  function mapHtml(memory) {
    const place = normalizePlace(memory.place);
    if (!place || typeof place.lat !== "number" || typeof place.lng !== "number") return "";
    const lat = place.lat;
    const lng = place.lng;
    const pad = 0.008;
    const bbox = [lng - pad, lat - pad, lng + pad, lat + pad].map(function (n) {
      return n.toFixed(5);
    }).join("%2C");
    const src = "https://www.openstreetmap.org/export/embed.html?bbox=" + bbox +
      "&layer=mapnik&marker=" + lat.toFixed(5) + "%2C" + lng.toFixed(5);
    return '<iframe class="place-map" title="这条记忆的位置" loading="lazy" src="' + src + '"></iframe>';
  }

  function tagsBlock(memory) {
    const tags = normalizeTags(memory.tags);
    const chips = tags.map(function (tag) {
      return '<span class="tag-chip">' +
        '<button type="button" class="tag-chip-open" data-action="find-tag" data-tag="' + esc(tag) + '">' +
        esc(tag) + "</button>" +
        '<button type="button" class="tag-chip-x" data-action="remove-tag" data-tag="' + esc(tag) +
        '" aria-label="' + esc(t("removeTag") + " " + tag) + '">×</button></span>';
    }).join("");
    return '<div class="tags-block">' +
      '<div class="tags-head"><span>' + esc(t("tags")) + "</span></div>" +
      '<div class="tags-row">' + chips +
      '<input type="text" id="tag-draft" class="tag-draft" value="" placeholder="' + esc(t("tagPlace")) +
      '" autocomplete="off" maxlength="32">' +
      "</div></div>";
  }

  function docTimeHtml(memory) {
    const saved = formatDetailWhen(memory.createdAt);
    if (!memory.takenAt) {
      return '<p class="doc-when">' + esc(saved) + "</p>";
    }
    const taken = formatDetailWhen(memory.takenAt);
    if (localDateInput(memory.takenAt) === localDateInput(memory.createdAt) &&
        Math.abs(new Date(memory.takenAt) - new Date(memory.createdAt)) < 120000) {
      return '<p class="doc-when">' + esc(taken) + "</p>";
    }
    return '<p class="doc-when doc-when-stack">' +
      '<span>' + esc(t("takenAt")) + " · " + esc(taken) + "</span>" +
      '<span class="doc-when-sub">' + esc(t("savedAt")) + " · " + esc(saved) + "</span></p>";
  }

  function matches(memory) {
    const query = state.findQuery.trim().toLowerCase();
    const haystack = memoryHaystack(memory).toLowerCase();
    if (query && haystack.indexOf(query) === -1) return false;
    if (state.findDate) {
      const hitCreated = localDateInput(memory.createdAt) === state.findDate;
      const hitTaken = memory.takenAt && localDateInput(memory.takenAt) === state.findDate;
      if (!hitCreated && !hitTaken) return false;
    }
    return true;
  }

  function resultsHtml() {
    const found = memories.filter(matches);
    const label = state.findQuery.trim() || state.findDate
      ? "找到 " + found.length + " 件"
      : "共 " + found.length + " 件";
    if (!found.length) {
      return '<p class="found" id="result-count">' + label + "</p>" +
        '<p id="result-list">没有找到。</p>';
    }
    const rows = found.map(function (memory) {
      let thumb;
      if (memory.photo) {
        thumb = '<img alt="" src="' + urlFor(memory.id, memory.photo) + '">';
      } else if (memory.video) {
        thumb = '<span class="thumb-empty thumb-video">' + ICONS.video + "</span>";
      } else if (memory.audio && !memory.text) {
        thumb = '<span class="thumb-empty">' + ICONS.mic + "</span>";
      } else {
        thumb = '<span class="thumb-empty thumb-words">' + esc(stripHtml(memory.text || "")) + "</span>";
      }
      const line = stripHtml(memory.text) || (memory.video ? "视频" : memory.audio ? "语音" : "");
      const tagLine = normalizeTags(memory.tags).length
        ? '<span class="result-tags">' + normalizeTags(memory.tags).map(function (tag) {
          return esc(tag);
        }).join(" · ") + "</span>"
        : "";
      const when = memory.takenAt ? formatWhen(memory.takenAt) : formatWhen(memory.createdAt);
      const where = placeName(memory) ? " · " + shortPlace(placeName(memory)) : "";
      return '<button type="button" class="result" data-action="open" data-id="' + esc(memory.id) + '">' +
        thumb +
        "<span><span class=\"result-date\">" + esc(when + where) + "</span>" +
        '<span class="result-text">' + esc(line) + "</span>" + tagLine + "</span></button>";
    }).join("");
    return '<p class="found" id="result-count">' + label + "</p>" +
      '<div class="results" id="result-list">' + rows + "</div>";
  }

  function chatHay(memory) {
    return memoryHaystack(memory);
  }

  function snippet(memory) {
    const text = stripHtml(memory.text || memory.note || "");
    if (text) return text.length > 18 ? text.slice(0, 18) + "…" : text;
    return mediaPlain(memory) || "";
  }

  function entryPlain(memory) {
    const text = stripHtml(memory.text || memory.note || "");
    if (text) return text;
    const media = mediaPlain(memory);
    if (media) return state.prefs.lang === "en" ? "(" + media + ")" : "（" + media + "）";
    return state.prefs.lang === "en" ? "(empty)" : "（空白）";
  }

  function chatTokens(text) {
    return String(text || "")
      .toLowerCase()
      .replace(/[，。！？、；：""''（）()\s]+/g, " ")
      .split(" ")
      .map(function (part) { return part.trim(); })
      .filter(function (part) {
        return part.length >= 1 &&
          !/^(的|了|吗|呢|啊|吧|是|我|你|有|在|和|与|或|什么|怎么|一下|这个|那个|please|the|a|an|to|of|is|are|what|how|about)$/i.test(part);
      });
  }

  function charGrams(text) {
    const clean = String(text || "").toLowerCase().replace(/\s+/g, "");
    const grams = {};
    if (clean.length === 1) grams[clean] = 1;
    for (let i = 0; i < clean.length - 1; i++) {
      const gram = clean.slice(i, i + 2);
      grams[gram] = (grams[gram] || 0) + 1;
    }
    return grams;
  }

  function gramOverlap(a, b) {
    const keys = Object.keys(a);
    if (!keys.length || !Object.keys(b).length) return 0;
    let hit = 0;
    let total = 0;
    keys.forEach(function (key) {
      total += a[key];
      if (b[key]) hit += Math.min(a[key], b[key]);
    });
    return total ? hit / total : 0;
  }

  function splitPassage(text) {
    const raw = String(text || "").trim();
    if (raw.length < 240) return raw ? [raw] : [];
    const parts = raw.split(/\n{2,}/).map(function (part) { return part.trim(); }).filter(Boolean);
    const out = [];
    parts.forEach(function (part) {
      if (part.length <= 280) {
        out.push(part);
        return;
      }
      let rest = part;
      while (rest.length > 280) {
        let cut = rest.slice(0, 280);
        const mark = Math.max(cut.lastIndexOf("。"), cut.lastIndexOf("！"), cut.lastIndexOf("？"), cut.lastIndexOf(". "), cut.lastIndexOf("\n"));
        if (mark >= 80) cut = rest.slice(0, mark + 1);
        out.push(cut.trim());
        rest = rest.slice(cut.length).trim();
      }
      if (rest) out.push(rest);
    });
    return out.length ? out : [raw];
  }

  function buildChunk(memory, passage) {
    const text = passage || entryPlain(memory);
    const tags = normalizeTags(memory.tags);
    const place = placeName(memory);
    const body = [
      memoryPrompt(memory),
      text,
      tags.join(" "),
      place,
      mediaPlain(memory),
      memory.takenAt ? formatDetailWhen(memory.takenAt) : "",
      formatDetailWhen(memory.createdAt)
    ].filter(Boolean).join("\n");
    return {
      memory: memory,
      text: text,
      tags: tags,
      place: place,
      body: body,
      tokens: chatTokens(body),
      grams: charGrams(body)
    };
  }

  function memoryChunks(memory) {
    const text = stripHtml(memory.text || memory.note || "");
    const parts = splitPassage(text);
    if (!parts.length) return [buildChunk(memory)];
    return parts.map(function (part) { return buildChunk(memory, part); });
  }

  function scoreChunk(chunk, tokens, queryGrams) {
    let score = 0;
    const hay = chunk.body.toLowerCase();
    tokens.forEach(function (token) {
      if (!token) return;
      if (hay.indexOf(token) !== -1) score += token.length >= 2 ? 3.5 : 1.2;
      if (chunk.tags.some(function (tag) { return tag.toLowerCase() === token; })) score += 4;
      if (chunk.place && chunk.place.toLowerCase().indexOf(token) !== -1) score += 2.5;
    });
    score += gramOverlap(queryGrams, chunk.grams) * 6;
    const age = Date.now() - new Date(chunk.memory.createdAt).getTime();
    if (age < 86400000 * 3) score += 0.4;
    return score;
  }

  function retrieveChunks(query, limit) {
    const tokens = chatTokens(query);
    const queryGrams = charGrams(query);
    const ranked = memories
      .reduce(function (list, memory) { return list.concat(memoryChunks(memory)); }, [])
      .map(function (chunk) {
        return { chunk: chunk, score: scoreChunk(chunk, tokens, queryGrams) };
      })
      .filter(function (row) { return row.score > 0.8; })
      .sort(function (a, b) {
        return b.score - a.score ||
          b.chunk.memory.createdAt.localeCompare(a.chunk.memory.createdAt);
      });
    const seen = {};
    const unique = [];
    ranked.forEach(function (row) {
      const id = row.chunk.memory.id;
      if (seen[id]) return;
      seen[id] = true;
      unique.push(row.chunk);
    });
    return unique.slice(0, limit || 5);
  }

  function rankMemories(tokens, limit) {
    const query = (tokens || []).join(" ");
    return retrieveChunks(query, limit).map(function (chunk) { return chunk.memory; });
  }

  function generateFromChunks(chunks, intent) {
    const en = state.prefs.lang === "en";
    if (!chunks.length) {
      return { text: t("chatNone"), ids: [] };
    }
    const ids = chunks.map(function (chunk) { return chunk.memory.id; });
    if (intent.kind === "summary") {
      const list = chunks.map(function (chunk) { return chunk.memory; });
      return {
        text: composeSummary(list, en ? "On-device summary from retrieved entries:" : "本机检索后的总结："),
        ids: ids.slice(0, 5)
      };
    }
    if (chunks.length === 1) {
      const one = chunks[0];
      const text = t("chatRagOne") + "\n" +
        formatDetailWhen(one.memory.createdAt) + " — " +
        (one.text || (en ? "(media only)" : "（仅媒体）"));
      return { text: text, ids: ids };
    }
    const lines = chunks.slice(0, 5).map(function (chunk, index) {
      const body = chunk.text || (chunk.tags.length ? chunk.tags.join(" · ") : (en ? "(media)" : "（媒体）"));
      const short = body.length > 56 ? body.slice(0, 56) + "…" : body;
      const where = chunk.place ? " · " + chunk.place : "";
      return (index + 1) + ". " + formatWhen(chunk.memory.createdAt) + where + " — " + short;
    });
    return {
      text: t("chatRagLead") + "\n" + lines.join("\n"),
      ids: ids
    };
  }

  function memoriesToday() {
    const now = new Date();
    return memories.filter(function (memory) { return isSameLocalDay(memory.createdAt, now); });
  }

  function detectChatIntent(raw) {
    const text = String(raw || "").trim();
    const folded = text.replace(/\s/g, "").toLowerCase();
    if (/^(帮助|怎么用|你能做什么|help|commands?)$/i.test(folded) || /怎么用|你能做/.test(text)) {
      return { kind: "help", query: text };
    }
    if (/总结|概括|汇总|summar/i.test(folded)) {
      return { kind: "summary", query: text, tokens: chatTokens(text.replace(/总结|概括|汇总|一下|请|帮我|summar(y|ize|ise)?/ig, " ")) };
    }
    if (/最近|近日|近期|recent|lately/i.test(folded)) {
      return { kind: "recent", query: text };
    }
    if (/今天|今日|today/i.test(folded)) {
      return { kind: "today", query: text };
    }
    if (/多少|几条|一共|总共|howmany|count/i.test(folded)) {
      return { kind: "stats", query: text };
    }
    return { kind: "ask", query: text, tokens: chatTokens(text) };
  }

  function composeSummary(list, heading) {
    const en = state.prefs.lang === "en";
    if (!list.length) return en ? "There’s nothing to summarize yet." : "暂时没有可总结的内容。";
    const lines = list.slice(0, 5).map(function (memory, index) {
      const body = entryPlain(memory);
      const short = body.length > 48 ? body.slice(0, 48) + "…" : body;
      return (index + 1) + ". " + formatWhen(memory.createdAt) + " — " + short;
    });
    const more = list.length > 5
      ? (en ? "\n…and " + (list.length - 5) + " more." : "\n……还有 " + (list.length - 5) + " 条。")
      : "";
    return heading + "\n" + lines.join("\n") + more;
  }

  function localChatAnswer(intent) {
    const en = state.prefs.lang === "en";
    if (!memories.length) {
      return { text: t("chatNoData"), ids: [] };
    }
    if (intent.kind === "help") {
      return { text: t("chatHelp"), ids: [] };
    }
    if (intent.kind === "stats") {
      const media = memories.filter(function (item) {
        return memoryAttachments(item).length > 0;
      }).length;
      const today = memoriesToday().length;
      const text = en
        ? ("You have " + memories.length + " entries, " + media + " with media. " + today + " from today.")
        : ("一共 " + memories.length + " 条记录，其中 " + media + " 条带媒体；今天 " + today + " 条。");
      return { text: text, ids: memories.slice(0, 3).map(function (item) { return item.id; }) };
    }
    if (intent.kind === "today") {
      const list = memoriesToday();
      if (!list.length) {
        return {
          text: en ? "Nothing saved for today yet." : "今天还没有记录。",
          ids: []
        };
      }
      return {
        text: composeSummary(list, en ? "Today so far:" : "今天目前有："),
        ids: list.slice(0, 5).map(function (item) { return item.id; })
      };
    }
    if (intent.kind === "recent") {
      const list = memories.slice(0, 5);
      return {
        text: composeSummary(list, en ? "Here’s a quick look at recent entries:" : "最近这几条大致是："),
        ids: list.map(function (item) { return item.id; })
      };
    }
    if (intent.kind === "summary") {
      const query = (intent.tokens && intent.tokens.length)
        ? intent.tokens.join(" ")
        : intent.query;
      const chunks = (intent.tokens && intent.tokens.length)
        ? retrieveChunks(query, 8)
        : memories.slice(0, 8).map(function (memory) { return buildChunk(memory); });
      const source = chunks.length ? chunks : memories.slice(0, 8).map(function (memory) { return buildChunk(memory); });
      return generateFromChunks(source, intent);
    }
    const chunks = retrieveChunks(intent.query || (intent.tokens || []).join(" "), 5);
    return generateFromChunks(chunks, intent);
  }

  function chatLogHtml() {
    if (!state.chat.length) {
      return '<div class="chat-empty" aria-hidden="true"></div>';
    }
    return state.chat.map(function (item) {
      if (item.role === "user") {
        return '<p class="bubble bubble-user">' + esc(item.text) + "</p>";
      }
      if (item.role === "assistant") {
        return '<p class="chat-plain">' + esc(item.text).replace(/\n/g, "<br>") + "</p>";
      }
      if (item.role === "hits") {
        return '<div class="chat-hits">' + item.ids.map(function (id) {
          const memory = memories.find(function (entry) { return entry.id === id; });
          if (!memory) return "";
          return '<button type="button" class="chat-hit" data-action="open" data-id="' + esc(id) + '">' +
            '<span class="chat-hit-when">' + esc(formatWhen(memory.createdAt)) + "</span>" +
            "<span>" + esc(snippet(memory)) + "</span></button>";
        }).join("") + "</div>";
      }
      return "";
    }).join("");
  }

  function armVideos() {
    app.querySelectorAll(".board video.video-preview, .day-deck video.video-preview, video.video-detail").forEach(function (el) {
      el.muted = true;
      el.defaultMuted = true;
      if (el.classList.contains("video-preview")) el.loop = true;
      const play = el.play();
      if (play && play.catch) play.catch(function () {});
    });
  }

  function bindDayDeck() {
    const deck = document.getElementById("day-deck");
    const stage = document.getElementById("day-deck-stage");
    if (!deck || !stage) return;
    const cards = Array.prototype.slice.call(deck.querySelectorAll("[data-deck-card]"));
    if (!cards.length) return;
    let index = state.deckIndex || 0;
    if (index >= cards.length) index = cards.length - 1;
    if (index < 0) index = 0;
    state.deckIndex = index;
    let dragX = 0;
    let pointerId = null;
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastT = 0;
    let velocity = 0;
    let tracking = false;
    let horizontal = false;
    let moved = false;
    let animating = false;
    let frame = 0;
    let widths = [];
    let stageW = 360;

    function reduced() {
      return document.documentElement.classList.contains("reduce-motion")
        || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    }

    function measure() {
      cards.forEach(function (card) {
        if (card.dataset.box === "1") return;
        const boxW = card.offsetWidth;
        const boxH = card.offsetHeight;
        if (!boxW || !boxH) return;
        card.style.width = boxW + "px";
        card.style.height = boxH + "px";
        card.dataset.box = "1";
      });
      widths = cards.map(function (card) { return card.offsetWidth || 280; });
      stageW = stage.clientWidth || deck.clientWidth || 360;
      let maxH = 220;
      cards.forEach(function (card) {
        if (card.offsetHeight > maxH) maxH = card.offsetHeight;
      });
      stage.style.height = Math.ceil(maxH + 12) + "px";
    }

    function offscreen(cardIndex) {
      const w = widths[cardIndex] || 280;
      return stageW * 0.5 + w * 0.5 + 24;
    }

    const settleMs = 240;

    function easeSilk(t) {
      const x = Math.max(0, Math.min(1, t));
      return Math.sin((x * Math.PI) / 2);
    }

    function applyPose(card, x, y, z, opacity, interactive) {
      card.style.zIndex = String(z);
      card.style.opacity = String(opacity);
      card.style.pointerEvents = interactive ? "auto" : "none";
      card.style.transition = "none";
      card.style.transform = "translate3d(calc(-50% + " + x.toFixed(2) + "px), " + y.toFixed(2) + "px, 0)";
      card.setAttribute("aria-hidden", interactive ? "false" : "true");
    }

    function layout() {
      const n = cards.length;
      cards.forEach(function (card, i) {
        const rel = i - index;
        if (rel === 0) {
          let x = 0;
          if (dragX > 0) x = index >= n - 1 ? dragX * 0.22 : dragX;
          else if (dragX < 0 && index <= 0) x = dragX * 0.22;
          applyPose(card, x, 0, 30, 1, !animating);
          return;
        }
        if (rel === -1) {
          const hide = offscreen(i);
          const showing = dragX < 0 && index > 0;
          applyPose(card, showing ? hide + dragX : hide, 0, 40, showing ? 1 : 0, false);
          return;
        }
        if (rel > 0 && rel <= 2) {
          applyPose(card, 0, 0, 24 - rel, 1, false);
          return;
        }
        applyPose(card, 0, 0, 0, 0, false);
      });
    }

    function schedule() {
      if (frame) return;
      frame = window.requestAnimationFrame(function () {
        frame = 0;
        layout();
      });
    }

    function finishSwipe(nextIndex) {
      index = nextIndex;
      state.deckIndex = index;
      dragX = 0;
      animating = false;
      layout();
      measure();
    }

    function runSettle(targetX, nextIndex) {
      if (reduced()) {
        if (nextIndex == null) {
          dragX = 0;
          animating = false;
          layout();
          return;
        }
        dragX = targetX;
        layout();
        finishSwipe(nextIndex);
        return;
      }
      const from = dragX;
      const t0 = performance.now();
      animating = true;
      const step = function (now) {
        const t = Math.min(1, (now - t0) / settleMs);
        dragX = from + (targetX - from) * easeSilk(t);
        layout();
        if (t < 1) {
          window.requestAnimationFrame(step);
          return;
        }
        if (nextIndex == null) {
          dragX = 0;
          animating = false;
          layout();
          return;
        }
        finishSwipe(nextIndex);
      };
      window.requestAnimationFrame(step);
    }

    function animateTo(targetX, nextIndex) {
      runSettle(targetX, nextIndex);
    }

    function snapBack() {
      runSettle(0, null);
    }

    function release() {
      const n = cards.length;
      const frontW = widths[index] || 280;
      const threshold = Math.max(64, frontW * 0.22);
      const fling = Math.abs(velocity) > 0.55;
      if ((dragX > threshold || (fling && velocity > 0.55 && dragX > 24)) && index < n - 1) {
        animateTo(offscreen(index), index + 1);
        return;
      }
      if ((-dragX > threshold || (fling && velocity < -0.55 && dragX < -24)) && index > 0) {
        animateTo(-offscreen(index - 1), index - 1);
        return;
      }
      if (dragX !== 0) snapBack();
    }

    deck.addEventListener("pointerdown", function (event) {
      if (animating || event.button !== undefined && event.button !== 0) return;
      pointerId = event.pointerId;
      startX = event.clientX;
      startY = event.clientY;
      lastX = startX;
      lastT = event.timeStamp;
      velocity = 0;
      tracking = true;
      horizontal = false;
      moved = false;
      dragX = 0;
    });

    deck.addEventListener("pointermove", function (event) {
      if (!tracking || event.pointerId !== pointerId) return;
      const dx = event.clientX - startX;
      const dy = event.clientY - startY;
      if (!horizontal) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        if (Math.abs(dy) > Math.abs(dx)) {
          tracking = false;
          pointerId = null;
          dragX = 0;
          schedule();
          return;
        }
        horizontal = true;
        try {
          if (deck.setPointerCapture) deck.setPointerCapture(event.pointerId);
        } catch (error) {}
      }
      event.preventDefault();
      const dt = event.timeStamp - lastT;
      if (dt > 0) velocity = (event.clientX - lastX) / dt;
      lastX = event.clientX;
      lastT = event.timeStamp;
      dragX = dx;
      moved = true;
      layout();
    }, { passive: false });

    function endPointer(event) {
      if (!tracking || event.pointerId !== pointerId) return;
      tracking = false;
      pointerId = null;
      if (horizontal && moved) {
        deckSuppressClick = true;
        release();
        return;
      }
      dragX = 0;
      layout();
    }

    deck.addEventListener("pointerup", endPointer);
    deck.addEventListener("pointercancel", endPointer);

    deck.addEventListener("keydown", function (event) {
      if (animating) return;
      if (event.key === "ArrowRight" && index < cards.length - 1) {
        event.preventDefault();
        animateTo(offscreen(index), index + 1);
      } else if (event.key === "ArrowLeft" && index > 0) {
        event.preventDefault();
        animateTo(-offscreen(index - 1), index - 1);
      }
    });

    cards.forEach(function (card) {
      const face = card.querySelector("img.deck-face, video.deck-face");
      if (!face) return;
      const onReady = function () {
        measure();
        layout();
      };
      if (face.tagName === "IMG") {
        if (face.complete) onReady();
        else face.addEventListener("load", onReady, { once: true });
      } else {
        face.addEventListener("loadedmetadata", onReady, { once: true });
      }
    });

    measure();
    layout();
    window.requestAnimationFrame(function () {
      measure();
      layout();
    });
  }

  function finishRender() {
    armVideos();
    bindDayDeck();
    settlePhoneTab();
    if (state.settingsEnter) {
      state.settingsEnter = false;
      const modal = app.querySelector(".settings-modal.is-enter");
      const backdrop = app.querySelector(".settings-backdrop.is-enter");
      const clearEnter = function () {
        if (modal) modal.classList.remove("is-enter");
        if (backdrop) backdrop.classList.remove("is-enter");
      };
      if (modal) modal.addEventListener("animationend", clearEnter, { once: true });
      else clearEnter();
    }
    const log = document.getElementById("chat-log");
    if (log) log.scrollTop = log.scrollHeight;
    if (state.focusSentence) {
      state.focusSentence = false;
      const sentence = document.getElementById("sentence");
      if (sentence) sentence.focus();
    }
    if (state.chatFocus) {
      state.chatFocus = false;
      const input = document.getElementById("chat-input");
      if (input) input.focus();
    }
    const shell = app.querySelector(".shell, .phone");
    const blocked = state.photoOpen || state.confirmDelete || (state.settingsOpen && !phoneShell());
    if (shell) shell.inert = blocked;
    if (state.confirmDelete) {
      const danger = app.querySelector(".confirm-danger");
      if (danger) danger.focus();
      return;
    }
    if (state.settingsOpen) {
      const close = app.querySelector('.settings-head [data-action="close-settings"]');
      if (close) close.focus();
      return;
    }
    if (state.photoOpen) {
      const close = app.querySelector(".photo-full-close");
      if (close) close.focus();
    }
    const doc = app.querySelector("[data-doc-enter]");
    if (doc) {
      const settle = function () {
        doc.classList.remove("doc-enter");
        doc.removeAttribute("data-doc-enter");
        doc.removeEventListener("animationend", settle);
      };
      doc.addEventListener("animationend", settle);
    }
    applyShellSettled();
    if (state.docFocus && state.screen === "revisit") applyDocFocusSettled();
    repairPhotoPlaces();
    scheduleAutoTag();
  }

  function openPhoto(mediaId) {
    const memory = current();
    if (!memory || state.photoOpen) return;
    const item = findAttachment(memory, mediaId) ||
      memoryAttachments(memory).find(function (row) { return row.kind === "photo"; });
    if (!item || item.kind !== "photo") return;
    state.photoOpen = true;
    state.photoOpenId = item.id;
    if (!document.getElementById("photo-full")) {
      app.insertAdjacentHTML("beforeend", photoFullHtml());
    }
    const shell = app.querySelector(".shell");
    if (shell) shell.inert = true;
    const close = app.querySelector(".photo-full-close");
    if (close) close.focus();
  }

  function closePhoto() {
    if (!state.photoOpen) return;
    state.photoOpen = false;
    state.photoOpenId = null;
    const layer = document.getElementById("photo-full");
    if (layer) layer.remove();
    const shell = app.querySelector(".shell");
    if (shell) shell.inert = false;
    const opener = app.querySelector('[data-action="open-photo"]');
    if (opener) opener.focus();
  }

  const phoneScroll = { today: 0, chat: 0, record: 0, memory: 0, find: 0, settings: 0 };
  let phoneTabIndex = -1;

  function currentPhoneTab() {
    if (state.screen === "chat") return 0;
    if (state.screen === "record") return 2;
    return 1;
  }

  function settlePhoneTab() {
    const lens = app.querySelector(".phone-tab-lens");
    if (!lens) return;
    const to = currentPhoneTab();
    const from = phoneTabIndex < 0 ? to : phoneTabIndex;
    const reduce = document.documentElement.classList.contains("reduce-motion") ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const shift = function (index) {
      return "translate3d(" + (index * 100) + "%,0,0)";
    };
    lens.style.transition = "none";
    lens.style.transform = shift(from);
    if (!reduce && from !== to) {
      void lens.offsetWidth;
      lens.style.transition = "transform 420ms cubic-bezier(0.22, 1.12, 0.36, 1)";
      lens.style.transform = shift(to);
    } else {
      lens.style.transform = shift(to);
    }
    phoneTabIndex = to;
  }

  function phoneShell() {
    return window.matchMedia("(hover: none) and (pointer: coarse)").matches;
  }

  function rememberPhoneScroll() {
    const body = app.querySelector(".phone-body");
    if (!body || !body.dataset.screen) return;
    phoneScroll[body.dataset.screen] = body.scrollTop;
  }

  function restorePhoneScroll() {
    const body = app.querySelector(".phone-body");
    if (!body || !body.dataset.screen) return;
    body.scrollTop = phoneScroll[body.dataset.screen] || 0;
  }

  function phoneBackButton(action) {
    return iconButton(action, t("back"), "back");
  }

  const TAB_ICONS = {
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11.15 3.55a1.25 1.25 0 0 1 1.7 0l7.15 6.25c.32.28.5.69.5 1.12V19a2 2 0 0 1-2 2h-3.55a1 1 0 0 1-1-1v-4.15a.85.85 0 0 0-.85-.85h-2.2a.85.85 0 0 0-.85.85V20a1 1 0 0 1-1 1H5.5a2 2 0 0 1-2-2v-8.08c0-.43.18-.84.5-1.12z"/></svg>',
    chat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.15 4.15h11.7A2.15 2.15 0 0 1 20 6.3v6.15a2.15 2.15 0 0 1-2.15 2.15H10.1L5.7 18.05v-3.45H6.15A2.15 2.15 0 0 1 4 12.45V6.3a2.15 2.15 0 0 1 2.15-2.15z"/></svg>',
    mic: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.15a3.05 3.05 0 0 0-3.05 3.05v5.15a3.05 3.05 0 0 0 6.1 0V6.2A3.05 3.05 0 0 0 12 3.15z"/><path d="M6.95 11.15a.95.95 0 0 0-1.9 0 6.95 6.95 0 0 0 5.95 6.88V20H9.15a.95.95 0 1 0 0 1.9h5.7a.95.95 0 1 0 0-1.9H13v-1.97a6.95 6.95 0 0 0 5.95-6.88.95.95 0 1 0-1.9 0 5.05 5.05 0 0 1-10.1 0z"/></svg>'
  };

  function phoneTab(action, name, label, on) {
    return '<button type="button" class="phone-tab' + (on ? " is-on" : "") + '" data-action="' + action + '"' +
      ' aria-label="' + esc(label) + '"' +
      (on ? ' aria-current="page"' : "") + ">" +
      (TAB_ICONS[name] || ICONS[name]) + "<span>" + esc(label) + "</span></button>";
  }

  function phoneTabsHtml() {
    const chatOn = state.screen === "chat";
    const recordOn = state.screen === "record";
    const from = phoneTabIndex < 0 ? (chatOn ? 0 : recordOn ? 2 : 1) : phoneTabIndex;
    return '<nav class="phone-tabs" aria-label="' + esc(t("memory")) + '">' +
      '<span class="phone-tab-lens" style="transform:translate3d(' + (from * 100) + '%,0,0)"></span>' +
      phoneTab("go-chat", "chat", t("chat"), chatOn) +
      phoneTab("go-home", "home", t("today"), !chatOn && !recordOn) +
      phoneTab("go-record", "mic", t("record"), recordOn) +
      "</nav>";
  }

  function phoneFrame(screen, headHtml, bodyHtml, tabs) {
    const focus = screen === "memory" && state.docFocus ? " is-focus" : "";
    const chat = screen === "chat" ? " phone-chat" : "";
    const diary = screen === "record" ? " phone-diary" : "";
    return '<div class="phone' + focus + chat + diary + '">' +
      headHtml +
      bodyHtml +
      (tabs ? phoneTabsHtml() : "") +
      "</div>";
  }

  function phoneTodayBar() {
    return '<header class="phone-top">' +
      '<div class="phone-cluster">' +
      iconButton("open-settings", t("settings"), "settings") +
      railSyncHtml() +
      "</div>" +
      '<div class="view-bar" role="toolbar" aria-label="' + esc(t("timeline")) + '">' +
      viewButton("view-timeline", "timeline", t("timeline"), "timeline") +
      viewButton("view-media", "photo", t("media"), "media") +
      viewButton("view-calendar", "calendar", t("calendar"), "calendar") +
      "</div>" +
      '<div class="phone-cluster">' +
      iconButton("go-find", t("find"), "find") +
      '<button type="button" class="icon-btn add-btn" data-action="go-capture" aria-label="' + esc(t("addEntry")) + '">' +
      ICONS.plus + "</button>" +
      "</div></header>";
  }

  function phoneTodayHtml() {
    const list = state.listView === "timeline"
      ? '<div class="phone-prompt">' + promptCardHtml() + "</div>" + entryListHtml(state.activeId)
      : midBodyHtml();
    return phoneFrame(
      "today",
      phoneTodayBar(),
      '<div class="phone-body" data-screen="today">' + list + "</div>",
      true
    );
  }

  function phoneUtilityBar(label) {
    return '<header class="phone-top"' + (label ? ' aria-label="' + esc(label) + '"' : "") + ">" +
      '<div class="phone-cluster">' +
      iconButton("open-settings", t("settings"), "settings") +
      railSyncHtml() +
      "</div></header>";
  }

  function phoneChatBar() {
    return phoneUtilityBar(t("chat"));
  }

  function phoneChatHtml() {
    const chatOn = state.listening && state.listenMode === "chat";
    const micLabel = chatOn ? t("stopListen") : t("listen");
    const body = '<div class="phone-body" data-screen="chat"><div class="chat-workspace">' +
      '<div class="chat-log" id="chat-log">' + chatLogHtml() + "</div>" +
      '<form class="chat-form" data-form="chat">' +
      '<label class="sr-only" for="chat-input">' + esc(t("chatPlace")) + "</label>" +
      '<input id="chat-input" name="text" type="text" value="' + esc(state.chatDraft) + '" placeholder="' +
        esc(chatOn ? t("listening") : t("chatPlace")) + '" autocomplete="off"' +
        (chatOn || !state.chatFocus ? " readonly" : "") + ">" +
      '<button type="button" class="icon-btn chat-mic' + (chatOn ? " is-on" : "") +
        '" data-action="toggle-listen" aria-label="' + esc(micLabel) + '" title="' + esc(micLabel) + '"' +
        (chatOn ? ' aria-pressed="true"' : ' aria-pressed="false"') + ">" +
        ICONS.mic + "</button>" +
      '<button type="submit" class="icon-btn chat-send" aria-label="' + esc(t("save")) + '">' + ICONS.send + "</button>" +
      "</form></div></div>";
    return phoneFrame("chat", phoneChatBar(), body, true);
  }

  function diaryNotice() {
    if (state.oneTapStatus === "fail") return state.oneTapNote || t("recordDenied");
    if (state.oneTapStatus === "savefail") return t("recordSaveFail");
    return "";
  }

  function diaryListHtml() {
    const rows = memories.filter(function (memory) { return memory.audio; });
    if (!rows.length) return "";
    const items = rows.map(function (memory) {
      return '<div class="record-item">' +
        '<div class="record-info"><span class="record-when">' + esc(formatWhen(memory.createdAt)) +
        '</span><span class="record-time">' + esc(formatTime(memory.createdAt)) + "</span></div>" +
        '<audio controls preload="none" src="' + urlFor(memory.id + ":audio", memory.audio) + '"></audio>' +
        '<button type="button" class="record-delete" data-action="delete-recording" data-id="' +
        esc(memory.id) + '" aria-label="' + esc(t("deleteConfirm")) + '">' + ICONS.trash + "</button>" +
        "</div>";
    }).join("");
    return '<div id="recordings-list"><div id="list-container">' + items + "</div></div>";
  }

  function phoneRecordHtml() {
    const on = oneTapOn;
    const label = on ? t("recordStop") : t("recordStart");
    const lines = on
      ? esc(t("recordBusyTop")) + "<br>" + esc(t("recordBusyBottom"))
      : esc(t("recordIdleTop")) + "<br>" + esc(t("recordIdleBottom"));
    const notice = diaryNotice();
    const body = '<div class="phone-body" data-screen="record"><div class="diary">' +
      '<button type="button" id="recordBtn" class="diary-btn' + (on ? " recording" : "") +
      '" data-action="toggle-record" aria-pressed="' + (on ? "true" : "false") +
      '" aria-label="' + esc(label) + '">' + lines + "</button>" +
      (notice ? '<div class="diary-status" role="status">' + esc(notice) + "</div>" : "") +
      diaryListHtml() +
      "</div></div>";
    return phoneFrame("record", phoneUtilityBar(t("record")), body, true);
  }

  function phoneFindHtml() {
    const bar = '<header class="phone-top">' +
      phoneBackButton("go-home") +
      '<h1 class="phone-title">' + esc(t("find")) + "</h1></header>";
    return phoneFrame(
      "find",
      bar,
      '<div class="phone-body phone-find" data-screen="find">' + findInnerHtml() + "</div>",
      false
    );
  }

  function phoneMemoryHtml() {
    const memory = current();
    if (!memory) return phoneTodayHtml();
    const focusLabel = state.docFocus ? t("exitFocus") : t("focusMode");
    const bar = '<header class="phone-top doc-bar">' +
      '<div class="doc-bar-side doc-bar-left">' +
      (state.docFocus ? "" : phoneBackButton("go-home")) +
      "</div>" +
      docTimeHtml(memory) +
      '<div class="doc-bar-side doc-bar-right">' +
      iconButton("ask-delete", state.prefs.lang === "en" ? "Delete" : "删掉", "trash") +
      iconButton("toggle-focus", focusLabel, "focus", state.docFocus) +
      '<button type="button" class="icon-btn add-btn" data-action="go-capture" aria-label="' + esc(t("addEntry")) + '">' +
      ICONS.plus + "</button>" +
      "</div></header>" +
      docToolbarHtml();
    return phoneFrame(
      "memory",
      bar,
      '<div class="phone-body panel-body" data-screen="memory">' + memoryCardHtml(memory) + "</div>",
      false
    );
  }

  function phoneSettingsHtml() {
    const bar = '<header class="phone-top settings-head">' +
      phoneBackButton("close-settings") +
      "<h2>" + esc(settingsTitle()) + "</h2></header>" +
      '<div class="phone-settings-nav">' +
      settingsNavItem("account", t("account")) +
      settingsNavItem("appearance", t("appearance")) +
      settingsNavItem("privacy", t("privacy")) +
      "</div>";
    return phoneFrame(
      "settings",
      bar,
      '<div class="phone-body" data-screen="settings">' + settingsBodyHtml() + "</div>",
      false
    );
  }

  function phoneHtml() {
    if (state.settingsOpen) return phoneSettingsHtml();
    if (state.screen === "chat") return phoneChatHtml();
    if (state.screen === "record") return phoneRecordHtml();
    if (state.screen === "find") return phoneFindHtml();
    if (state.screen === "revisit" && current()) return phoneMemoryHtml();
    return phoneTodayHtml();
  }

  function renderPhone() {
    rememberPhoneScroll();
    const focusExit = state.docFocus && state.screen === "revisit" && !state.settingsOpen
      ? '<button type="button" class="focus-exit" data-action="toggle-focus" aria-label="' +
        esc(t("exitFocus")) + '">' + ICONS.close + "</button>"
      : "";
    app.innerHTML = phoneHtml() + focusExit + photoFullHtml() + confirmDeleteHtml();
    restorePhoneScroll();
    finishRender();
  }

  function render() {
    applyTheme();
    applyA11y();
    document.documentElement.classList.toggle("is-phone", phoneShell());
    if (!phoneShell() && state.screen === "record") state.screen = "home";
    if (!phoneShell() && oneTapOn) stopOneTap(true);
    if (phoneShell()) {
      renderPhone();
      return;
    }
    const shellClass = "shell" +
      (state.railOpen ? "" : " rail-closed") +
      (state.docFocus && state.screen === "revisit" ? " is-focusing" : "");
    app.innerHTML = '<div class="' + shellClass + '">' + railHtml() + midHtml() + panelHtml() + "</div>" +
      (state.docFocus && state.screen === "revisit"
        ? '<button type="button" class="focus-exit" data-action="toggle-focus" aria-label="' +
          esc(t("exitFocus")) + '">' + ICONS.close + "</button>"
        : "") +
      settingsHtml() + photoFullHtml() + confirmDeleteHtml();
    finishRender();
  }

  function renderChat() {
    if (state.screen !== "chat") {
      render();
      return;
    }
    const log = document.getElementById("chat-log");
    const input = document.getElementById("chat-input");
    if (!log || !input) {
      render();
      return;
    }
    log.innerHTML = chatLogHtml();
    log.scrollTop = log.scrollHeight;
    input.value = state.chatDraft;
    if (state.chatFocus) {
      state.chatFocus = false;
      input.focus();
    }
  }

  function goRecord() {
    pause();
    stopChatListen();
    state.photoOpen = false;
    state.docFocus = false;
    state.screen = "record";
    state.chatFocus = false;
    state.message = "";
    render();
  }

  function goChat() {
    pause();
    leaveOneTap();
    stopChatListen();
    state.photoOpen = false;
    state.screen = "chat";
    state.chatFocus = false;
    state.message = "";
    render();
    suppressChatFocus();
  }

  let chatBlurUntil = 0;

  function suppressChatFocus() {
    chatBlurUntil = Date.now() + 500;
    const blur = function () {
      if (Date.now() > chatBlurUntil) return;
      const input = document.getElementById("chat-input");
      if (input && document.activeElement === input) input.blur();
    };
    blur();
    window.setTimeout(blur, 0);
    window.setTimeout(blur, 60);
    window.setTimeout(blur, 350);
  }

  function askChat(raw) {
    const text = String(raw || "").trim();
    if (!text) return;
    state.chatDraft = "";
    state.chat.push({ role: "user", text: text });
    const answer = localChatAnswer(detectChatIntent(text));
    state.chat.push({ role: "assistant", text: answer.text });
    if (answer.ids && answer.ids.length) {
      state.chat.push({ role: "hits", ids: answer.ids });
    }
    say(answer.text.split("\n")[0]);
    state.chatFocus = true;
    renderChat();
  }

  let recognition = null;
  let mediaStream = null;
  let mediaRecorder = null;
  let audioChunks = [];
  let spokenFinal = "";
  let listenTake = 0;

  function speechEngine() {
    return window.SpeechRecognition || window.webkitSpeechRecognition || null;
  }

  function pickMime() {
    if (!window.MediaRecorder || !MediaRecorder.isTypeSupported) return "";
    const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const types = ios
      ? ["audio/mp4", "audio/aac", "audio/webm"]
      : ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"];
    return types.find(function (type) { return MediaRecorder.isTypeSupported(type); }) || "";
  }

  function openRecorder(stream) {
    const mime = pickMime();
    if (mime) {
      try {
        return new MediaRecorder(stream, { mimeType: mime });
      } catch (error) {}
    }
    return new MediaRecorder(stream);
  }

  function askMic() {
    const devices = navigator.mediaDevices;
    if (!devices || !devices.getUserMedia) return Promise.reject(new Error("unsupported"));
    try {
      return devices.getUserMedia({ audio: true });
    } catch (error) {
      return Promise.reject(error);
    }
  }

  function releaseMedia() {
    if (mediaStream) {
      mediaStream.getTracks().forEach(function (track) { track.stop(); });
    }
    mediaStream = null;
    mediaRecorder = null;
    audioChunks = [];
  }

  function stopRecognitionOnly() {
    if (!recognition) return;
    recognition.onresult = null;
    recognition.onerror = null;
    recognition.onend = null;
    try { recognition.abort(); } catch (error) {
      try { recognition.stop(); } catch (err) {}
    }
    recognition = null;
  }

  function stopRecorder() {
    return new Promise(function (resolve) {
      if (!mediaRecorder || mediaRecorder.state === "inactive") {
        releaseMedia();
        resolve(null);
        return;
      }
      const mime = mediaRecorder.mimeType || pickMime() || "audio/webm";
      mediaRecorder.onstop = function () {
        const blob = new Blob(audioChunks, { type: mime });
        releaseMedia();
        resolve(blob.size >= 800 ? blob : null);
      };
      try {
        mediaRecorder.stop();
      } catch (error) {
        releaseMedia();
        resolve(null);
      }
    });
  }

  async function startRecorder() {
    if (!window.isSecureContext || !navigator.mediaDevices || !window.MediaRecorder) {
      return false;
    }
    mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const mime = pickMime();
    mediaRecorder = new MediaRecorder(mediaStream, mime ? { mimeType: mime } : undefined);
    audioChunks = [];
    mediaRecorder.ondataavailable = function (event) {
      if (event.data && event.data.size) audioChunks.push(event.data);
    };
    mediaRecorder.start(250);
    return true;
  }

  let oneRecorder = null;
  let oneStream = null;
  let oneChunks = [];
  let oneTapOn = false;
  let oneTapStopping = false;

  function releaseOneTap() {
    if (oneStream) {
      oneStream.getTracks().forEach(function (track) { track.stop(); });
    }
    oneStream = null;
    oneRecorder = null;
    oneChunks = [];
  }

  function stopOneRecorder() {
    return new Promise(function (resolve) {
      if (!oneRecorder || oneRecorder.state === "inactive") {
        releaseOneTap();
        resolve(null);
        return;
      }
      const mime = oneRecorder.mimeType || pickMime() || "audio/webm";
      oneRecorder.onstop = function () {
        const blob = new Blob(oneChunks, { type: mime });
        releaseOneTap();
        resolve(blob.size > 0 ? blob : null);
      };
      try {
        oneRecorder.stop();
      } catch (error) {
        releaseOneTap();
        resolve(null);
      }
    });
  }

  function micDenied(error) {
    const name = error && error.name;
    return name === "NotAllowedError" || name === "PermissionDeniedError" || name === "SecurityError";
  }

  function dropStream(pending) {
    if (!pending || !pending.then) return;
    pending.then(function (stream) {
      stream.getTracks().forEach(function (track) { track.stop(); });
    }, function () {});
  }

  let savedAudio = null;

  function savedAudioContext() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!savedAudio) savedAudio = new Ctx();
    return savedAudio;
  }

  function armSavedSound() {
    const ctx = savedAudioContext();
    if (ctx && ctx.state === "suspended" && ctx.resume) ctx.resume();
    if (!window.speechSynthesis) return;
    try {
      if (window.speechSynthesis.resume) window.speechSynthesis.resume();
      const prime = new SpeechSynthesisUtterance(" ");
      prime.volume = 0;
      prime.lang = "en-US";
      window.speechSynthesis.speak(prime);
    } catch (error) {}
  }

  function playSavedChime() {
    const ctx = savedAudioContext();
    if (!ctx) return;
    const start = ctx.currentTime + 0.02;
    [523.25, 659.25, 783.99].forEach(function (freq, index) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      const at = start + index * 0.11;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.12, at + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(at);
      osc.stop(at + 0.22);
    });
  }

  function speakSaved() {
    playSavedChime();
    if (!window.speechSynthesis) return;
    window.setTimeout(function () {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance("Saved");
        utterance.lang = "en-US";
        utterance.rate = 0.95;
        window.speechSynthesis.speak(utterance);
      } catch (error) {}
    }, 420);
  }

  async function persistOneTap(blob) {
    const record = ensureMemoryShape({
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      takenAt: null,
      text: "",
      note: "",
      prompt: "",
      promptIndex: -1,
      audio: blob,
      photo: null,
      video: null,
      place: await devicePlace(),
      tags: []
    });
    await putRecord(record);
    await refresh();
  }

  async function stopOneTap(discard) {
    if (!oneTapOn || oneTapStopping) return;
    oneTapOn = false;
    oneTapStopping = true;
    if (!discard) {
      state.oneTapStatus = "saving";
      render();
    }
    const blob = await stopOneRecorder();
    oneTapStopping = false;
    if (!discard && blob) {
      try {
        await persistOneTap(blob);
        state.oneTapStatus = "saved";
        say("✅ Saved locally!");
        speakSaved();
      } catch (error) {
        state.oneTapStatus = "savefail";
        state.oneTapNote = "";
        say(t("recordSaveFail"));
      }
    } else if (!discard) {
      state.oneTapStatus = "savefail";
      state.oneTapNote = "";
      say(t("recordSaveFail"));
    } else if (state.oneTapStatus === "recording" || state.oneTapStatus === "saving") {
      state.oneTapStatus = "idle";
    }
    render();
  }

  async function startOneTap(pending) {
    if (oneTapOn || oneTapStopping) {
      dropStream(pending);
      return;
    }
    if (state.listening) await stopListen(true);
    if (!window.isSecureContext || !window.MediaRecorder) {
      dropStream(pending);
      state.oneTapStatus = "fail";
      state.oneTapNote = t("recordUnsupported");
      say(state.oneTapNote);
      render();
      return;
    }
    try {
      oneStream = await pending;
      oneRecorder = openRecorder(oneStream);
      oneChunks = [];
      oneRecorder.ondataavailable = function (event) {
        if (event.data && event.data.size) oneChunks.push(event.data);
      };
      oneRecorder.start();
    } catch (error) {
      releaseOneTap();
      state.oneTapStatus = "fail";
      state.oneTapNote = micDenied(error) ? t("recordDenied") : t("recordUnsupported");
      say(state.oneTapNote);
      render();
      return;
    }
    oneTapOn = true;
    state.oneTapStatus = "recording";
    state.oneTapNote = "";
    say(state.prefs.lang === "en" ? "Recording…" : "正在录音…");
    render();
  }

  function toggleOneTap() {
    armSavedSound();
    if (oneTapOn) stopOneTap(false);
    else startOneTap(askMic());
  }

  function leaveOneTap() {
    if (oneTapOn) stopOneTap(false);
  }

  function paintListenControls() {
    const chatOn = state.listening && state.listenMode === "chat";
    const docOn = state.listening && state.listenMode === "doc";
    const btn = app.querySelector(".chat-mic");
    const input = document.getElementById("chat-input");
    if (btn) {
      const label = chatOn ? t("stopListen") : t("listen");
      btn.classList.toggle("is-on", chatOn);
      btn.setAttribute("aria-label", label);
      btn.setAttribute("title", label);
      btn.setAttribute("aria-pressed", chatOn ? "true" : "false");
    }
    if (input) {
      input.placeholder = chatOn ? t("listening") : t("chatPlace");
      input.readOnly = chatOn;
    }
    const docMic = app.querySelector('[data-action="toggle-doc-listen"]');
    if (docMic) {
      const label = docOn ? t("stopListen") : t("listen");
      docMic.classList.toggle("is-on", docOn);
      docMic.setAttribute("aria-label", label);
      docMic.setAttribute("title", label);
      docMic.setAttribute("aria-pressed", docOn ? "true" : "false");
    }
  }

  function looksLikeQuery(text) {
    const intent = detectChatIntent(text);
    if (intent.kind !== "ask") return true;
    if (/[？?]/.test(text)) return true;
    if (/(什么|怎么|怎样|为何|为什么|哪|吗|呢|能不能|可不可以|有没有|帮我找|查找|搜索|how|what|where|when|why|which|\bfind\b|\bsearch\b)/i.test(text)) {
      return true;
    }
    return false;
  }

  async function commitDocVoice(text, audioBlob) {
    const memory = current();
    if (!memory || state.screen !== "revisit") return;
    if (!text && !audioBlob) {
      say(t("voiceTooShort"));
      return;
    }
    if (text) {
      const prev = memory.text || "";
      const plain = stripHtml(prev);
      if (!plain) {
        memory.text = text;
      } else if (/<[a-z][\s\S]*>/i.test(prev)) {
        memory.text = prev + "<p>" + esc(text) + "</p>";
      } else {
        memory.text = prev + "\n" + text;
      }
    }
    if (audioBlob) memory.audio = audioBlob;
    state.revealed = true;
    await putRecord(memory);
    await refresh();
    render();
    say(text && audioBlob ? t("voiceSaved") : audioBlob ? t("voiceAudioOnly") : "已写入文字");
  }

  async function commitChatVoice(text, audioBlob) {
    if (!text && !audioBlob) {
      say(t("voiceTooShort"));
      return;
    }
    if (text && looksLikeQuery(text)) {
      state.chatDraft = text;
      askChat(text);
      return;
    }
    try {
      await saveNew({
        text: text || "",
        audio: audioBlob || null,
        wantHere: true
      });
      if (audioBlob && text) say(t("voiceSaved"));
      else if (audioBlob) say(t("voiceAudioOnly"));
    } catch (error) {
      state.message = "没能保存。";
      say(state.message);
      render();
    }
  }

  async function stopListen(discard) {
    const mode = state.listenMode;
    const wasListening = state.listening;
    const text = spokenFinal.trim();
    const myTake = ++listenTake;
    state.listening = false;
    state.listenMode = null;
    stopRecognitionOnly();
    const audioBlob = await stopRecorder();
    if (myTake !== listenTake) return;
    spokenFinal = "";
    if (wasListening) paintListenControls();
    if (discard) return;
    if (mode === "doc") await commitDocVoice(text, audioBlob);
    else if (mode === "chat") await commitChatVoice(text, audioBlob);
  }

  function stopChatListen() {
    stopListen(true);
  }

  async function startListen(mode) {
    if (!window.isSecureContext) {
      say(t("speechUnsupported"));
      return;
    }
    const SR = speechEngine();
    const canRecord = !!(navigator.mediaDevices && window.MediaRecorder);
    if (!SR && !canRecord) {
      say(t("speechUnsupported"));
      return;
    }
    await stopListen(true);
    const myTake = ++listenTake;
    spokenFinal = "";
    try {
      if (canRecord) await startRecorder();
    } catch (error) {
      releaseMedia();
      say(t("speechDenied"));
      return;
    }
    if (myTake !== listenTake) {
      releaseMedia();
      return;
    }
    state.listening = true;
    state.listenMode = mode;
    paintListenControls();
    say(t("listening"));

    if (!SR) return;

    recognition = new SR();
    recognition.lang = state.prefs.lang === "en" ? "en-US" : "zh-CN";
    recognition.interimResults = true;
    recognition.continuous = true;
    recognition.maxAlternatives = 1;

    recognition.onresult = function (event) {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const piece = event.results[i][0].transcript;
        if (event.results[i].isFinal) spokenFinal += piece;
        else interim += piece;
      }
      const shown = (spokenFinal + interim).trim();
      if (mode === "chat") {
        const input = document.getElementById("chat-input");
        state.chatDraft = shown;
        if (input) input.value = shown;
      }
    };

    recognition.onerror = function (event) {
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        stopListen(true);
        say(t("speechDenied"));
      } else if (event.error !== "aborted" && event.error !== "no-speech") {
        /* keep recorder running; user can still stop to save audio */
      }
    };

    recognition.onend = function () {
      if (!state.listening || state.listenMode !== mode || !recognition) return;
      try { recognition.start(); } catch (error) {}
    };

    try {
      recognition.start();
    } catch (error) {
      /* recorder alone is still useful */
    }
  }

  function toggleListen(mode) {
    if (state.listening && state.listenMode === mode) stopListen(false);
    else startListen(mode);
  }

  function toggleChatListen() {
    toggleListen("chat");
  }

  function toggleDocListen() {
    toggleListen("doc");
  }

  function goRevisit(id) {
    pause();
    leaveOneTap();
    stopChatListen();
    if (id) state.activeId = id;
    state.photoOpen = false;
    state.screen = "revisit";
    state.revealed = false;
    state.confirmDelete = false;
    state.message = "";
    state.draft = "";
    render();
  }

  function goHome() {
    pause();
    leaveOneTap();
    stopChatListen();
    state.photoOpen = false;
    state.docFocus = false;
    state.screen = "home";
    state.revealed = false;
    state.confirmDelete = false;
    state.message = "";
    state.draft = "";
    lastDocId = null;
    render();
  }

  const FOCUS_EASE = "cubic-bezier(0.22, 1.18, 0.36, 1)";
  function focusMs() {
    return state.prefs.reduceMotion ? 0 : 480;
  }
  let focusTimer = 0;

  /* Day One PrivateLayout: x spring stiffness 500 / damping 40 */
  const RAIL_W = 300;
  const MID_W = 340;
  let shellSpring = null;

  function deskShell() {
    return window.matchMedia("(min-width: 901px)").matches;
  }

  function shellTargets(open) {
    return open
      ? { railX: 0, midL: RAIL_W, panelL: RAIL_W + MID_W }
      : { railX: -RAIL_W, midL: 0, panelL: MID_W };
  }

  function readTranslateX(el) {
    const tr = getComputedStyle(el).transform;
    if (!tr || tr === "none") return 0;
    const parts = tr.replace(/^matrix3d\(|^matrix\(|\)$/g, "").split(",");
    if (parts.length === 6) return parseFloat(parts[4]) || 0;
    if (parts.length === 16) return parseFloat(parts[12]) || 0;
    return 0;
  }

  function paintShellLayout(values) {
    const shell = app.querySelector(".shell");
    const rail = app.querySelector(".rail");
    const mid = app.querySelector(".mid");
    const panel = app.querySelector(".panel");
    if (!shell || !rail || !mid || !panel || !deskShell()) return;
    shell.classList.add("shell-desk");
    rail.style.transform = "translate3d(" + values.railX + "px,0,0)";
    mid.style.left = values.midL + "px";
    panel.style.left = values.panelL + "px";
  }

  function clearShellLayout() {
    const shell = app.querySelector(".shell");
    const rail = app.querySelector(".rail");
    const mid = app.querySelector(".mid");
    const panel = app.querySelector(".panel");
    if (shell) shell.classList.remove("shell-desk");
    if (rail) rail.style.transform = "";
    if (mid) mid.style.left = "";
    if (panel) panel.style.left = "";
  }

  function stopShellSpring() {
    if (shellSpring && shellSpring.cancel) shellSpring.cancel();
    shellSpring = null;
  }

  function springGroup(from, to, opts) {
    const keys = Object.keys(to);
    const nodes = {};
    keys.forEach(function (key) {
      nodes[key] = { value: from[key], velocity: 0 };
    });
    const stiffness = opts.stiffness || 500;
    const damping = opts.damping || 40;
    let raf = 0;
    let last = performance.now();
    let alive = true;
    function tick(now) {
      if (!alive) return;
      const dt = Math.min(0.032, (now - last) / 1000) || 0.016;
      last = now;
      const out = {};
      let settled = true;
      keys.forEach(function (key) {
        const node = nodes[key];
        const target = to[key];
        const force = -stiffness * (node.value - target);
        const accel = force - damping * node.velocity;
        node.velocity += accel * dt;
        node.value += node.velocity * dt;
        out[key] = node.value;
        if (Math.abs(target - node.value) > 0.2 || Math.abs(node.velocity) > 0.2) {
          settled = false;
        }
      });
      if (settled) {
        opts.onUpdate(to);
        if (opts.onComplete) opts.onComplete();
        return;
      }
      opts.onUpdate(out);
      raf = window.requestAnimationFrame(tick);
    }
    raf = window.requestAnimationFrame(tick);
    return {
      cancel: function () {
        alive = false;
        window.cancelAnimationFrame(raf);
      }
    };
  }

  function applyShellSettled() {
    stopShellSpring();
    const shell = app.querySelector(".shell");
    if (shell) shell.classList.toggle("rail-closed", !state.railOpen);
    if (!deskShell()) {
      clearShellLayout();
      return;
    }
    paintShellLayout(shellTargets(state.railOpen));
  }

  function toggleRail() {
    if (state.docFocus) return;
    const next = !state.railOpen;
    state.railOpen = next;
    const shell = app.querySelector(".shell");
    const btn = app.querySelector('[data-action="toggle-rail"]');
    if (shell) shell.classList.toggle("rail-closed", !next);
    if (btn) {
      btn.classList.toggle("is-on", next);
      btn.setAttribute("aria-pressed", next ? "true" : "false");
      btn.setAttribute("aria-label", next ? t("toggleRail") : t("openRail"));
    }
    if (!deskShell()) return;
    if (state.prefs.reduceMotion) {
      applyShellSettled();
      return;
    }

    const rail = app.querySelector(".rail");
    const mid = app.querySelector(".mid");
    const panel = app.querySelector(".panel");
    if (!rail || !mid || !panel) return;

    const from = {
      railX: readTranslateX(rail),
      midL: parseFloat(mid.style.left),
      panelL: parseFloat(panel.style.left)
    };
    if (!isFinite(from.midL)) from.midL = mid.getBoundingClientRect().left;
    if (!isFinite(from.panelL)) from.panelL = panel.getBoundingClientRect().left;
    const to = shellTargets(next);
    stopShellSpring();
    shellSpring = springGroup(from, to, {
      stiffness: 500,
      damping: 40,
      onUpdate: paintShellLayout,
      onComplete: function () { shellSpring = null; }
    });
  }

  function focusTargetRect() {
    const width = Math.min(720, window.innerWidth);
    return {
      left: Math.max(0, (window.innerWidth - width) / 2),
      top: 40,
      width: width,
      height: Math.max(240, window.innerHeight - 40)
    };
  }

  function panelReturnRect() {
    const shell = app.querySelector(".shell");
    const mid = app.querySelector(".mid");
    if (!shell || !mid) {
      return { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };
    }
    const shellRect = shell.getBoundingClientRect();
    const midRect = mid.getBoundingClientRect();
    return {
      left: midRect.right,
      top: shellRect.top,
      width: Math.max(280, shellRect.right - midRect.right),
      height: shellRect.height
    };
  }

  function paintPanelBox(panel, box, extras) {
    panel.style.position = "fixed";
    panel.style.left = box.left + "px";
    panel.style.top = box.top + "px";
    panel.style.width = box.width + "px";
    panel.style.height = box.height + "px";
    panel.style.maxWidth = "none";
    panel.style.margin = "0";
    panel.style.zIndex = "40";
    if (extras) {
      if (extras.radius != null) panel.style.borderRadius = extras.radius;
      if (extras.shadow != null) panel.style.boxShadow = extras.shadow;
      if (extras.bg != null) panel.style.backgroundColor = extras.bg;
    }
  }

  function clearPanelBox(panel) {
    panel.style.position = "";
    panel.style.left = "";
    panel.style.top = "";
    panel.style.width = "";
    panel.style.height = "";
    panel.style.maxWidth = "";
    panel.style.margin = "";
    panel.style.zIndex = "";
    panel.style.borderRadius = "";
    panel.style.boxShadow = "";
    panel.style.backgroundColor = "";
    panel.style.transition = "";
  }

  function applyDocFocusSettled() {
    const panel = app.querySelector(".panel-doc");
    const shell = app.querySelector(".shell");
    if (!panel || !shell || !state.docFocus) return;
    shell.classList.add("is-focusing");
    panel.classList.add("is-doc-focus");
    panel.style.transition = "none";
    paintPanelBox(panel, focusTargetRect(), {
      radius: "6px 6px 0 0",
      shadow: "10px 10px 20px rgba(0,0,0,0.2)",
      bg: "var(--focus-surface)"
    });
    panel.offsetHeight;
    panel.style.transition = "";
  }

  function toggleDocFocus() {
    if (state.screen !== "revisit" || !current()) return;
    if (phoneShell()) {
      state.docFocus = !state.docFocus;
      render();
      return;
    }
    const panel = app.querySelector(".panel-doc");
    const shell = app.querySelector(".shell");
    if (!panel || !shell) return;
    window.clearTimeout(focusTimer);

    if (!state.docFocus) {
      const from = panel.getBoundingClientRect();
      state.docFocus = true;
      shell.classList.add("is-focusing");
      panel.classList.add("is-doc-focus");
      paintPanelBox(panel, {
        left: from.left,
        top: from.top,
        width: from.width,
        height: from.height
      }, { radius: "0px", shadow: "none", bg: "var(--panel)" });
      panel.offsetHeight;
      const to = focusTargetRect();
      const ms = focusMs();
      panel.style.transition =
        "left " + ms + "ms " + FOCUS_EASE +
        ", top " + ms + "ms " + FOCUS_EASE +
        ", width " + ms + "ms " + FOCUS_EASE +
        ", height " + ms + "ms " + FOCUS_EASE +
        ", border-radius " + ms + "ms " + FOCUS_EASE +
        ", background-color 320ms ease, box-shadow 320ms ease";
      paintPanelBox(panel, to, {
        radius: "6px 6px 0 0",
        shadow: "10px 10px 20px rgba(0,0,0,0.2)",
        bg: "var(--focus-surface)"
      });
      const btn = panel.querySelector('[data-action="toggle-focus"]');
      if (btn) {
        btn.setAttribute("aria-label", t("exitFocus"));
        btn.classList.add("is-on");
        btn.setAttribute("aria-pressed", "true");
      }
      const left = panel.querySelector(".doc-bar-left");
      if (left) left.innerHTML = "";
      if (!app.querySelector(".focus-exit")) {
        app.insertAdjacentHTML(
          "beforeend",
          '<button type="button" class="focus-exit" data-action="toggle-focus" aria-label="' +
            esc(t("exitFocus")) + '">' + ICONS.close + "</button>"
        );
      }
      return;
    }

    const to = panelReturnRect();
    const ms = focusMs();
    panel.style.transition =
      "left " + ms + "ms " + FOCUS_EASE +
      ", top " + ms + "ms " + FOCUS_EASE +
      ", width " + ms + "ms " + FOCUS_EASE +
      ", height " + ms + "ms " + FOCUS_EASE +
      ", border-radius " + ms + "ms " + FOCUS_EASE +
      ", background-color 280ms ease, box-shadow 280ms ease";
    paintPanelBox(panel, to, { radius: "0px", shadow: "none", bg: "var(--panel)" });
    shell.classList.remove("is-focusing");
    const exitBtn = app.querySelector(".focus-exit");
    if (exitBtn) exitBtn.remove();
    focusTimer = window.setTimeout(function () {
      state.docFocus = false;
      panel.classList.remove("is-doc-focus");
      clearPanelBox(panel);
      render();
    }, ms + 40);
  }

  function leaveCapture() {
    goHome();
  }

  /* —— place: file GPS first, device only when the file has none —— */
  let here = null;
  let herePending = null;

  function askHere() {
    if (!state.prefs.shareLocation) return;
    if (here || herePending || !navigator.geolocation) return;
    herePending = new Promise(function (resolve) {
      navigator.geolocation.getCurrentPosition(function (pos) {
        here = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        resolve(here);
      }, function () {
        resolve(null);
      }, { enableHighAccuracy: false, maximumAge: 120000, timeout: 8000 });
    });
  }

  function placeHere() {
    return here
      ? { lat: here.lat, lng: here.lng, address: "", source: "device", corrected: false }
      : null;
  }

  async function devicePlace() {
    if (!state.prefs.shareLocation) return null;
    askHere();
    if (herePending && !here) {
      await Promise.race([
        herePending,
        new Promise(function (resolve) { window.setTimeout(resolve, 1500); })
      ]);
    }
    return placeHere();
  }

  function u16(view, offset, le) { return view.getUint16(offset, le); }
  function u32(view, offset, le) { return view.getUint32(offset, le); }

  function findTag(view, ifd, tag, le) {
    if (ifd < 0 || ifd + 2 > view.byteLength) return null;
    const count = Math.min(u16(view, ifd, le), 80);
    for (let i = 0; i < count; i++) {
      const entry = ifd + 2 + i * 12;
      if (entry + 12 > view.byteLength) return null;
      if (u16(view, entry, le) === tag) return entry;
    }
    return null;
  }

  function readExifMeta(buffer) {
    const view = new DataView(buffer);
    const empty = { place: null, takenAt: null };
    let place = null;
    let takenAt = null;
    function take(meta) {
      if (!meta) return;
      if (meta.place && !place) place = meta.place;
      if (meta.takenAt && !takenAt) takenAt = meta.takenAt;
    }
    if (view.byteLength >= 4 && view.getUint16(0) === 0xFFD8) {
      let offset = 2;
      while (offset + 4 < view.byteLength) {
        const marker = view.getUint16(offset);
        if (marker === 0xFFDA) break;
        if ((marker & 0xFF00) !== 0xFF00) break;
        const size = view.getUint16(offset + 2);
        if (size < 2 || offset + 2 + size > view.byteLength) break;
        if (marker === 0xFFE1) take(metaFromApp1(view, offset + 4, size - 2));
        if (place && takenAt) break;
        offset += 2 + size;
      }
    }
    if (!place || !takenAt) {
      const tiffs = findTiffOffsets(view);
      for (let i = 0; i < tiffs.length; i++) {
        take(metaFromTiff(view, tiffs[i]));
        if (place && takenAt) break;
      }
    }
    if (!place) place = gpsFromText(view);
    if (!place && !takenAt) return empty;
    return { place: place, takenAt: takenAt };
  }

  function tiffLooksValid(view, offset) {
    if (offset < 0 || offset + 8 > view.byteLength) return false;
    const endian = view.getUint16(offset);
    const le = endian === 0x4949;
    if (!le && endian !== 0x4D4D) return false;
    if (u16(view, offset + 2, le) !== 42) return false;
    const ifdRel = u32(view, offset + 4, le);
    return ifdRel >= 8 && offset + ifdRel + 2 <= view.byteLength;
  }

  function findTiffOffsets(view) {
    const bytes = new Uint8Array(view.buffer, view.byteOffset, view.byteLength);
    const found = [];
    const seen = {};
    function add(offset) {
      if (seen[offset] || !tiffLooksValid(view, offset)) return;
      seen[offset] = true;
      found.push(offset);
    }
    for (let i = 0; i + 14 < bytes.length; i += 1) {
      if (bytes[i] !== 0x45 || bytes[i + 1] !== 0x78 || bytes[i + 2] !== 0x69 || bytes[i + 3] !== 0x66) continue;
      if (bytes[i + 4] !== 0 || bytes[i + 5] !== 0) continue;
      add(i + 6);
    }
    const kind = bytes.length >= 8
      ? String.fromCharCode(bytes[4], bytes[5], bytes[6], bytes[7])
      : "";
    if (kind === "ftyp") {
      for (let i = 0; i + 8 < bytes.length; i += 1) {
        if (bytes[i] !== 0x49 && bytes[i] !== 0x4D) continue;
        add(i);
      }
    }
    return found;
  }

  function indexOfAscii(bytes, needle, from) {
    const start = from || 0;
    const n = needle.length;
    for (let i = start; i + n <= bytes.length; i += 1) {
      let ok = true;
      for (let j = 0; j < n; j += 1) {
        if (bytes[i + j] !== needle.charCodeAt(j)) {
          ok = false;
          break;
        }
      }
      if (ok) return i;
    }
    return -1;
  }

  function asciiValueAfter(bytes, index) {
    let i = index;
    while (i < bytes.length) {
      const c = bytes[i];
      if (c === 61 || c === 34 || c === 39 || c === 62 || c === 58 || c === 32) {
        i += 1;
        continue;
      }
      break;
    }
    let out = "";
    while (i < bytes.length && out.length < 80) {
      const c = bytes[i];
      if (c === 60 || c === 34 || c === 39 || c === 0 || c === 10 || c === 13) break;
      if (c < 32 || c > 126) break;
      out += String.fromCharCode(c);
      i += 1;
    }
    return out.trim();
  }

  function parseGpsToken(raw) {
    const text = String(raw || "").trim();
    if (!text) return null;
    const hemiMatch = text.match(/[NSEWnsew]$/);
    const hemi = hemiMatch ? hemiMatch[0].toUpperCase() : "";
    const body = text.replace(/[NSEWnsew]$/, "").trim();
    let value = null;
    if (body.indexOf(",") !== -1) {
      const parts = body.split(",");
      const nums = parts.map(function (part) { return Number(String(part).trim()); });
      if (nums.some(function (n) { return !isFinite(n); })) return null;
      value = nums[0] + (nums[1] || 0) / 60 + (nums[2] || 0) / 3600;
    } else if (body.indexOf("/") !== -1) {
      const nums = body.split(/\s+/).map(function (part) {
        const pair = part.split("/");
        return Number(pair[0]) / (Number(pair[1]) || 1);
      });
      if (!nums.length || nums.some(function (n) { return !isFinite(n); })) return null;
      value = nums[0] + (nums[1] || 0) / 60 + (nums[2] || 0) / 3600;
    } else {
      value = Number(body);
    }
    if (value == null || !isFinite(value) || Math.abs(value) > 180) return null;
    if (hemi === "S" || hemi === "W") value = -Math.abs(value);
    return value;
  }

  function gpsFromText(view) {
    const bytes = new Uint8Array(view.buffer, view.byteOffset, view.byteLength);
    let latAt = 0;
    while (latAt >= 0) {
      latAt = indexOfAscii(bytes, "GPSLatitude", latAt);
      if (latAt < 0) break;
      const after = latAt + "GPSLatitude".length;
      if (bytes[after] === 82 || bytes[after] === 114) {
        latAt = after;
        continue;
      }
      const lat = parseGpsToken(asciiValueAfter(bytes, after));
      const lngAt = indexOfAscii(bytes, "GPSLongitude", after);
      let lng = null;
      if (lngAt >= 0 && bytes[lngAt + "GPSLongitude".length] !== 82 && bytes[lngAt + "GPSLongitude".length] !== 114) {
        lng = parseGpsToken(asciiValueAfter(bytes, lngAt + "GPSLongitude".length));
      }
      if (lat != null && lng != null && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
        return { lat: lat, lng: lng, address: "", source: "exif", corrected: false };
      }
      latAt = after;
    }
    const isoAt = indexOfAscii(bytes, "ISO6709");
    if (isoAt >= 0) {
      let windowText = "";
      const end = Math.min(bytes.length, isoAt + 240);
      for (let i = isoAt; i < end; i += 1) {
        const c = bytes[i];
        if (c < 32 || c > 126) continue;
        windowText += String.fromCharCode(c);
      }
      const match = windowText.match(/([+-]\d{2}\.\d+)([+-]\d{3}\.\d+)/);
      if (match) {
        const lat = Number(match[1]);
        const lng = Number(match[2]);
        if (isFinite(lat) && isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
          return { lat: lat, lng: lng, address: "", source: "exif", corrected: false };
        }
      }
    }
    return null;
  }

  function placeFromIso6709(text) {
    const match = String(text || "").match(/([+-]\d{2}\.\d+)([+-]\d{3}\.\d+)/);
    if (!match) return null;
    const lat = Number(match[1]);
    const lng = Number(match[2]);
    if (!isFinite(lat) || !isFinite(lng)) return null;
    if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
    if (lat === 0 && lng === 0) return null;
    return { lat: lat, lng: lng, address: "", source: "exif", corrected: false };
  }

  function placeFromMoov(bytes) {
    for (let i = 0; i + 18 < bytes.length; i++) {
      const c = bytes[i];
      if (c !== 43 && c !== 45) continue;
      let token = "";
      const end = Math.min(bytes.length, i + 64);
      for (let j = i; j < end; j++) {
        const ch = bytes[j];
        const ok = ch === 43 || ch === 45 || ch === 46 || ch === 47 || (ch >= 48 && ch <= 57);
        if (!ok) break;
        token += String.fromCharCode(ch);
      }
      if (token.indexOf("/") === -1) continue;
      const place = placeFromIso6709(token);
      if (place) return place;
    }
    return gpsFromText(new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength));
  }

  async function moovBytes(file) {
    const size = file.size || 0;
    let offset = 0;
    let guard = 0;
    while (offset + 8 <= size && guard < 10000) {
      guard += 1;
      const headBuf = await file.slice(offset, Math.min(size, offset + 16)).arrayBuffer();
      if (headBuf.byteLength < 8) return null;
      const head = new DataView(headBuf);
      let atomSize = head.getUint32(0);
      const type = String.fromCharCode(head.getUint8(4), head.getUint8(5), head.getUint8(6), head.getUint8(7));
      let header = 8;
      if (atomSize === 1) {
        if (headBuf.byteLength < 16) return null;
        atomSize = head.getUint32(8) * 4294967296 + head.getUint32(12);
        header = 16;
      } else if (atomSize === 0) {
        atomSize = size - offset;
      }
      if (!isFinite(atomSize) || atomSize < header) return null;
      if (type === "moov") {
        const cap = Math.min(atomSize, 6 * 1024 * 1024);
        return new Uint8Array(await file.slice(offset, offset + cap).arrayBuffer());
      }
      const next = offset + atomSize;
      if (next <= offset) return null;
      offset = next;
    }
    return null;
  }

  async function metaFromVideo(file) {
    const empty = { place: null, takenAt: null };
    const moov = await moovBytes(file);
    if (!moov) return empty;
    const place = placeFromMoov(moov);
    return place ? { place: place, takenAt: null } : empty;
  }

  function metaFromApp1(view, start, length) {
    const empty = { place: null, takenAt: null };
    if (length < 16) return empty;
    if (view.getUint8(start) !== 0x45 || view.getUint8(start + 1) !== 0x78) return empty;
    return metaFromTiff(view, start + 6);
  }

  function metaFromTiff(view, tiff) {
    const empty = { place: null, takenAt: null };
    if (!tiffLooksValid(view, tiff)) return empty;
    const endian = view.getUint16(tiff);
    const le = endian === 0x4949;
    if (!le && endian !== 0x4D4D) return empty;
    if (u16(view, tiff + 2, le) !== 42) return empty;
    const ifd0 = tiff + u32(view, tiff + 4, le);
    let place = null;
    const gpsPtr = findTag(view, ifd0, 0x8825, le);
    if (gpsPtr != null) {
      const gpsIfd = tiff + u32(view, gpsPtr + 8, le);
      const lat = gpsAngle(view, tiff, gpsIfd, 0x0002, le);
      const lng = gpsAngle(view, tiff, gpsIfd, 0x0004, le);
      if (lat != null && lng != null) {
        const latRef = gpsText(view, tiff, gpsIfd, 0x0001, le);
        const lngRef = gpsText(view, tiff, gpsIfd, 0x0003, le);
        place = {
          lat: latRef === "S" ? -Math.abs(lat) : lat,
          lng: lngRef === "W" ? -Math.abs(lng) : lng,
          address: "",
          source: "exif",
          corrected: false
        };
      }
    }
    let takenAt = null;
    const exifPtr = findTag(view, ifd0, 0x8769, le);
    if (exifPtr != null) {
      const exifIfd = tiff + u32(view, exifPtr + 8, le);
      takenAt = exifDate(view, tiff, exifIfd, 0x9003, le) ||
        exifDate(view, tiff, exifIfd, 0x9004, le);
    }
    if (!takenAt) takenAt = exifDate(view, tiff, ifd0, 0x0132, le);
    return { place: place, takenAt: takenAt };
  }

  function exifDate(view, tiff, ifd, tag, le) {
    const entry = findTag(view, ifd, tag, le);
    if (entry == null) return null;
    const count = u32(view, entry + 4, le);
    if (count < 19) return null;
    let offset = entry + 8;
    if (count > 4) offset = tiff + u32(view, entry + 8, le);
    if (offset + 19 > view.byteLength) return null;
    let raw = "";
    for (let i = 0; i < 19; i++) {
      const code = view.getUint8(offset + i);
      if (!code) break;
      raw += String.fromCharCode(code);
    }
    const match = raw.match(/^(\d{4}):(\d{2}):(\d{2}) (\d{2}):(\d{2}):(\d{2})$/);
    if (!match) return null;
    const iso = match[1] + "-" + match[2] + "-" + match[3] + "T" +
      match[4] + ":" + match[5] + ":" + match[6];
    const date = new Date(iso);
    return isNaN(date.getTime()) ? null : date.toISOString();
  }

  function gpsAngle(view, tiff, ifd, tag, le) {
    const entry = findTag(view, ifd, tag, le);
    if (entry == null) return null;
    const count = u32(view, entry + 4, le);
    const type = u16(view, entry + 2, le);
    const signed = type === 10;
    const n = Math.min(count, 3);
    if (n < 1) return null;
    let offset = entry + 8;
    if (n * 8 > 4) offset = tiff + u32(view, entry + 8, le);
    if (offset + n * 8 > view.byteLength) return null;
    const parts = [];
    for (let i = 0; i < n; i++) {
      const num = signed ? view.getInt32(offset + i * 8, le) : u32(view, offset + i * 8, le);
      const den = u32(view, offset + i * 8 + 4, le) || 1;
      parts.push(num / den);
    }
    if (n === 1) return parts[0];
    if (n === 2) return parts[0] + parts[1] / 60;
    return parts[0] + parts[1] / 60 + parts[2] / 3600;
  }

  function gpsText(view, tiff, ifd, tag, le) {
    const entry = findTag(view, ifd, tag, le);
    if (entry == null) return "";
    const count = u32(view, entry + 4, le);
    let offset = entry + 8;
    if (count > 4) offset = tiff + u32(view, entry + 8, le);
    if (offset >= view.byteLength) return "";
    return String.fromCharCode(view.getUint8(offset));
  }

  async function metaFromPhoto(file) {
    try {
      return readExifMeta(await file.arrayBuffer());
    } catch (error) {
      return { place: null, takenAt: null };
    }
  }

  async function metaFromMedia(file, kind) {
    try {
      if (kind === "video" || isVideoFile(file)) return await metaFromVideo(file);
      return readExifMeta(await file.arrayBuffer());
    } catch (error) {
      return { place: null, takenAt: null };
    }
  }

  function applyMediaPlace(memory, mediaPlace) {
    if (!mediaPlace || typeof mediaPlace.lat !== "number" || typeof mediaPlace.lng !== "number") return false;
    const prev = normalizePlace(memory.place);
    if (prev && prev.source === "exif" && prev.lat != null && prev.lng != null) return false;
    const keepName = !!(prev && prev.corrected && prev.address);
    let named = "";
    if (!keepName && globalThis.MemoryAutoTag && MemoryAutoTag.placeNameFromCoords) {
      named = MemoryAutoTag.placeNameFromCoords(mediaPlace.lat, mediaPlace.lng, state.prefs.lang) || "";
    }
    const address = keepName
      ? prev.address
      : (mediaPlace.address || named || "");
    const next = normalizePlace({
      lat: mediaPlace.lat,
      lng: mediaPlace.lng,
      address: address,
      source: "exif",
      corrected: keepName
    });
    if (!next) return false;
    if (prev && prev.lat === next.lat && prev.lng === next.lng &&
        prev.address === next.address && prev.source === next.source &&
        prev.corrected === next.corrected) return false;
    memory.place = next;
    return true;
  }

  const exifPlaceTried = {};

  function repairPhotoPlaces() {
    memories.forEach(function (memory) {
      if (!memory || exifPlaceTried[memory.id]) return;
      const existing = normalizePlace(memory.place);
      if (existing && existing.source === "exif" && existing.lat != null && existing.lng != null) {
        exifPlaceTried[memory.id] = true;
        return;
      }
      const media = memoryAttachments(memory).filter(function (row) {
        return (row.kind === "photo" || row.kind === "video") && row.blob;
      });
      if (!media.length) return;
      exifPlaceTried[memory.id] = true;
      const id = memory.id;
      (async function () {
        let found = null;
        let takenAt = null;
        for (let i = 0; i < media.length; i++) {
          const meta = await metaFromMedia(media[i].blob, media[i].kind);
          if (!takenAt && meta.takenAt) takenAt = meta.takenAt;
          if (meta.place) {
            found = meta.place;
            break;
          }
        }
        const fresh = memories.find(function (row) { return row.id === id; });
        if (!fresh) return;
        let changed = false;
        if (found && applyMediaPlace(fresh, found)) changed = true;
        if (takenAt && !fresh.takenAt) {
          fresh.takenAt = takenAt;
          changed = true;
        }
        if (!changed) return;
        await putRecord(fresh);
        if (current() && current().id === id) patchTagAndPlace(fresh);
      })().catch(function () {});
    });
  }

  async function applyAutoTags(memory) {
    ensureMemoryShape(memory);
    if (!globalThis.MemoryAutoTag || !MemoryAutoTag.suggest) return [];
    const lang = state.prefs.lang;
    const place = normalizePlace(memory.place);
    const photos = memoryAttachments(memory).filter(function (row) {
      return row.kind === "photo" && row.blob;
    });
    const result = await MemoryAutoTag.suggest({
      lat: place && place.lat,
      lng: place && place.lng,
      address: place && place.address,
      takenAt: memory.takenAt,
      blobs: photos.map(function (row) { return row.blob; }),
      lang: lang
    });
    if (result.address && place && !place.address && !place.corrected) {
      memory.place = normalizePlace({
        lat: place.lat,
        lng: place.lng,
        address: result.address,
        source: place.source || "exif",
        corrected: false
      });
    }
    const added = [];
    (result.tags || []).forEach(function (tag) {
      if (addTagToMemory(memory, tag)) added.push(tag);
    });
    return added;
  }

  const autoTagTried = {};

  function patchTagAndPlace(memory) {
    const tags = app.querySelector(".tags-block");
    if (tags) {
      const wrap = document.createElement("div");
      wrap.innerHTML = tagsBlock(memory);
      if (wrap.firstChild) tags.replaceWith(wrap.firstChild);
    }
    const place = app.querySelector(".place-block");
    if (place) {
      const wrap = document.createElement("div");
      wrap.innerHTML = placeBlock(memory);
      if (wrap.firstChild) place.replaceWith(wrap.firstChild);
    }
  }

  function scheduleAutoTag() {
    if (state.screen !== "revisit") return;
    const memory = current();
    if (!memory || memory.autoTagged || autoTagTried[memory.id]) return;
    const photos = memoryAttachments(memory).filter(function (row) {
      return row.kind === "photo" && row.blob;
    });
    if (!photos.length) return;
    autoTagTried[memory.id] = true;
    applyAutoTags(memory).then(function (added) {
      flushEditorToMemory(memory);
      memory.autoTagged = true;
      return putRecord(memory).then(function () { return added; });
    }).then(function (added) {
      if (!current() || current().id !== memory.id) return;
      if (added && added.length) {
        patchTagAndPlace(memory);
        say(t("autoTagged") + " " + added.join(" · "));
      }
    }).catch(function () {
      delete autoTagTried[memory.id];
    });
  }

  function addTagToMemory(memory, raw) {
    ensureMemoryShape(memory);
    const next = normalizeTags((memory.tags || []).concat([raw]));
    if (next.length === (memory.tags || []).length) return false;
    memory.tags = next;
    return true;
  }

  function removeTagFromMemory(memory, raw) {
    ensureMemoryShape(memory);
    const key = String(raw || "").trim().toLowerCase();
    const next = (memory.tags || []).filter(function (tag) {
      return tag.toLowerCase() !== key;
    });
    if (next.length === (memory.tags || []).length) return false;
    memory.tags = next;
    return true;
  }

  function savePlaceAddress(memory, raw) {
    ensureMemoryShape(memory);
    const address = String(raw || "").trim();
    const prev = normalizePlace(memory.place);
    if (prev && prev.address === address) return false;
    if (!address && (!prev || (prev.lat == null && prev.lng == null))) {
      if (!prev) return false;
      memory.place = null;
      return true;
    }
    const changed = !prev || prev.address !== address;
    const source = changed
      ? (prev && prev.source === "exif" ? "exif" : "user")
      : ((prev && prev.source) || "user");
    memory.place = normalizePlace({
      lat: prev ? prev.lat : null,
      lng: prev ? prev.lng : null,
      address: address,
      source: source,
      corrected: changed ? true : !!(prev && prev.corrected)
    });
    return true;
  }

  async function saveNew(fields) {
    let place = fields.place || null;
    if (fields.wantHere && !place) place = await devicePlace();
    const record = ensureMemoryShape({
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      takenAt: fields.takenAt || null,
      text: fields.text || "",
      note: "",
      prompt: fields.prompt || "",
      promptIndex: typeof fields.promptIndex === "number" ? fields.promptIndex : -1,
      audio: fields.audio || null,
      photo: fields.photo || null,
      video: fields.video || null,
      place: place,
      tags: fields.tags || []
    });
    await putRecord(record);
    await refresh();
    state.draft = "";
    state.focusSentence = true;
    goRevisit(record.id);
    const hasBody = !!(fields.text || fields.photo || fields.video || fields.audio);
    say(hasBody ? "已保存" : "可以开始写了");
  }

  async function onReveal() {
    const memory = current();
    if (!memory) return;
    if (!memory.audio) {
      state.revealed = true;
      state.focusSentence = true;
      state.message = "";
      render();
      say(stripHtml(memory.text));
      return;
    }
    if (state.playing) {
      pause();
      render();
      return;
    }
    const hadText = !!stripHtml(memory.text || memory.note || "");
    state.playing = true;
    state.message = "";
    render();
    player.src = urlFor(memory.id + ":audio", memory.audio);
    try {
      await player.play();
      say(hadText || state.revealed ? "正在播放录音" : "正在听，听完再出字");
    } catch (error) {
      state.playing = false;
      state.message = "这段声音打不开。";
      say(state.message);
      render();
    }
  }

  function finishReveal() {
    state.playing = false;
    state.revealed = true;
    state.focusSentence = true;
    state.message = "";
    render();
    const memory = current();
    if (memory) say(stripHtml(memory.text) || "听完了");
  }

  /* —— events —— */
  app.addEventListener("pointerdown", function (event) {
    if (!event.target || event.target.id !== "chat-input") return;
    chatBlurUntil = 0;
    event.target.readOnly = false;
  });

  app.addEventListener("focusin", function (event) {
    if (!event.target || event.target.id !== "chat-input") return;
    if (Date.now() > chatBlurUntil) return;
    event.target.blur();
  });

  app.addEventListener("click", function (event) {
    if (deckSuppressClick) {
      deckSuppressClick = false;
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    const button = event.target.closest("[data-action]");
    if (!button || button.tagName === "INPUT") return;
    const action = button.dataset.action;
    if (action === "go-chat") {
      goChat();
    } else if (action === "go-record") {
      goRecord();
    } else if (action === "toggle-record") {
      toggleOneTap();
    } else if (action === "toggle-rail") {
      toggleRail();
    } else if (action === "open-settings") {
      leaveOneTap();
      state.settingsOpen = true;
      state.settingsEnter = true;
      state.settingsTab = "account";
      render();
    } else if (action === "close-settings") {
      state.settingsOpen = false;
      state.settingsEnter = false;
      render();
    } else if (action === "settings-tab") {
      state.settingsTab = button.dataset.tab || "account";
      paintSettingsPanel();
    } else if (action === "clear-all") {
      Promise.all(memories.map(function (memory) {
        return deleteRecord(memory.id);
      })).then(function () {
        urls.forEach(function (item) { URL.revokeObjectURL(item.url); });
        urls.clear();
        return refresh();
      }).then(function () {
        state.activeId = null;
        state.settingsOpen = false;
        say(t("cleared"));
        goHome();
      });
    } else if (action === "view-timeline" || action === "view-media" || action === "view-calendar") {
      state.listView = action === "view-media" ? "media" : action === "view-calendar" ? "calendar" : "timeline";
      render();
    } else if (action === "cal-month") {
      state.calMonth = button.dataset.month || "";
      state.listView = "calendar";
      render();
    } else if (action === "toggle-listen") {
      toggleChatListen();
    } else if (action === "toggle-doc-listen") {
      toggleDocListen();
    } else if (action === "reveal") onReveal();
    else if (action === "go-capture" || action === "answer-prompt") {
      pause();
      leaveOneTap();
      stopChatListen();
      state.photoOpen = false;
      state.focusSentence = true;
      const fields = { text: "", wantHere: true };
      if (action === "answer-prompt") {
        fields.promptIndex = todayPromptIndex();
        fields.prompt = promptText(fields.promptIndex);
      }
      saveNew(fields).catch(function () {
        state.message = "没能新建。";
        say(state.message);
        render();
      });
    } else if (action === "fmt-bold") {
      withDocEditor(function () { document.execCommand("bold"); });
    } else if (action === "fmt-list") {
      withDocEditor(function () { document.execCommand("insertUnorderedList"); });
    } else if (action === "fmt-quote") {
      withDocEditor(function () { document.execCommand("formatBlock", false, "blockquote"); });
    } else if (action === "fmt-table") {
      withDocEditor(function () {
        document.execCommand(
          "insertHTML",
          false,
          '<table class="doc-table"><tbody>' +
            "<tr><td><br></td><td><br></td><td><br></td></tr>" +
            "<tr><td><br></td><td><br></td><td><br></td></tr>" +
            "</tbody></table><p><br></p>"
        );
      });
    } else if (action === "fmt-size") {
      const memory = current();
      const ed = document.getElementById("sentence");
      if (!memory || !ed) return;
      const order = ["sm", "md", "lg"];
      const next = order[(order.indexOf(memory.fontSize || "md") + 1) % 3];
      memory.fontSize = next;
      ed.classList.remove("size-sm", "size-md", "size-lg");
      ed.classList.add("size-" + next);
      putRecord(memory);
    } else if (action === "toggle-focus") {
      toggleDocFocus();
    } else if (action === "sync-now") {
      bumpSync();
    } else if (action === "go-home") {
      leaveCapture();
    } else if (action === "go-find") {
      pause();
      leaveOneTap();
      stopChatListen();
      state.photoOpen = false;
      state.screen = "find";
      state.message = "";
      render();
    } else if (action === "open-photo") {
      openPhoto(button.dataset.mediaId);
    } else if (action === "remove-media") {
      const memory = current();
      const mediaId = button.dataset.mediaId;
      if (!memory || !mediaId || state.screen !== "revisit") return;
      const next = memoryAttachments(memory).filter(function (item) { return item.id !== mediaId; });
      if (next.length === memoryAttachments(memory).length) return;
      revokeMemoryUrls(memory.id);
      memory.attachments = next;
      syncLegacyMedia(memory);
      putRecord(memory).then(refresh).then(function () {
        render();
        say(t("removeMedia"));
      });
    } else if (action === "close-photo") {
      closePhoto();
    } else if (action === "open") {
      goRevisit(button.dataset.id);
    } else if (action === "ask-delete") {
      state.deleteId = null;
      state.confirmDelete = true;
      render();
    } else if (action === "delete-recording") {
      state.deleteId = button.dataset.id || null;
      if (!state.deleteId) return;
      state.confirmDelete = true;
      render();
    } else if (action === "cancel-delete") {
      state.confirmDelete = false;
      state.deleteId = null;
      render();
    } else if (action === "confirm-delete") {
      const id = state.deleteId || state.activeId;
      const stayOnRecord = phoneShell() && state.screen === "record";
      deleteRecord(id).then(refresh).then(function () {
        revokeMemoryUrls(id);
        state.confirmDelete = false;
        state.deleteId = null;
        state.revealed = false;
        if (state.activeId === id) {
          state.activeId = memories[0] ? memories[0].id : null;
        }
        say(state.prefs.lang === "en" ? "Deleted." : "已删掉。");
        if (stayOnRecord) render();
        else goHome();
      });
    } else if (action === "clear-date") {
      state.findDate = "";
      render();
      const query = document.getElementById("find-query");
      if (query) query.focus();
    } else if (action === "remove-tag") {
      const memory = current();
      if (!memory || !removeTagFromMemory(memory, button.dataset.tag || "")) return;
      putRecord(memory).then(refresh).then(function () {
        render();
        say(t("removeTag"));
      });
    } else if (action === "find-tag") {
      const tag = String(button.dataset.tag || "").trim();
      if (!tag) return;
      pause();
      stopChatListen();
      state.photoOpen = false;
      state.docFocus = false;
      state.screen = "find";
      state.findQuery = tag;
      state.findDate = "";
      state.message = "";
      render();
      const query = document.getElementById("find-query");
      if (query) query.focus();
    }
  });

  app.addEventListener("submit", function (event) {
    const form = event.target.closest("form");
    if (!form) return;
    event.preventDefault();
    const kind = form.dataset.form;
    if (kind === "account") {
      state.prefs.name = String(new FormData(form).get("name") || "").trim();
      savePrefs();
      say(t("save"));
      render();
      return;
    }
    if (kind === "chat") {
      askChat(new FormData(form).get("text"));
      return;
    }
  });

  app.addEventListener("mousedown", function (event) {
    if (event.target.closest && event.target.closest("[data-fmt]")) {
      event.preventDefault();
    }
  });

  app.addEventListener("input", function (event) {
    const editable = event.target.closest && event.target.closest("[contenteditable][data-field]");
    if (editable) {
      const empty = editable.classList.contains("doc-editor")
        ? !stripHtml(editable.innerHTML)
        : !editablePlain(editable).trim();
      editable.classList.toggle("is-empty", empty);
      scheduleEditableSave(editable);
      return;
    }
    if (event.target.id === "chat-input") {
      state.chatDraft = event.target.value;
      return;
    }
    if (event.target.id === "find-query") {
      state.findQuery = event.target.value;
      const count = document.getElementById("result-count");
      const list = document.getElementById("result-list");
      if (!count || !list) return;
      const html = resultsHtml();
      const holder = document.createElement("div");
      holder.innerHTML = html;
      count.replaceWith(holder.firstElementChild);
      list.replaceWith(holder.lastElementChild);
    }
  });

  app.addEventListener("focusout", function (event) {
    const editable = event.target.closest && event.target.closest("[contenteditable][data-field]");
    if (editable) {
      window.clearTimeout(bodySaveTimer);
      saveEditableField(editable);
      return;
    }
    if (event.target && event.target.id === "place-address") {
      const memory = current();
      if (!memory || state.screen !== "revisit") return;
      if (!savePlaceAddress(memory, event.target.value)) return;
      putRecord(memory).then(refresh).then(function () {
        render();
        say(t("placeSaved"));
      });
    }
  });

  app.addEventListener("keydown", function (event) {
    if (!event.target || event.target.id !== "tag-draft") return;
    if (event.key !== "Enter" && event.key !== ",") return;
    event.preventDefault();
    const memory = current();
    if (!memory || state.screen !== "revisit") return;
    const raw = event.target.value.replace(/,/g, " ").trim();
    event.target.value = "";
    if (!raw) return;
    if (!addTagToMemory(memory, raw)) return;
    putRecord(memory).then(refresh).then(function () {
      render();
      say(t("tagAdded"));
      const draft = document.getElementById("tag-draft");
      if (draft) draft.focus();
    });
  });

  app.addEventListener("change", function (event) {
    if (event.target.dataset.pref) {
      const key = event.target.dataset.pref;
      if (event.target.type === "checkbox") {
        state.prefs[key] = event.target.checked;
      } else {
        state.prefs[key] = event.target.value;
      }
      savePrefs();
      applyTheme();
      applyA11y();
      render();
      return;
    }
    if (event.target.id === "find-date") {
      state.findDate = event.target.value;
      render();
      return;
    }
    if (event.target.dataset.action === "attach-media") {
      const input = event.target;
      const files = input.files ? Array.prototype.slice.call(input.files) : [];
      input.value = "";
      const memory = current();
      if (!files.length || !memory || state.screen !== "revisit") return;
      const attachments = memoryAttachments(memory);
      if (attachments.length >= 12) {
        say(t("mediaLimit"));
        return;
      }
      (async function () {
        let added = 0;
        let keptMeta = false;
        for (let i = 0; i < files.length; i++) {
          if (attachments.length >= 12) {
            say(t("mediaLimit"));
            break;
          }
          const file = files[i];
          const video = isVideoFile(file);
          if (!video && !isImageFile(file)) continue;
          let meta = {};
          try { meta = await metaFromMedia(file, video ? "video" : "photo"); } catch (error) { meta = {}; }
          attachments.push({
            id: crypto.randomUUID(),
            kind: video ? "video" : "photo",
            blob: file,
            name: file.name || "",
            takenAt: meta.takenAt || null
          });
          if (applyMediaPlace(memory, meta.place)) keptMeta = true;
          if (meta.takenAt && !memory.takenAt) {
            memory.takenAt = meta.takenAt;
            keptMeta = true;
          }
          added += 1;
        }
        if (!added) {
          state.message = state.prefs.lang === "en" ? "Couldn’t add those files." : "没能放入这些文件。";
          say(state.message);
          render();
          return;
        }
        memory.attachments = attachments;
        syncLegacyMedia(memory);
        flushEditorToMemory(memory);
        const tagged = await applyAutoTags(memory);
        memory.autoTagged = true;
        autoTagTried[memory.id] = true;
        await putRecord(memory);
        await refresh();
        render();
        const bits = [t("mediaAdded")];
        if (keptMeta) bits.push(state.prefs.lang === "en" ? "kept photo info" : "保留拍摄信息");
        if (tagged.length) bits.push(t("autoTagged") + " " + tagged.join(" · "));
        say(bits.join(" · "));
      })().catch(function () {
        state.message = state.prefs.lang === "en" ? "Couldn’t add those files." : "没能放入这些文件。";
        say(state.message);
        render();
      });
    }
  });


  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    if (state.settingsOpen) {
      state.settingsOpen = false;
      render();
      return;
    }
    if (state.photoOpen) {
      closePhoto();
      return;
    }
    if (state.listening) {
      stopChatListen();
      return;
    }
    if (state.confirmDelete) {
      state.confirmDelete = false;
      render();
      return;
    }
    if (state.docFocus) {
      toggleDocFocus();
      return;
    }
    if (state.screen === "revisit") goHome();
    else if (state.screen !== "home") leaveCapture();
  });

  window.addEventListener("resize", function () {
    if (phoneShell()) return;
    if (state.docFocus && state.screen === "revisit") {
      applyDocFocusSettled();
      return;
    }
    applyShellSettled();
  });

  const phoneQuery = window.matchMedia("(hover: none) and (pointer: coarse)");
  function onPhoneShellChange() {
    render();
  }
  if (phoneQuery.addEventListener) phoneQuery.addEventListener("change", onPhoneShellChange);
  else if (phoneQuery.addListener) phoneQuery.addListener(onPhoneShellChange);

  player.addEventListener("ended", function () {
    if (!state.playing) return;
    if (state.screen === "revisit") finishReveal();
    else state.playing = false;
  });

  /* —— boot —— */
  openDb().then(function (opened) {
    db = opened;
  }).then(refresh).then(function () {
    state.activeId = memories[0] ? memories[0].id : null;
    render();
  }).catch(function (error) {
    console.error(error);
    app.innerHTML = '<main class="page"><p>没能打开。</p></main>';
  });
})();
