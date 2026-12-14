# SwipeBack Studio — 跨平台双边缘侧滑返回架构与双端迁移指南

> 目标：在 **Windows + Android 手机/模拟器** 条件下完成交互大方向验收；待接入 **Mac + iPhone** 后，以极低改造成本迁移至 iOS 真机，并平滑对接苹果官方控件（`expo-glass-effect` / UIKit `UIVisualEffectView` / Cupertino / Native Stack）。

---

## 1. 五层解耦架构总览

```text
+-------------------------------------------------------------------+
| Layer 5: Acceptance Demo & QA Shell (src/demo/, App.tsx)          |
|   - 控制中心、多场景验收页、实时遥测 HUD、热区高亮开关            |
+-------------------------------------------------------------------+
| Layer 4: Stack Container & Gesture Coordinator                    |
|   - src/swipe-back-kit/container/SwipeBackStackContainer.tsx      |
|   - manualActivation 边缘锁定 · 垂直/横向冲突仲裁 · Android 返回键 |
+-------------------------------------------------------------------+
| Layer 3: Pluggable Renderers (UI-Thread 60/120fps)                |
|   - renderers/LiquidGlassEdgeIndicator.tsx (Apple 液态玻璃图标)   |
|   - renderers/transitionStyles.ts (经典平移 & 预见式返回动效)     |
+-------------------------------------------------------------------+
| Layer 2: Platform & Apple Official Control Adapters               |
|   - adapters/surface/   -> CrossPlatformGlass vs AppleNativeGlass |
|   - adapters/chrome/    -> NeutralChrome vs AppleCupertinoChrome  |
|   - adapters/haptics/   -> ExpoHaptics (iOS 映射 UIImpactFeedback)|
|   - adapters/navigation/-> ManagedStack & NativeStackBlueprint    |
+-------------------------------------------------------------------+
| Layer 1: Pure Core Engine (Zero UIKit / Zero Android Dependency)  |
|   - core/types.ts, core/physics.ts, core/workletBridge.ts         |
|   - 左右边缘热区判定、弹性阻尼曲线、Y轴随动钳位、阈值/速度仲裁    |
+-------------------------------------------------------------------+
```

---

## 2. 目录结构说明

- `src/swipe-back-kit/core/`
  - `types.ts`: 全局配置项、状态机（`IDLE -> TRACKING -> ARMED -> COMMITTING / CANCELLING`）与适配器接口协议。
  - `physics.ts`: 带 `'worklet'` 标记的纯数学函数（既可跑在 Reanimated UI 线程，也可在 Node 直接单元测试）。
  - `workletBridge.ts`: Reanimated v4 (`react-native-worklets` `scheduleOnRN`) 线程桥接。
  - `conflictRegistry.tsx`: 子页面手势冲突区域上下文声明。
- `src/swipe-back-kit/adapters/`
  - `surface/CrossPlatformGlassSurface.tsx` & `BlurTargetContext.tsx`: 跨端液态玻璃材质层（Android 使用 `expo-blur` 的 `BlurTargetView` + `blurMethod="dimezisBlurView"` 实现底层内容真实实时模糊，叠加透明折射体、SVG 顶光拱与焦散描边），同时提供圆形玻璃 Icon 与安卓工程学弧形拉出区两种形态。
  - `surface/AppleNativeGlassSurface.tsx`: 苹果官方液态玻璃适配层（封装 `expo-glass-effect` 的 `GlassView` 与 `isLiquidGlassAvailable()`，iOS 26+ 自动启用原生折射；**遵循 `GlassView` 不可设 `opacity: 0` 的系统约束**）。
  - `chrome/ChromeAdapter.tsx`: 页面导航栏与卡片壳层适配器，支持一键从 `Cross-Platform Neutral` 切换至 `Apple Cupertino / Liquid Glass`。
  - `haptics/HapticsAdapter.ts`: `ExpoHapticsAdapter`，越过阈值触发单次 `ImpactFeedbackStyle.Medium`，回退取消触发轻量 `selectionAsync`。
  - `navigation/NavigationAdapter.ts` & `NativeStackAdapterBlueprint.ts`: 栈管理接口与未来接入原生 `UINavigationController` / `react-native-screens` 的桥接蓝图。
- `src/swipe-back-kit/renderers/`
  - `LiquidGlassEdgeIndicator.tsx`: 双形态液态玻璃返回指示器（`glass-circle` 悬浮圆形玻璃 Icon 与 `glass-edge-curve` 液态玻璃弧形区），支持手指 Y 轴随动、弹性拉伸与过阈值弹簧放大高亮。
  - `transitionStyles.ts`: 同时驱动 **液态玻璃图标 + 预见式返回（缩放/圆角/位移透出上一页）** 与 **iOS 经典平移转场（右边缘支持跟手左移或统一右移）**。
- `src/swipe-back-kit/container/SwipeBackStackContainer.tsx`: 原生线程 `Gesture.Race(leftPan, rightPan)` 边缘手势协调器，通过 `.hitSlop()` 精确限定在 `28dp` 左右热区，配合 `.failOffsetY([-8, 8])` 与 RNGH `ScrollView` 原生仲裁，避免垂直急滑或中屏横向轮播冲突（行为对齐 iOS `UIScreenEdgePanGestureRecognizer`）。

---

## 3. Windows + 安卓手机 / 模拟器即时验收指南

1. **启动开发服务器**：
   ```powershell
   npx expo start
   ```
2. **手机 / 模拟器连接**：
   - 手机安装 **Expo Go**，与 Windows PC 连入同一局域网后扫码即可运行（若局域网受限，可使用 `npx expo start --tunnel` 或 USB `adb reverse tcp:8081 tcp:8081`）。
3. **关键：安卓全面屏手势冲突避让（`androidEdgeInsetOffset`）**：
   - 两年前的安卓真机若开启了「全面屏手势」，系统会优先拦截屏幕最外侧 `0~24dp` 的边缘滑动。
   - 因此控制中心默认将 **热区距边缘内缩设为 `24dp`**，并在子页面左右渲染虚线蓝色热区带：你可以直接从蓝带内侧向屏幕中央滑，即可 100% 验收我们自研的左右双侧滑、液态玻璃图标、Y 轴随动、过阈值震动和预见式返回！
   - 若想在安卓上测 **0dp 贴边真边缘效果**，可临时把手机系统导航改为「三键导航」，然后在控制中心一键切换为 `0dp 真边缘 (iOS态)`。

---

## 4. 未来有 Mac + iPhone 后的低成本迁移与苹果官方控件适配清单

| 迁移维度 | 当前安卓验收态 | 迁入 Mac + iPhone 后改动范围 |
| :--- | :--- | :--- |
| **核心手势与物理引擎** | `src/swipe-back-kit/core/*` | **0 改动**，双端 100% 复用 |
| **Apple 液态玻璃官方控件** | `CrossPlatformGlassSurface` | **0 代码改动**（`glassSurfaceMode: 'auto'` 下 iOS 26+ 自动激活 `AppleNativeGlassSurface` -> 原生 `GlassView`） |
| **iOS 原生震动马达** | `ExpoHapticsAdapter` | **0 改动**，底层直连 `UIImpactFeedbackGenerator` |
| **页面头部与苹果官方控件壳** | `neutralChromeAdapter` | 在 `ChromeAdapter.tsx` 开启 `apple-cupertino`，或按需替换为原生 SwiftUI / UIKit 桥接组件 |
| **原生导航栈接入** | `ManagedStackAdapter` | 在路由入口层替换为 `NativeStackAdapterBlueprint` 对接 `@react-navigation/native-stack`（`UINavigationController`），业务页面零改动 |
| **贴边热区参数** | `androidEdgeInsetOffset: 24` | 在默认配置按平台区分：`Platform.OS === 'ios' ? 0 : 24`（若未来安卓打包原生 APK，还可配 `systemGestureExclusionRects` Config Plugin 接管贴边） |

### Mac 上构建 iOS 真机调试包命令参考
```bash
# 在 Mac 上安装 iOS 原生工程依赖并跑真机/模拟器（完整激活 GlassView 与原生触感）
npx expo prebuild --platform ios
npx expo run:ios --device
```
