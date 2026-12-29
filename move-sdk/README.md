# Move SDK

`move-sdk` 是 **Move** 浏览器的开源 TypeScript/JavaScript 控制层。安装 Move 客户端后，内置运行时会自动将 SDK 注入到通过 `move-browser nodejs` 执行的脚本全局作用域中，无需额外 `npm install`。

> 本目录包含 `move-sdk` 的 TypeScript 源码与接口文档（MIT 协议）；Move 浏览器安装包请前往 [GitHub Releases](https://github.com/InferiorDuck/Move/releases) 下载。

## 模块说明

| 文件 | 职责 |
| :--- | :--- |
| [src/index.ts](src/index.ts) | 入口导出：任务空间（`TaskSpace`）、配置档（`profiles`）、生命周期收尾与全局挂载 |
| [src/matrix.ts](src/matrix.ts) | 独立环境与远程环境管理、模板导入导出、多环境并发矩阵调度（`runMatrix`） |
| [src/page.ts](src/page.ts) | 页面操作：导航、无障碍快照（`snapshot`）、截图、弹窗、文件上传/下载、隔离区求值 |
| [src/input.ts](src/input.ts) | 拟人化输入引擎：三次贝塞尔最小加加速度鼠标轨迹、钟形惯性滚动、自然打字节奏 |
| [src/targets.ts](src/targets.ts) | 多选择器定位（`ref` / `role` / `css` / `text` / `xpath` / `href`）、旧 `@ref` 失效防护与可交互性检查 |
| [src/waits.ts](src/waits.ts) | `networkidle` 在途请求等待、URL 通配符 / 正则 / 谓词匹配器 |
| [src/transport.ts](src/transport.ts) | 本地通道通信、CDP 请求超时与取消清理、事件监听封装 |

## 快速示例

### 1. 创建任务空间并操作页面

```js
const space = await createTaskSpace('research');
const page = await space.newPage('https://example.org/');

// 获取页面结构快照
console.log(await page.snapshot());

// 拟人化点击并查看动作回执（新开页 / 弹窗状态）
const receipt = await page.click('text=More information');
console.log(receipt.popups, receipt.dialog);

// 任务结束并保留指定页面
await space.finish({ keep: [page] });
```

### 2. 人机协同：遇到验证码交给人，完成后无缝接回

```js
const space = await createTaskSpace('account-flow');
const page = await space.newPage('https://example.org/login');

// 移交控制权给用户完成登录或人机验证
await space.handOff();

// 等待用户在浏览器界面交还控制权
await space.waitForControl({ timeout: 300000 });
console.log('已接回控制权，继续执行后续步骤:', await page.url());
```

### 3. 多独立环境并发矩阵（`runMatrix`）

```js
const envs = await listEnvironments();
const isolatedIds = envs.filter((e) => e.kind === 'isolated').map((e) => e.id);

const results = await runMatrix(
  isolatedIds,
  async (ctx) => {
    return { envId: ctx.id, pid: ctx.kind === 'isolated' ? ctx.pid : null };
  },
  { concurrency: 3, timeoutMs: 60000, closeOnDone: true },
);

console.log(results);
```

### 4. 拟人化输入参数控制

默认情况下，鼠标移动、滚轮滚动与键盘输入均启用拟人化节奏；也可以按单次调用灵活调节：

```js
// 鼠标平滑移动到目标坐标（默认贝塞尔曲线 + 最小加加速度）
await page.mouse.move(640, 360);

// 惯性分段滚轮
await page.mouse.wheel(0, 480);

// 自然节奏打字（可调节基础间隔，或设置 smooth: false 关闭拟人节奏）
await page.keyboard.type('Hello Move Browser', { delay: 55 });
```

## 自行修改与重新构建

你可以直接修改 `src/` 中的定位算法、拟人化鼠标/键盘节奏或任务空间封装，再重新编译为 `dist/bundle.js` 替换 Move 安装目录下的 `move-sdk/bundle.js`：

```powershell
cd move-sdk
npm install
npm run build
# 将生成的 dist/bundle.js 复制覆盖 Move 安装目录中的 move-sdk/bundle.js
```

## 通过命令行运行

确保已安装并启动 Move 浏览器后，使用安装目录中的 `move-browser.exe` 执行脚本：

```powershell
# 运行单行表达式
move-browser nodejs -e "console.log(await move.getBrowserVersion())"

# 运行本地 ES 模块脚本
move-browser nodejs ./my-task.mjs
```
