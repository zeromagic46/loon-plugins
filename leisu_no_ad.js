// Loon Response Script: 雷速体育彻底去开屏（含二次启动白板倒计时）与全站广告开关
// 匹配接口: ^https:\/\/app-gateway\.leisuapi\.com\/v\d+\/app\/mobile\/params
// 官方 3.5+ 语法:
// response if ${url} ~= /^https:\/\/app-gateway\.leisuapi\.com\/v\d+\/app\/mobile\/params/ && ${response.status} == 200 then script("leisu_no_ad.js") with tag="雷速彻底去广告", requires_body=true, timeout=10

(function () {
  if (typeof $response === "undefined" || !$response.body) {
    $done({});
    return;
  }

  const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  const B64_MAP = new Int16Array(128).fill(-1);
  for (let i = 0; i < 64; i++) B64_MAP[B64.charCodeAt(i)] = i;

  function caesarShift(str, delta) {
    const out = new Array(str.length);
    for (let i = 0; i < str.length; i++) {
      const c = str.charCodeAt(i);
      if (c >= 65 && c <= 90) {
        out[i] = String.fromCharCode(((c - 65 + delta) % 26 + 26) % 26 + 65);
      } else if (c >= 97 && c <= 122) {
        out[i] = String.fromCharCode(((c - 97 + delta) % 26 + 26) % 26 + 97);
      } else {
        out[i] = str[i];
      }
    }
    return out.join("");
  }

  function b64Decode(str) {
    const clean = str.replace(/[^A-Za-z0-9+/=]/g, "");
    const len = clean.length;
    let pad = 0;
    if (len >= 2 && clean[len - 1] === "=") pad++;
    if (len >= 2 && clean[len - 2] === "=") pad++;
    const out = new Uint8Array(((len * 3) >> 2) - pad);
    let p = 0;
    for (let i = 0; i < len; i += 4) {
      const a = B64_MAP[clean.charCodeAt(i)];
      const b = B64_MAP[clean.charCodeAt(i + 1)];
      const c = clean[i + 2] === "=" ? 0 : B64_MAP[clean.charCodeAt(i + 2)];
      const d = clean[i + 3] === "=" ? 0 : B64_MAP[clean.charCodeAt(i + 3)];
      const n = (a << 18) | (b << 12) | (c << 6) | d;
      if (p < out.length) out[p++] = (n >> 16) & 255;
      if (p < out.length) out[p++] = (n >> 8) & 255;
      if (p < out.length) out[p++] = n & 255;
    }
    return out;
  }

  function b64Encode(bytes) {
    let out = "";
    const len = bytes.length;
    for (let i = 0; i < len; i += 3) {
      const a = bytes[i];
      const b = i + 1 < len ? bytes[i + 1] : 0;
      const c = i + 2 < len ? bytes[i + 2] : 0;
      const n = (a << 16) | (b << 8) | c;
      out += B64[(n >> 18) & 63];
      out += B64[(n >> 12) & 63];
      out += i + 1 < len ? B64[(n >> 6) & 63] : "=";
      out += i + 2 < len ? B64[n & 63] : "=";
    }
    return out;
  }

  function utf8Decode(bytes) {
    let s = "";
    let i = 0;
    const len = bytes.length;
    while (i < len) {
      const c = bytes[i++];
      if (c < 0x80) {
        s += String.fromCharCode(c);
      } else if (c < 0xe0) {
        s += String.fromCharCode(((c & 0x1f) << 6) | (bytes[i++] & 0x3f));
      } else if (c < 0xf0) {
        const c2 = bytes[i++], c3 = bytes[i++];
        s += String.fromCharCode(((c & 0x0f) << 12) | ((c2 & 0x3f) << 6) | (c3 & 0x3f));
      } else {
        const c2 = bytes[i++], c3 = bytes[i++], c4 = bytes[i++];
        const cp = (((c & 0x07) << 18) | ((c2 & 0x3f) << 12) | ((c3 & 0x3f) << 6) | (c4 & 0x3f)) - 0x10000;
        s += String.fromCharCode(0xd800 + (cp >> 10), 0xdc00 + (cp & 0x3ff));
      }
    }
    return s;
  }

  function utf8Encode(str) {
    const out = [];
    for (let i = 0; i < str.length; i++) {
      let cp = str.charCodeAt(i);
      if (cp >= 0xd800 && cp <= 0xdbff && i + 1 < str.length) {
        const lo = str.charCodeAt(++i);
        cp = 0x10000 + ((cp - 0xd800) << 10) + (lo - 0xdc00);
      }
      if (cp < 0x80) {
        out.push(cp);
      } else if (cp < 0x800) {
        out.push(0xc0 | (cp >> 6), 0x80 | (cp & 0x3f));
      } else if (cp < 0x10000) {
        out.push(0xe0 | (cp >> 12), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f));
      } else {
        out.push(
          0xf0 | (cp >> 18),
          0x80 | ((cp >> 12) & 0x3f),
          0x80 | ((cp >> 6) & 0x3f),
          0x80 | (cp & 0x3f)
        );
      }
    }
    return new Uint8Array(out);
  }

  // RFC 1951 / 1952 pure-JS gunzip
  function gunzip(src) {
    if (src[0] !== 0x1f || src[1] !== 0x8b || src[2] !== 8) {
      throw new Error("Invalid gzip header");
    }
    const flg = src[3];
    let pos = 10;
    if (flg & 4) { pos += 2 + (src[pos] | (src[pos + 1] << 8)); }
    if (flg & 8) { while (src[pos++] !== 0) {} }
    if (flg & 16) { while (src[pos++] !== 0) {} }
    if (flg & 2) { pos += 2; }

    let bitBuf = 0, bitCnt = 0;
    function bits(n) {
      while (bitCnt < n) {
        bitBuf |= src[pos++] << bitCnt;
        bitCnt += 8;
      }
      const v = bitBuf & ((1 << n) - 1);
      bitBuf >>>= n;
      bitCnt -= n;
      return v;
    }

    function buildTree(lengths) {
      const count = new Int32Array(16);
      let maxLen = 0;
      for (let i = 0; i < lengths.length; i++) {
        const l = lengths[i];
        if (l > 0) { count[l]++; if (l > maxLen) maxLen = l; }
      }
      const nextCode = new Int32Array(16);
      let code = 0;
      for (let b = 1; b <= maxLen; b++) {
        code = (code + count[b - 1]) << 1;
        nextCode[b] = code;
      }
      const table = new Map();
      for (let sym = 0; sym < lengths.length; sym++) {
        const l = lengths[sym];
        if (l > 0) {
          let c = nextCode[l]++;
          let rev = 0;
          for (let j = 0; j < l; j++) {
            rev = (rev << 1) | (c & 1);
            c >>>= 1;
          }
          table.set((l << 16) | rev, sym);
        }
      }
      return { table, maxLen };
    }

    function decodeSym(tree) {
      let rev = 0;
      for (let l = 1; l <= tree.maxLen; l++) {
        rev |= bits(1) << (l - 1);
        const sym = tree.table.get((l << 16) | rev);
        if (sym !== undefined) return sym;
      }
      throw new Error("Bad Huffman code");
    }

    const LEN_BASE = [3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258];
    const LEN_EXT  = [0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0];
    const DIST_BASE= [1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577];
    const DIST_EXT = [0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];
    const CL_ORDER = [16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];

    const fixedLitLen = new Uint8Array(288);
    for (let i = 0; i <= 143; i++) fixedLitLen[i] = 8;
    for (let i = 144; i <= 255; i++) fixedLitLen[i] = 9;
    for (let i = 256; i <= 279; i++) fixedLitLen[i] = 7;
    for (let i = 280; i <= 287; i++) fixedLitLen[i] = 8;
    const fixedDistLen = new Uint8Array(32).fill(5);
    let fixedLitTree = null, fixedDistTree = null;

    const out = [];
    let bfinal = 0;
    while (!bfinal) {
      bfinal = bits(1);
      const btype = bits(2);
      if (btype === 0) {
        bitBuf = 0; bitCnt = 0;
        const len = src[pos] | (src[pos + 1] << 8);
        pos += 4;
        for (let i = 0; i < len; i++) out.push(src[pos++]);
      } else {
        let litTree, distTree;
        if (btype === 1) {
          if (!fixedLitTree) {
            fixedLitTree = buildTree(fixedLitLen);
            fixedDistTree = buildTree(fixedDistLen);
          }
          litTree = fixedLitTree;
          distTree = fixedDistTree;
        } else if (btype === 2) {
          const hlit = bits(5) + 257;
          const hdist = bits(5) + 1;
          const hclen = bits(4) + 4;
          const clLens = new Uint8Array(19);
          for (let i = 0; i < hclen; i++) clLens[CL_ORDER[i]] = bits(3);
          const clTree = buildTree(clLens);
          const total = hlit + hdist;
          const allLens = new Uint8Array(total);
          let idx = 0;
          while (idx < total) {
            const sym = decodeSym(clTree);
            if (sym < 16) {
              allLens[idx++] = sym;
            } else if (sym === 16) {
              const rep = bits(2) + 3, prev = allLens[idx - 1];
              for (let r = 0; r < rep; r++) allLens[idx++] = prev;
            } else if (sym === 17) {
              const rep = bits(3) + 3;
              for (let r = 0; r < rep; r++) allLens[idx++] = 0;
            } else {
              const rep = bits(7) + 11;
              for (let r = 0; r < rep; r++) allLens[idx++] = 0;
            }
          }
          litTree = buildTree(allLens.subarray(0, hlit));
          distTree = buildTree(allLens.subarray(hlit));
        } else {
          throw new Error("Bad deflate block type");
        }
        while (true) {
          const sym = decodeSym(litTree);
          if (sym < 256) {
            out.push(sym);
          } else if (sym === 256) {
            break;
          } else {
            const li = sym - 257;
            const length = LEN_BASE[li] + bits(LEN_EXT[li]);
            const di = decodeSym(distTree);
            const dist = DIST_BASE[di] + bits(DIST_EXT[di]);
            for (let k = 0; k < length; k++) out.push(out[out.length - dist]);
          }
        }
      }
    }
    return new Uint8Array(out);
  }

  // RFC 1952 valid gzip (stored uncompressed blocks + IEEE CRC32)
  function gzipStore(data) {
    let crc = 0xffffffff;
    for (let i = 0; i < data.length; i++) {
      crc ^= data[i];
      for (let j = 0; j < 8; j++) {
        crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
      }
    }
    crc = (crc ^ 0xffffffff) >>> 0;

    const maxBlk = 65535;
    const blocks = Math.max(1, Math.ceil(data.length / maxBlk));
    const totalLen = 10 + data.length + blocks * 5 + 8;
    const out = new Uint8Array(totalLen);
    // Gzip header
    out[0] = 0x1f; out[1] = 0x8b; out[2] = 0x08; out[9] = 0xff;
    let p = 10, off = 0;
    for (let b = 0; b < blocks; b++) {
      const rem = data.length - off;
      const sz = rem > maxBlk ? maxBlk : rem;
      const nsz = (~sz) & 0xffff;
      out[p++] = b === blocks - 1 ? 1 : 0; // BFINAL + BTYPE=00
      out[p++] = sz & 0xff;
      out[p++] = (sz >> 8) & 0xff;
      out[p++] = nsz & 0xff;
      out[p++] = (nsz >> 8) & 0xff;
      if (sz > 0) {
        out.set(data.subarray(off, off + sz), p);
        p += sz;
        off += sz;
      }
    }
    // Trailer: CRC32 + ISIZE (little-endian)
    out[p++] = crc & 0xff;
    out[p++] = (crc >>> 8) & 0xff;
    out[p++] = (crc >>> 16) & 0xff;
    out[p++] = (crc >>> 24) & 0xff;
    const isize = data.length >>> 0;
    out[p++] = isize & 0xff;
    out[p++] = (isize >>> 8) & 0xff;
    out[p++] = (isize >>> 16) & 0xff;
    out[p++] = (isize >>> 24) & 0xff;
    return out;
  }

  try {
    const obj = JSON.parse($response.body);
    if (!obj || typeof obj.code !== "number" || typeof obj.data !== "string" || !obj.data) {
      $done({});
      return;
    }
    const shift = obj.code - 100;
    const gzBytes = b64Decode(caesarShift(obj.data, -shift));
    const plain = utf8Decode(gunzip(gzBytes));
    const p = JSON.parse(plain);

    // 1. 彻底关闭开屏广告与倒计时白板
    if (p.launch) {
      p.launch.ad_provider = 0;
      p.launch.sc_ad_provider = 0;
      p.launch.banner = {};
      p.launch.image = "";
      p.launch.ad_config = {};
    }
    // 2. 彻底关闭全局广告提供商与插屏/开屏广告位
    if (p.other) {
      p.other.enable_leisu_ad = false;
      p.other.launch_ad_providers = [];
      p.other.ad_providers = [];
      p.other.ad_config = {};
      p.other.screen_ad_limit = 0;
    }
    // 3. 关闭资讯、社区、聊天室、比赛、个人页广告位
    if (p.news) {
      p.news.show_video_ad = false;
      p.news.show_detail_ad = false;
      p.news.show_list_ad = false;
      p.news.detail_ad_type = 0;
      p.news.video_ad_type = 0;
      p.news.list_ad_type = 0;
      p.news.related_ad_type = 0;
      p.news.news_sc_ad = 0;
    }
    if (p.group) {
      p.group.inner_ad_type = 0;
      p.group.post_ad_type = 0;
    }
    if (p.room) {
      p.room.ad_provider = 0;
      p.room.room_ad_provider = 0;
      p.room.icon1_ad_provider = 0;
      p.room.icon2_ad_provider = 0;
    }
    if (p.match) {
      p.match.match_sc_ad = 0;
    }
    if (p.my) {
      p.my.ad_provider = 0;
      p.my.goods_ad_provider = 0;
    }

    const newPlain = utf8Encode(JSON.stringify(p));
    const newGz = gzipStore(newPlain);
    obj.data = caesarShift(b64Encode(newGz), shift);
    $done({ body: JSON.stringify(obj) });
  } catch (e) {
    console.log("[leisu_no_ad] error: " + e);
    $done({});
  }
})();
