/* 本机照片标签：地点框、拍摄时间、缩图颜色。不依赖外部识别库。 */
(function (root) {
  const AUTO_TAG_LABELS = {
    night: { zh: "夜晚", en: "Night" },
    dawn: { zh: "清晨", en: "Dawn" },
    morning: { zh: "上午", en: "Morning" },
    noon: { zh: "中午", en: "Midday" },
    afternoon: { zh: "下午", en: "Afternoon" },
    dusk: { zh: "傍晚", en: "Evening" },
    sunset: { zh: "黄昏", en: "Dusk" },
    spring: { zh: "春天", en: "Spring" },
    summer: { zh: "夏天", en: "Summer" },
    autumn: { zh: "秋天", en: "Autumn" },
    winter: { zh: "冬天", en: "Winter" },
    sky: { zh: "蓝天", en: "Blue sky" },
    greenery: { zh: "绿植", en: "Greenery" },
    water: { zh: "水面", en: "Water" },
    indoor: { zh: "室内", en: "Indoor" },
    outdoor: { zh: "室外", en: "Outdoor" },
    people: { zh: "人物", en: "People" },
    mono: { zh: "黑白", en: "Black and white" }
  };

  const PLACE_BOXES = [
    { zh: "澳门", en: "Macau", s: 22.09, n: 22.22, w: 113.52, e: 113.61 },
    { zh: "珠海", en: "Zhuhai", s: 21.95, n: 22.50, w: 113.10, e: 113.75 },
    { zh: "香港", en: "Hong Kong", s: 22.15, n: 22.52, w: 113.82, e: 114.44 },
    { zh: "深圳", en: "Shenzhen", s: 22.52, n: 22.84, w: 113.75, e: 114.65 },
    { zh: "东莞", en: "Dongguan", s: 22.75, n: 23.15, w: 113.60, e: 114.20 },
    { zh: "广州", en: "Guangzhou", s: 22.90, n: 23.45, w: 113.15, e: 113.60 },
    { zh: "中山", en: "Zhongshan", s: 22.30, n: 22.72, w: 113.25, e: 113.55 },
    { zh: "佛山", en: "Foshan", s: 22.82, n: 23.20, w: 112.88, e: 113.25 },
    { zh: "江门", en: "Jiangmen", s: 22.20, n: 22.75, w: 112.70, e: 113.20 },
    { zh: "北京", en: "Beijing", s: 39.75, n: 40.15, w: 116.15, e: 116.70 },
    { zh: "上海", en: "Shanghai", s: 30.95, n: 31.45, w: 121.20, e: 121.80 },
    { zh: "杭州", en: "Hangzhou", s: 30.10, n: 30.45, w: 119.95, e: 120.40 },
    { zh: "成都", en: "Chengdu", s: 30.50, n: 30.85, w: 103.90, e: 104.25 },
    { zh: "西安", en: "Xi'an", s: 34.15, n: 34.40, w: 108.80, e: 109.10 },
    { zh: "台北", en: "Taipei", s: 24.95, n: 25.25, w: 121.45, e: 121.70 },
    { zh: "东京", en: "Tokyo", s: 35.55, n: 35.85, w: 139.55, e: 139.95 },
    { zh: "新加坡", en: "Singapore", s: 1.22, n: 1.47, w: 103.64, e: 104.05 },
    { zh: "首尔", en: "Seoul", s: 37.45, n: 37.70, w: 126.85, e: 127.15 },
    { zh: "曼谷", en: "Bangkok", s: 13.60, n: 13.90, w: 100.40, e: 100.70 },
    { zh: "伦敦", en: "London", s: 51.40, n: 51.62, w: -0.25, e: 0.05 },
    { zh: "巴黎", en: "Paris", s: 48.80, n: 48.92, w: 2.25, e: 2.45 },
    { zh: "纽约", en: "New York", s: 40.58, n: 40.90, w: -74.10, e: -73.75 }
  ];

  function prefLang(lang) {
    if (lang) return lang;
    if (typeof state !== "undefined" && state.prefs && state.prefs.lang) return state.prefs.lang;
    return "zh";
  }

  function autoTagText(key, lang) {
    const row = AUTO_TAG_LABELS[key];
    if (!row) return key;
    return prefLang(lang) === "en" ? row.en : row.zh;
  }

  function lookupPlace(lat, lng) {
    if (typeof lat !== "number" || typeof lng !== "number" || !isFinite(lat) || !isFinite(lng)) {
      return null;
    }
    let best = null;
    let bestArea = Infinity;
    for (let i = 0; i < PLACE_BOXES.length; i++) {
      const box = PLACE_BOXES[i];
      if (lat >= box.s && lat <= box.n && lng >= box.w && lng <= box.e) {
        const area = (box.n - box.s) * (box.e - box.w);
        if (area < bestArea) {
          bestArea = area;
          best = box;
        }
      }
    }
    return best;
  }

  function placeNameFromCoords(lat, lng, lang) {
    const hit = lookupPlace(lat, lng);
    if (!hit) return "";
    return prefLang(lang) === "en" ? hit.en : hit.zh;
  }

  function timeTagKeys(iso) {
    const date = new Date(iso);
    if (isNaN(date.getTime())) return [];
    const hour = date.getHours();
    const month = date.getMonth() + 1;
    const keys = [];
    if (hour < 5 || hour >= 20) keys.push("night");
    else if (hour < 8) keys.push("dawn");
    else if (hour < 11) keys.push("morning");
    else if (hour < 14) keys.push("noon");
    else if (hour < 17) keys.push("afternoon");
    else keys.push("dusk");
    if (month >= 3 && month <= 5) keys.push("spring");
    else if (month <= 8) keys.push("summer");
    else if (month <= 11) keys.push("autumn");
    else keys.push("winter");
    return keys;
  }

  function rgbToHsv(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const d = max - min;
    let h = 0;
    if (d !== 0) {
      if (max === r) h = ((g - b) / d) % 6;
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
      if (h < 0) h += 360;
    }
    return { h: h, s: max === 0 ? 0 : d / max, v: max };
  }

  function isSkinPixel(r, g, b) {
    if (r < 95 || g < 40 || b < 20) return false;
    if (r <= g || r <= b) return false;
    if (Math.abs(r - g) < 15) return false;
    if (Math.max(r, g, b) - Math.min(r, g, b) < 15) return false;
    return true;
  }

  function tagsFromPixels(data, width, height) {
    const n = width * height;
    if (n < 16) return [];
    let sumL = 0;
    let sumS = 0;
    let opaque = 0;
    let skyTop = 0;
    let topN = 0;
    let green = 0;
    let water = 0;
    let skin = 0;
    let warm = 0;
    const topEnd = Math.floor(height * 0.4);
    const botStart = Math.floor(height * 0.45);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 4;
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const a = data[i + 3];
        if (a < 128) continue;
        opaque += 1;
        const hsv = rgbToHsv(r, g, b);
        const luma = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        sumL += luma;
        sumS += hsv.s;
        const isBlue = b > r + 15 && b >= g - 5 && hsv.h >= 180 && hsv.h <= 250;
        if (y < topEnd) {
          topN += 1;
          if (isBlue && luma > 0.35 && hsv.s > 0.08 && hsv.s < 0.85) skyTop += 1;
        } else if (y >= botStart && isBlue && luma > 0.25 && luma < 0.85 && hsv.s > 0.25) {
          water += 1;
        }
        if (g > r + 12 && g > b + 8 && luma > 0.15 && luma < 0.85 && hsv.h >= 70 && hsv.h <= 170) {
          green += 1;
        }
        if (isSkinPixel(r, g, b) && hsv.s > 0.1 && hsv.s < 0.7 && luma > 0.2 && luma < 0.9) {
          skin += 1;
        }
        if ((hsv.h <= 50 || hsv.h >= 330) && hsv.s > 0.35 && luma > 0.2 && luma < 0.75) {
          warm += 1;
        }
      }
    }
    if (opaque < 16) return [];
    const meanL = sumL / opaque;
    const meanS = sumS / opaque;
    const skyRatio = topN ? skyTop / topN : 0;
    const greenRatio = green / opaque;
    const waterRatio = water / opaque;
    const skinRatio = skin / opaque;
    const warmRatio = warm / opaque;
    let keys = [];
    if (meanS < 0.08 && meanL >= 0.08) keys.push("mono");
    if (meanL < 0.18) keys.push("night");
    else if (warmRatio > 0.22 && meanL < 0.5 && skyRatio < 0.35) keys.push("sunset");
    if (skyRatio > 0.22) keys.push("sky");
    if (greenRatio > 0.16) keys.push("greenery");
    if (waterRatio > 0.14 && waterRatio > greenRatio * 0.6) keys.push("water");
    if (skinRatio > 0.08 && skinRatio < 0.5) keys.push("people");
    const outdoor = skyRatio > 0.18 || greenRatio > 0.2 || waterRatio > 0.18;
    if (outdoor) keys.push("outdoor");
    else if (skyRatio < 0.08 && meanL > 0.18 && meanL < 0.75 && meanS > 0.08) keys.push("indoor");
    if (keys.indexOf("people") !== -1) {
      keys = keys.filter(function (key) { return key !== "sunset"; });
    }
    return keys;
  }

  async function bitmapFromBlob(blob) {
    if (typeof createImageBitmap === "function") {
      try {
        return await createImageBitmap(blob, { imageOrientation: "from-image" });
      } catch (error) {
        try {
          return await createImageBitmap(blob);
        } catch (again) {}
      }
    }
    return new Promise(function (resolve, reject) {
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = function () {
        URL.revokeObjectURL(url);
        resolve(img);
      };
      img.onerror = function () {
        URL.revokeObjectURL(url);
        reject(new Error("image"));
      };
      img.src = url;
    });
  }

  function sampleImageData(img) {
    const srcW = img.width || img.videoWidth || 0;
    const srcH = img.height || img.videoHeight || 0;
    if (!srcW || !srcH) return null;
    const max = 96;
    let w;
    let h;
    if (srcW >= srcH) {
      w = max;
      h = Math.max(1, Math.round(max * srcH / srcW));
    } else {
      h = max;
      w = Math.max(1, Math.round(max * srcW / srcH));
    }
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0, w, h);
    return ctx.getImageData(0, 0, w, h);
  }

  async function visualTagKeys(blob) {
    if (!blob || typeof document === "undefined") return [];
    let img = null;
    try {
      img = await bitmapFromBlob(blob);
      const sample = sampleImageData(img);
      if (!sample) return [];
      return tagsFromPixels(sample.data, sample.width, sample.height);
    } catch (error) {
      return [];
    } finally {
      if (img && typeof img.close === "function") img.close();
    }
  }


  async function suggest(input) {
    input = input || {};
    const lang = input.lang || "zh";
    const tags = [];
    const seen = {};
    function add(keyOrText) {
      const raw = AUTO_TAG_LABELS[keyOrText] ? autoTagText(keyOrText, lang) : String(keyOrText || "").trim();
      if (!raw) return;
      const key = raw.toLowerCase();
      if (seen[key]) return;
      seen[key] = true;
      tags.push(raw);
    }
    let address = String(input.address || "").trim();
    if (!address) {
      address = placeNameFromCoords(input.lat, input.lng, lang);
    }
    if (address) add(address);
    const timeKeys = input.takenAt ? timeTagKeys(input.takenAt) : [];
    timeKeys.forEach(add);
    const votes = {};
    const blobs = input.blobs || [];
    for (let i = 0; i < blobs.length; i++) {
      const keys = await visualTagKeys(blobs[i]);
      for (let j = 0; j < keys.length; j++) {
        votes[keys[j]] = (votes[keys[j]] || 0) + 1;
      }
    }
    const has = function (key) { return !!votes[key]; };
    const timeHas = function (key) { return timeKeys.indexOf(key) !== -1; };
    if (has("mono")) add("mono");
    if (has("night") && !timeHas("dawn") && !timeHas("morning") && !timeHas("noon") && !timeHas("afternoon") && !timeHas("dusk")) {
      add("night");
    }
    if (has("sunset") && !timeHas("night") && !timeHas("dusk")) add("sunset");
    if (has("sky")) add("sky");
    if (has("greenery")) add("greenery");
    if (has("water")) add("water");
    if (has("people")) add("people");
    if (has("outdoor")) add("outdoor");
    else if (has("indoor")) add("indoor");
    return { address: address, tags: tags };
  }

  root.MemoryAutoTag = {
    labels: AUTO_TAG_LABELS,
    lookupPlace: lookupPlace,
    placeNameFromCoords: placeNameFromCoords,
    timeTagKeys: timeTagKeys,
    tagsFromPixels: tagsFromPixels,
    visualTagKeys: visualTagKeys,
    suggest: suggest
  };
})(typeof window !== "undefined" ? window : globalThis);
