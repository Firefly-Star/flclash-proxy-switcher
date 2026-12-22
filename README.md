# FlClash Proxy Switcher

一个轻量级 Chromium（Chrome / Edge）Manifest V3 扩展，用于一键切换当前浏览器配置（Profile）的网络模式：

- **FlClash 代理 (`127.0.0.1:7890`)**：将当前 Profile 的流量通过本地 FlClash 端口转发（支持 `HTTP Mixed` / `SOCKS5`，可在设置中自定义主机与端口）
- **强制直连 (`Direct`)**：绕过系统代理，直接连接目标网络
- **跟随系统 (`System`)**：恢复使用操作系统默认代理设置

## 注意事项

由于 Chromium 的 `chrome.proxy` API 按 **浏览器 Profile（配置）** 生效，同一个 Profile 下的普通窗口会共享代理设置；不同 Chrome Profile 或 Edge 之间相互独立，可各自切换。

## 安装方式

1. 打开 `chrome://extensions` 或 `edge://extensions`
2. 开启右上角 **开发者模式**
3. 点击 **加载已解压的扩展程序**，选择本项目目录即可
