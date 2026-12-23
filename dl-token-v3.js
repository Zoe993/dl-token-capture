// 极核电铃（DL模块 / 深圳市尚彩轩电子科技有限公司）Cookie(ck) 抓取脚本 (Surge) v3
// 用途：抓自己账号在请求头里带的完整 Cookie，存到本机供自己使用。
// 安全边界：只读，不改写请求、不联网、不外发、不做签到；仅存 $persistentStore。
// 日志格式：[极核电铃] ck:完整值 @域名；无Cookie时显示最近一次获取到的值。
// 通知节流：内容没变不通知；内容变了但距上次通知不足 60 秒也不通知。

var NOTIF_KEY = 'dl_ck_notif_log';
var THROTTLE_MS = 60 * 1000;
var STORE_CK = 'DL_COOKIE';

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

// 从请求头里取完整 Cookie（大小写不敏感）
function findCookie(headers) {
  var keys = Object.keys(headers || {});
  for (var i = 0; i < keys.length; i++) {
    if (keys[i].toLowerCase() === 'cookie' && typeof headers[keys[i]] === 'string' && headers[keys[i]].length) {
      return headers[keys[i]];
    }
  }
  return '';
}

// 取请求域名，方便日志里识别实际来源
function hostOf(url) {
  var m = /^https?:\/\/([^/]+)/.exec(url || '');
  return m ? m[1] : '(未知域名)';
}

function main() {
  var url = ($request && $request.url) || '';
  var headers = ($request && $request.headers) || {};
  var host = hostOf(url);
  var ck = findCookie(headers);
  var last = $persistentStore.read(STORE_CK) || '';

  if (ck) {
    if (ck !== last) {
      $persistentStore.write(ck, STORE_CK);
      $persistentStore.write(host, 'DL_COOKIE_HOST');
    }
    notifyThrottled(STORE_CK, ck, '极核电铃 CK');
    console.log('[极核电铃] ck: ' + ck + '  @' + host);
  } else if (last) {
    // 当前请求无 Cookie，显示最近一次获取到的值（并注明来源域名）
    var lastHost = $persistentStore.read('DL_COOKIE_HOST') || '';
    console.log('[极核电铃] ck（最近一次获取）: ' + last + (lastHost ? '  @' + lastHost : ''));
  } else {
    console.log('[极核电铃] ck（最近一次获取）: 暂无记录');
  }

  $done({});
}

main();
