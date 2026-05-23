# Unzipper Tauri — 專案規劃草案

**作者**：Allen Ming
**建立日期**：2026-05-18
**狀態**：規劃中，尚未動工
**目標 stack**：Tauri 2.0 + React + TypeScript + Rust

---

## 🎯 動機

1. **練手藝**：Tauri + Rust 入門,建立跨平台桌面 app 經驗
2. **實用**：可取代 Keka 的個人版本(自己會用 → 持續維護動力)
3. **GitHub 作品集**:給未來客戶 / Bug Bounty 評審看的技術品牌
4. **學 Rust**:紅隊圈熱門技能(很多現代 offensive tooling 用 Rust)
5. **跨平台練習**:未來給 Windows 客戶也能用

---

## 🎬 範圍:MVP 路線圖

每個 MVP 都是「自己用得到 + 可放 GitHub release」的里程碑。

### MVP 1 — 基本解壓(1 週)

**功能**:
- 拖檔案 / 資料夾進視窗 → 解壓 ZIP → 顯示完成
- 顯示來源檔大小、解壓後檔案數
- 解壓位置:原檔同層(檔名同名資料夾)

**驗收**:
- [ ] 可拖 1 個 zip → 解壓到當前目錄
- [ ] 可拖多個 zip → 一起解壓
- [ ] 解壓失敗有 error toast
- [ ] App icon 設好(自己畫或 OSS 借用)
- [ ] README 寫好可以放 GitHub

**程式碼量**:~200-300 行(Rust 100 + React 200)

---

### MVP 2 — 加密 ZIP + 進度條(追加 1 週)

**功能**:
- 解加密 zip → 跳密碼輸入框
- 解壓進度條(按檔案數計算)
- 偵測檔案是否加密(沒密碼時自動跳 prompt)

**新增程式碼**:~100-150 行

---

### MVP 3 — 選單列模式(追加 1 週)

**功能**:
- 改為選單列 app(沒主視窗,icon 在右上)
- Drag 檔案到選單列 icon → 自動解壓
- 全域熱鍵(例如 Cmd+Shift+U 觸發選檔解壓)

**新增程式碼**:~150 行

---

### MVP 4 — 多格式(追加 1-2 週)

**功能**:
- 支援 7Z、TAR.GZ、TAR.XZ、RAR
- 自動偵測格式
- 各格式對應的 Rust crate:
  - `zip` → ZIP
  - `sevenz-rust` → 7Z
  - `tar` + `flate2` → TAR.GZ
  - `tar` + `xz2` → TAR.XZ
  - `unrar` → RAR

**新增程式碼**:~200 行

---

### MVP 5 — 壓縮功能(追加 2 週)

**功能**:
- 拖檔案 → 選擇格式 → 壓縮輸出
- 加密選項(密碼)
- 排除 Mac 殘留(.DS_Store / __MACOSX/)

**新增程式碼**:~300 行

**累計**:~1000-1200 行 code,4-6 週業餘時間。

---

## 🛠️ 技術棧

| 層 | 技術 | 為什麼 |
|---|---|---|
| 桌面框架 | Tauri 2.0 | Bundle 小 (~10MB)、記憶體輕、Rust 加分 |
| 前端 | React + TypeScript | 你會 → 零學習成本 |
| 樣式 | Tailwind CSS | 快、跟 React 整合最順 |
| 後端 | Rust | Tauri 必要、紅隊履歷加分 |
| Build | Vite (前端) + Cargo (後端) | Tauri 預設 |
| 壓縮 lib | zip / sevenz-rust / tar / flate2 | 純 Rust,無 C 依賴 |
| 狀態管理 | Zustand 或 React Context | 看複雜度 |
| 通知 | tauri-plugin-notification | macOS 系統通知 |
| 拖放 | HTML5 drag API + Tauri file drop | 雙重保險 |

---

## 📁 預期專案結構

```
unzipper-tauri/
├── src/                          # React 前端
│   ├── components/
│   │   ├── DropZone.tsx
│   │   ├── PasswordDialog.tsx
│   │   └── ProgressBar.tsx
│   ├── lib/
│   │   └── tauri-api.ts          # 包 Rust 呼叫
│   ├── App.tsx
│   └── main.tsx
├── src-tauri/                    # Rust 後端
│   ├── src/
│   │   ├── main.rs               # entry point
│   │   ├── commands/
│   │   │   ├── unzip.rs          # 解壓 commands
│   │   │   └── inspect.rs        # 檢視 zip 內容
│   │   └── lib.rs
│   ├── Cargo.toml                # Rust dependencies
│   └── tauri.conf.json           # Tauri 設定
├── public/
│   └── icons/                    # App icon (多解析度)
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
└── README.md
```

---

## ⚡ 環境準備(30 分鐘搞定)

```bash
# 1. 裝 Rust toolchain(一條指令)
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
# 安裝後重開 terminal 或 source ~/.cargo/env
rustc --version
cargo --version

# 2. 裝 Tauri 系統相依(macOS 上是 Xcode Command Line Tools)
xcode-select --install   # 第一次裝會 prompt 你同意

# 3. 用 npm create 一鍵建專案
cd ~/Documents/Developer
npm create tauri-app@latest unzipper-tauri
# 互動選擇:
#   Project name: unzipper-tauri
#   Identifier: com.allenming.unzipper
#   Frontend language: TypeScript / JavaScript
#   Frontend framework: React
#   Package manager: pnpm(推薦)或 npm

# 4. 跑起來
cd unzipper-tauri
pnpm install
pnpm tauri dev
# 30 秒內會跳出一個 macOS 視窗,裡面是 React app
```

---

## 🧪 Starter Code

### Rust:解壓 zip command

`src-tauri/src/commands/unzip.rs`:

```rust
use std::fs::File;
use std::path::PathBuf;
use zip::ZipArchive;

#[tauri::command]
pub fn unzip_file(path: String, dest: Option<String>) -> Result<UnzipResult, String> {
    let zip_path = PathBuf::from(&path);

    // 預設解到原檔同層(檔名同名資料夾)
    let dest_path = match dest {
        Some(d) => PathBuf::from(d),
        None => {
            let parent = zip_path.parent().ok_or("無法取得父目錄")?;
            let stem = zip_path.file_stem().ok_or("無法取得檔名")?;
            parent.join(stem)
        }
    };

    let file = File::open(&zip_path).map_err(|e| format!("打不開檔案:{}", e))?;
    let mut archive = ZipArchive::new(file).map_err(|e| format!("讀 zip 失敗:{}", e))?;

    let file_count = archive.len();
    archive.extract(&dest_path).map_err(|e| format!("解壓失敗:{}", e))?;

    Ok(UnzipResult {
        dest: dest_path.to_string_lossy().to_string(),
        file_count,
    })
}

#[derive(serde::Serialize)]
pub struct UnzipResult {
    pub dest: String,
    pub file_count: usize,
}
```

`src-tauri/src/main.rs`:

```rust
mod commands;

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            commands::unzip::unzip_file,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
```

`src-tauri/Cargo.toml` 加 dependencies:

```toml
[dependencies]
tauri = { version = "2", features = [] }
serde = { version = "1", features = ["derive"] }
zip = "2.1"
```

---

### React:拖檔案 + 呼叫 Rust

`src/components/DropZone.tsx`:

```tsx
import { useState } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { getCurrentWebview } from '@tauri-apps/api/webview';
import { useEffect } from 'react';

interface UnzipResult {
  dest: string;
  file_count: number;
}

export function DropZone() {
  const [status, setStatus] = useState<string>('拖檔案進來解壓');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    // 監聽 Tauri 的檔案拖放事件
    const unlisten = getCurrentWebview().onDragDropEvent(async (event) => {
      if (event.payload.type === 'drop') {
        const paths = event.payload.paths;
        for (const path of paths) {
          await handleFile(path);
        }
      }
    });

    return () => {
      unlisten.then(fn => fn());
    };
  }, []);

  async function handleFile(path: string) {
    setBusy(true);
    setStatus(`解壓中:${path}...`);
    try {
      const result = await invoke<UnzipResult>('unzip_file', { path });
      setStatus(`✓ 完成!${result.file_count} 個檔案 → ${result.dest}`);
    } catch (err) {
      setStatus(`✗ 失敗:${err}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex h-screen items-center justify-center bg-gray-100">
      <div className={`rounded-lg border-2 border-dashed p-12 text-center
        ${busy ? 'border-blue-500 bg-blue-50' : 'border-gray-400'}`}>
        <p className="text-lg">{status}</p>
      </div>
    </div>
  );
}
```

---

## 📚 學習資源(按學習順序)

### Tauri
1. **官網 Get Started**(5 分鐘掃過)
   https://tauri.app/start/
2. **Quick Start tutorial**(30 分鐘跑通 hello world)
   https://tauri.app/start/create-project/
3. **Tauri 2.0 docs**(需要時查)
   https://tauri.app/develop/
4. **Awesome Tauri**(找類似專案參考)
   https://github.com/tauri-apps/awesome-tauri

### Rust(如果完全沒經驗)
1. **The Rust Book Ch 1-6**(4-6 小時可讀完)
   https://doc.rust-lang.org/book/
   重點:variables / functions / control flow / ownership / structs / enums
   **不需要學的(這 app 用不到)**:lifetimes 進階、async、unsafe、macros
2. **Rust by Example**(互動式範例)
   https://doc.rust-lang.org/rust-by-example/
3. **Rustlings**(小練習題,邊做邊學)
   https://github.com/rust-lang/rustlings

### Rust crates 文件
- `zip` crate:https://docs.rs/zip/
- `tar` + `flate2`:https://docs.rs/tar/, https://docs.rs/flate2/
- `sevenz-rust`:https://docs.rs/sevenz-rust/

---

## 🎨 設計決策(為什麼這樣選)

### Q1:為什麼 Tauri 不 Electron?
- Bundle: 10MB vs 200MB
- 記憶體: 50MB vs 300MB
- Rust 對紅隊履歷 = bonus
- React 同樣能用,前端零成本

### Q2:為什麼 Tauri 不 SwiftUI?
- SwiftUI 只 macOS(你未來想給 Windows 客戶用就死路)
- 要學 Swift(學習成本高)
- 要用 Xcode(你習慣 VS Code)
- 用 Rust 對技術品牌更有區隔

### Q3:為什麼 MVP 1 不直接做選單列版?
- 主視窗版開發 / debug 簡單
- 等核心功能穩了再轉選單列(避免一邊改架構一邊改功能)

### Q4:為什麼支援 ZIP 開始不一次做完?
- ZIP 用 `zip` crate 最成熟、bug 最少
- 7Z / RAR 各有各的雷
- 先把 ZIP 做到「比 macOS 內建好」再加格式

### Q5:要不要做 macOS Native menu bar app?
- MVP 3 才轉,需要學 `tauri-plugin-positioner` + `tauri-plugin-tray`
- 主視窗版做完後改成 menu bar 不難(架構共用)

---

## 🚀 第一個 milestone checklist

**目標**:30 分鐘環境準備 + 1 週做完 MVP 1

```
環境準備(30 min)
  □ 裝 Rust toolchain
  □ xcode-select --install
  □ npm create tauri-app@latest unzipper-tauri
  □ pnpm tauri dev 跑通 hello world

實作 MVP 1(5-7 天,每晚 1-2 小時)
  □ Day 1:研究 Tauri file drop API
  □ Day 2:寫 unzip Rust command(先讀 zip crate 文件)
  □ Day 3:寫 React DropZone component
  □ Day 4:串接前後端,能解一個 zip 就好
  □ Day 5:error handling + toast 訊息
  □ Day 6:UI 美化(Tailwind)
  □ Day 7:寫 README + 截圖 + 推 GitHub
```

---

## 🔗 未來考量

### 上架 App Store?
- 需要 Apple Developer 帳號 $99/年
- Tauri app 上 App Store 可行但需要 codesigning + notarization
- 第一版先在 GitHub release,等成熟再考慮

### 收費 / OSS?
- 建議 OSS(GitHub stars 對技術品牌幫助大)
- 想收費可以走「OSS + 進階功能 Pro 版」
- 或者「打賞 / GitHub Sponsors」

### 跨平台 build?
- macOS:本機 build(一勞永逸)
- Windows:用 GitHub Actions Windows runner cross-build
- Linux:用 GitHub Actions Ubuntu runner

### App 名稱建議
- Unzipper(直白)
- Foxtract(記憶點高,「fox + extract」狐狸偷蛋的暗梗)
- Snapzip(snap + zip)
- Pochette(法文「小袋子」)
- 你的命名 → 自己決定

---

## 📝 開始之前最後一句

不要把這份 spec 當「做完才能交付」。
**先跑通 hello world,再看著做**。Tauri 文件很完整,邊做邊查比先讀完手冊有效率。

**「動手 10 分鐘」打贏「規劃 1 小時」**。

開幹去吧 🚀
