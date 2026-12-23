// 达理(DL模块/电岭) 登录 token 抓取脚本 (Surge) v6
// 用途：抓「DL模块」小程序请求头里的 token，粘贴到「ride智行 / 达理计量」等配套 App 的「达理登录 token」输入框。
// 精准域名：bmssoc2.p.hiiyun.com（实测 /api/Member/login_info、/api/Member/login_by_wxamp_phone）
// 安全边界：只读，不改写请求、不联网、不外发、不做签到；仅存 $persistentStore。
// 日志格式：[达理] tk:完整值 @域名；无 token 时显示最近一次获取到的值。
// 通知节流：内容没变不通知；内容变了但距上次通知不足 60 秒也不通知。

var NOTIF_KEY = 'dl_tk_notif_log';
var THROTTLE_MS = 60 * 1000;
var STORE_TK = 'DL_LOGIN_TOKEN';
var STORE_HOST = 'DL_LOGIN_TOKEN_HOST';

function notifyThrottled(key, content, label) {
  var log = {};
  var raw = $persistentStore.read(NOTIF_KEY);
  if (raw) { try { log = JSON.parse(raw); } catch (e) { log = {}; } }
  var prev = log[key];
  var now = Date.now();
  if (prev && prev.value === content) return;
  if (prev && (now - prev.ts) < THROTTLE_MS) return;
  $notification.post(label + ' 已获取', '', '已保存，去 Surge 日志复制完整值');
  log[key] = { value: content, ts: now };
  $persistentStore.write(JSON.stringify(log), NOTIF_KEY);
}

// 微信官方基础设施域名，直接忽略
function isWechatInfra(url) {
  return /^https?:\/\/[^/]*(wxgateway\.com|qpic\.cn|weixin\.qq\.com|qq\.com|wxqcloud\.com|qlogo\.cn)/.test(url || '');
}

// 从请求头里取 token（优先精确的 token 字段，其次常见 token 头）
function findToken(headers) {
  var keys = Object.keys(headers || {});
  var candidates = ['token', 'x-token', 'access-token', 'x-access-token', 'authorization'];
  for (var c = 0; c < candidates.length; c++) {
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i].toLowerCase();
      var v = headers[keys[i]];
      if (k === candidates[c] && typeof v === 'string' && v.length) {
        // 去掉 Bearer 前缀，只留 token 本体
        var val = v.replace(/^Bearer\s+/i, '').trim();
        if (val) return val;
      }
    }
  }
  return '';
}

function hostOf(url) {
  var m = /^https?:\/\/([^/]+)/.exec(url || '');
  return m ? m[1] : '(未知域名)';
}

function main() {
  var url = ($request && $request.url) || '';
  var headers = ($request && $request.headers) || {};
  if (isWechatInfra(url)) { $done({}); return; }

  var token = findToken(headers);
  var last = $persistentStore.read(STORE_TK) || '';
  var lastHost = $persistentStore.read(STORE_HOST) || '';

  if (token) {
    var host = hostOf(url);
    if (token !== last) {
      $persistentStore.write(token, STORE_TK);
      $persistentStore.write(host, STORE_HOST);
    }
    notifyThrottled(STORE_TK, token, '达理登录 Token');
    console.log('[达理] tk: ' + token + '  @' + host);
  } else if (last) {
    // 无 token 时显示最近一次获取到的值
    console.log('[达理] tk（最近一次获取）: ' + last + (lastHost ? '  @' + lastHost : ''));
  } else {
    console.log('[达理] tk（最近一次获取）: 暂无记录');
  }

  $done({});
}

main();
