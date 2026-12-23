# 达理登录 token 抓取（Surge）

针对「DL模块」小程序（深圳市尚彩轩电子科技有限公司 / 电岭）的 Surge token 抓取模块，抓请求头里的 `token`，用于粘贴到 ride智行 等配套 App 的「达理登录 token」输入框。仅存本机 `$persistentStore`，不联网、不外发、不改写请求。

## 远程订阅（固定链接，不含版本号）

Surge → 模块 → 安装新模块，粘贴：

```
https://raw.githubusercontent.com/Zoe993/dl-token-capture/main/dl-token.sgmodule
```

> 更新约定：以后更新只覆盖 `dl-token.sgmodule` 与 `dl-token.js`，订阅链接保持不变；版本号只写在模块 `#!desc` 说明里。

## 使用

1. 开启 MITM 并安装/信任 Surge CA 证书
2. 打开「DL模块」小程序完成手机号授权登录 / 刷新，触发带 `token` 请求头的业务请求
3. 在 Surge 日志查看 `[达理] tk:完整值 @域名`，复制 token 粘贴到配套 App 的「达理登录 token」框
4. 只输出带 token 的请求，微信 SDK / 图片 CDN 等噪声静默跳过；通知 1 分钟内不重复

## 说明

- 当前为宽匹配所有 HTTPS 请求，日志末尾 `@域名` 标出实际来源，确认后可把 `pattern` 与 `MITM hostname` 收窄成该域名以降低开销。
- 仅供本人账号自用，勿用于他人流量。
