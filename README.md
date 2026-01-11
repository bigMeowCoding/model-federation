# Module Federation + Vite 示例（@module-federation/vite）

本仓库包含一个最小可运行的 Module Federation 演示，基于 Vite 与 React：
- remote：暴露一个远程组件 RemoteButton
- host：消费远程组件并在本地渲染

参考配置文件：
- remote 配置：[vite.config.ts](file:///Users/zhouyijun/develop/frontend/exercise/model-federation/remote/vite.config.ts)
- host 配置：[vite.config.ts](file:///Users/zhouyijun/develop/frontend/exercise/model-federation/host/vite.config.ts)

## 插件配置项说明

以下为 @module-federation/vite 插件的核心配置项与作用，示例见上述两个配置文件。

**通用**
- name
  - 描述：当前应用在联邦中的名称；remote 与 host 都需要设置。
  - 作用：在远程暴露与主机引用时作为标识使用。
- filename
  - 描述：联邦入口构建产物文件名，一般为 remoteEntry.js。
  - 作用：remote 构建时生成该文件；host 引导自身联邦初始化时也会使用。
- shared
  - 描述：共享依赖列表（数组或对象）。
  - 作用：确保 host 与 remote 复用同一份依赖（如 react、react-dom），避免多实例冲突与体积膨胀。
  - 进阶：可使用对象形式指定 singleton、requiredVersion 等（与 webpack Module Federation 思路一致）。

**remote 专属**
- exposes
  - 描述：暴露模块的映射表，键为暴露名（供 host import 使用），值为本地源码路径。
  - 作用：让 host 以 `import('remote/模块名')` 的方式动态加载远程模块。

**host 专属**
- remotes
  - 描述：声明可消费的远程应用集合。
  - 典型字段：
    - type：远程类型，常用为 "module"（ESM）。
    - name：远程应用名称（需与远程的 name 对应）。
    - entry：远程入口地址（指向远程部署的 remoteEntry.js）。
    - entryGlobalName：远程在全局命名空间中的名称（兼容某些加载模式）。
    - shareScope：共享依赖作用域名称，通常为 "default"。
  - 作用：告知 host 如何发现并加载远程模块。
- hostInitInjectLocation
  - 描述：控制 host 初始化脚本注入位置；"html"（默认，注入到 index.html）或 "entry"（注入到入口脚本）。
  - 作用：当应用不从 index.html 启动时，选择 "entry" 以保证初始化在正确位置执行。
- bundleAllCSS
  - 描述：是否将所有 CSS 资源添加到每个暴露模块；默认 false。
  - 作用：为远程模块打包 CSS，适合需要远程模块自带样式的场景；开启会增加体积。

## 关键配置片段

**remote**
```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { federation } from '@module-federation/vite'

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: 'remote',
      filename: 'remoteEntry.js',
      exposes: {
        './RemoteButton': './src/RemoteButton.tsx',
      },
      shared: ['react', 'react-dom'],
    }),
  ],
  server: { port: 5174, origin: 'http://localhost:5174' },
  build: { target: 'chrome89' }
})
```

**host**
```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { federation } from '@module-federation/vite'

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: 'host',
      remotes: {
        remote: {
          type: 'module',
          name: 'remote',
          entry: 'http://localhost:5174/remoteEntry.js',
          entryGlobalName: 'remote',
          shareScope: 'default',
        },
      },
      filename: 'remoteEntry.js',
      shared: ['react', 'react-dom'],
      hostInitInjectLocation: 'html',
      // bundleAllCSS: true
    }),
  ],
  server: { port: 5173, origin: 'http://localhost:5173' },
  build: { target: 'chrome89' }
})
```

## 远程模块加载方式
- host 使用动态导入加载远程模块：
  - 代码：[App.tsx](file:///Users/zhouyijun/develop/frontend/exercise/model-federation/host/src/App.tsx)
```tsx
import { Suspense, lazy } from 'react'
const RemoteButton = lazy(() => import('remote/RemoteButton'))

function App() {
  return (
    <Suspense fallback={<div>Loading remote...</div>}>
      <RemoteButton />
    </Suspense>
  )
}
```
- remote 暴露组件：
  - 代码：[RemoteButton.tsx](file:///Users/zhouyijun/develop/frontend/exercise/model-federation/remote/src/RemoteButton.tsx)

## 运行与联调
- 启动 remote：进入 `remote`，运行 `npm run dev`（默认端口 5174）
- 启动 host：进入 `host`，运行 `npm run dev`（当前示例端口 5175）
- 打开 host 页面进行联调（示例预览地址可能为 http://localhost:5175/）

## 常见问题与建议
- 端口占用：Vite 会自动切换端口；确保 host 的 remotes.entry 指向实际 remote 端口。
- 依赖共享：将 react、react-dom 放入 shared，必要时使用 singleton 保证单实例。
- 注入位置：当应用不是从 index.html 加载，设置 `hostInitInjectLocation: 'entry'`。
- 部署：生产环境将 host 的 remotes.entry 改为远程部署地址（CDN/独立站点），remote 专案独立构建与部署。

