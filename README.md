# loon-plugins

自用 [Loon](https://nsloon.com/)（iOS / iPadOS）去广告插件合集，包含配套脚本、规则与复写配置。

## 插件列表

| 插件名称 | 文件 | 配套脚本 | 最低 Loon 版本 | 一键导入 | Raw 订阅地址 |
| --- | --- | --- | --- | --- | --- |
| 雷速体育彻底去广告 | `Leisu_Pure.lpx` | `leisu_no_ad.js` | **3.5.1 (983)+** | [一键导入 Loon](https://www.nsloon.com/openloon/import?plugin=https%3A%2F%2Fraw.githubusercontent.com%2Fzeromagic46%2Floon-plugins%2Fmain%2FLeisu_Pure.lpx) | [Raw](https://raw.githubusercontent.com/zeromagic46/loon-plugins/main/Leisu_Pure.lpx) |
| JavDB 去广告 | `javdb.plugin` | `javdb_startup.js` | **2.x / 3.x** | [一键导入 Loon](https://www.nsloon.com/openloon/import?plugin=https%3A%2F%2Fraw.githubusercontent.com%2Fzeromagic46%2Floon-plugins%2Fmain%2Fjavdb.plugin) | [Raw](https://raw.githubusercontent.com/zeromagic46/loon-plugins/main/javdb.plugin) |

> 也可以在 iOS Safari 中直接打开 URL Scheme：
> - 雷速体育：`loon://import?plugin=https%3A%2F%2Fraw.githubusercontent.com%2Fzeromagic46%2Floon-plugins%2Fmain%2FLeisu_Pure.lpx`
> - JavDB：`loon://import?plugin=https%3A%2F%2Fraw.githubusercontent.com%2Fzeromagic46%2Floon-plugins%2Fmain%2Fjavdb.plugin`

## 使用前必读

### 1. Loon 版本要求

- **`Leisu_Pure.lpx`** 使用了 Loon 3.5+ 的 `.lpx` 新语法（`request if ... then ...` / `response if ... then ...`），请确保 Loon 版本 **≥ 3.5.1 (983)**。
- **`javdb.plugin`** 采用标准 `.plugin` 语法，兼容 Loon 2.x 与 3.x。

### 2. 必备开关

使用上述插件前，请在 Loon 中开启：

1. **MitM**（并已生成、安装且在系统「设置 → 通用 → 关于本机 → 证书信任设置」中信任 Loon CA 证书）
2. **HTTP 复写（Rewrite）**
3. **脚本（Script）**

### 3. MitM 解密范围说明

各插件仅对去广告必需的以下主机启用 `[MitM]`，不会解密银行、支付等无关域名：

- **雷速体育（`Leisu_Pure.lpx`）**：`app-gateway.leisuapi.com`、`cdn.leisu.com`、`s3plus.meituan.net`、`img1.360buyimg.com`
  - 其中 `s3plus.meituan.net` 与 `img1.360buyimg.com` 仅用于结合 `USER-AGENT,"leisu*"` 拦截雷速 App 内拉取的开屏素材，不影响美团、京东等其他 App 正常使用。
- **JavDB（`javdb.plugin`）**：`apidd.spthgb.com`、`jdforrepam.com`、`tp.spfcas.com`

## 文件说明

```text
.
├── Leisu_Pure.lpx      # 雷速体育彻底去广告插件（Loon 3.5.1+）
├── leisu_no_ad.js      # 雷速 /params 响应解密与全局广告开关关闭脚本
├── javdb.plugin        # JavDB 去广告插件
├── javdb_startup.js    # JavDB /startup 响应开屏与公告清理脚本
├── LICENSE             # MIT License
└── README.md
```

## 免责声明

本仓库插件与脚本仅供个人学习与网络调试交流使用，请勿用于任何商业或违反相关法律法规的用途。

## License

基于 [MIT License](LICENSE) 开源。
