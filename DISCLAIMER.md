# 法律免责声明（Legal Disclaimer）

**生效日期 / Effective Date**：2026-12-20  
**适用项目 / Project**：`dingdong-icons`（https://github.com/GitHubNull/dingdong-icons）

使用、复制、修改或分发 `dingdong-icons`（以下简称“本项目”，包括 SVG 图标、Vue 组件、TypeScript 源码、脚本及文档）即表示您已阅读、理解并同意本免责声明。本文件是对根目录 [`LICENSE`](LICENSE)（MIT License）的补充说明；如本文件与 `LICENSE` 正文存在不一致，**以 `LICENSE` 英文正文为准**。

---

## 1. 按“原样”提供与无担保声明

本项目按**“原样”（AS IS）**提供，不附带任何明示或暗示的担保，包括但不限于对适销性（MERCHANTABILITY）、特定用途适用性（FITNESS FOR A PARTICULAR PURPOSE）、非侵权性（NONINFRINGEMENT）、准确性、完整性或无错误运行的担保。

图标的设计语义、视觉识别度及与特定业务场景的匹配度，均由使用方自行判断与验收。本项目不保证图标在所有分辨率、显示器、操作系统、浏览器或文化语境下均不会产生歧义。

> **English**：THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.

## 2. 责任限制

在任何情况下，本项目的作者、版权持有人及贡献者均不对因使用或无法使用本项目而产生的任何直接、间接、附带、特殊、惩戒性或后果性损害（包括但不限于利润损失、数据丢失、业务中断、安全事件或第三方索赔）承担责任，无论该索赔基于合同、侵权（包括过失）还是其他法律依据，即使已被告知发生此类损害的可能性。

> **English**：IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## 3. 商标、品牌与第三方权利

1. **项目标识**：“叮咚 / Dingdong”及相关项目名称、标识（如有）仅用于标识本软件来源，不授予任何商标使用许可。
2. **第三方产品名称**：本项目文档、代码注释或映射表（如 `fasIconMap.ts`、`docs/icon-dedupe-map.md`）中提及的 Font Awesome、Remix Icon、Vue、Vite、Burp Suite、Node-RED 等名称与商标，均归其各自权利人所有，仅用于技术兼容说明或设计参照，不表示相关权利人对本项目的背书或关联。
3. **使用方内容**：将本项目图标嵌入您的产品时，您应确保图标的组合使用不侵犯任何第三方的商标、著作权、外观设计专利或其他合法权益。

## 4. 第三方开源组件与许可归属

本项目采用 MIT License 开源（见 [`LICENSE`](LICENSE)），运行时依赖以下第三方开源项目，其权利归各自作者及贡献者所有：

| 依赖 | 用途 | 许可证 | 说明 |
|------|------|--------|------|
| `vue` | 组件运行时（peerDependency） | MIT License | 由使用方项目安装 |
| `@remixicon/vue` | RemixIcon 组件与 `fas` 映射目标（peerDependency） | Apache License 2.0 | 通过 `dingdong-icons/remix` 转导出 |
| `@vitejs/plugin-vue`、`vite`、`vitest`、`typescript`、`vue-tsc`、`happy-dom` 等 | 开发与测试工具（devDependencies） | 各自开源许可证 | 不会打包进发布产物 |

**特别说明**：
- `src/fasIconMap.ts` 仅提供历史 Font Awesome 类名字符串到 `@remixicon/vue` 组件的映射关系，**本项目不分发 Font Awesome 的字体文件或 SVG 源文件**。
- 库内 `dd-*` 图标均为按 24×24 网格规范独立绘制的矢量几何图形；参考业界通用交互范式（如分享、PDF 标签牌等）不构成对任何第三方受保护素材的复制。

## 5. 安全与攻防类图标的合规使用声明

本项目的 `Security` 等业务分组包含用于安全工具界面的标识性图标（例如 `dd-brute-force`、`dd-rce`、`dd-sqli`、`dd-xss`、`dd-csrf`、`dd-ssrf`、`dd-payload`、`dd-exploit`、`dd-intruder`、`dd-repeater` 等）。

1. 这些图标**仅为用户界面视觉符号**，本身不包含任何攻击性代码、漏洞利用载荷或入侵功能。
2. 您应将集成此类图标的安全工具**仅用于经明确授权的安全测试、渗透测试、CTF 竞赛、漏洞研究、防御建设与教学演示**。
3. 严禁将相关工具或素材用于未经授权的网络访问、攻击、破坏或任何违反适用法律法规的活动。因使用方违规使用而产生的全部法律责任，由使用方自行承担。

## 6. 版本演进与储备图标说明

- 本项目在 `0.x` 阶段持续演进。`UI`、`Security`、`Network`、`Codec`、`Widget`、`Platform` 等分组中包含面向路线图前瞻推演的储备图标（见 [`docs/icon-roadmap-catalog.md`](docs/icon-roadmap-catalog.md)）。
- 储备图标的命名、视觉细节或分组归属可能随真实业务落地而调整。生产环境建议锁定确切版本号（如 `dingdong-icons@0.4.0`），升级前查阅 [`CHANGELOG.md`](CHANGELOG.md)。

## 7. 隐私与数据安全

本项目为纯前端静态资源与 Vue 组件库，**不包含任何网络请求、遥测、埋点、Cookie 读写或用户数据收集逻辑**。构建脚本（`scripts/*.mjs`）仅读写本地项目目录内的 SVG 与 TypeScript 文件。

## 8. 非法律意见与条款可分割性

本文件仅为项目使用与合规提示，不构成正式法律意见。如您需要在受监管行业或商业产品中大规模使用，请咨询专业法律顾问。若本文件任何条款被有管辖权的法院认定为无效或不可执行，其余条款仍然有效。

---

## English Summary

By using, copying, modifying, or distributing `dingdong-icons`, you agree to the following:

1. **AS IS & No Warranty**: The software is provided "AS IS", without warranty of any kind, express or implied (including merchantability, fitness for a particular purpose, and noninfringement), as set forth in the MIT [`LICENSE`](LICENSE).
2. **Limitation of Liability**: The authors and copyright holders shall not be liable for any direct, indirect, incidental, special, or consequential damages arising from the use or inability to use this software.
3. **Trademarks & Third-Party Rights**: All third-party names and trademarks (e.g., Vue, Remix Icon, Font Awesome) belong to their respective owners and are referenced solely for compatibility. No Font Awesome font or SVG assets are bundled.
4. **Security Icons**: Offensive-security-related icons (e.g., `dd-rce`, `dd-sqli`, `dd-brute-force`) are purely visual UI symbols intended solely for authorized security testing, defensive research, CTFs, and education. Unauthorized use is strictly prohibited.
5. **Pre-1.0 Evolution**: Roadmap/reserve icons may evolve in future `0.x` releases; pin exact versions in production.
6. **Privacy**: This library performs no network requests, telemetry, or data collection.

For the full binding license terms, see [`LICENSE`](LICENSE).
