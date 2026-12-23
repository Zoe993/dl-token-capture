# 极核电铃 DL模块 Cookie 抓取（Surge）

针对「DL模块」小程序（深圳市尚彩轩电子科技有限公司）的 Surge Cookie(ck) 抓取模块，仅抓取自己账号请求头里的完整 Cookie，存到本机 `$persistentStore`，不联网、不外发、不改写请求。

## 远程订阅

Surge → 模块 → 安装新模块，粘贴：

```
https://raw.githubusercontent.com/Zoe993/dl-token-capture/main/dl-token.sgmodule
```

## 使用

1. 开启 MITM 并安装/信任 Surge CA 证书
2. 在「DL模块」小程序里完成一次登录/刷新，触发带 Cookie 的请求
3. 在 Surge 日志查看 `[极核电铃] ck:完整值`，值变化时弹通知（1 分钟内不重复）

## 说明

- 当前为宽匹配所有 HTTPS 请求（未知小程序后端域名），脚本内已排除微信官方域名。
- 抓到后可在日志里看到实际请求的域名，把 `pattern` 与 `MITM hostname` 收窄成该域名以降低开销。
- 仅供本人账号自用，勿用于他人流量。
