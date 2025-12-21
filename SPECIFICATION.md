# 単語テスト作成アプリケーション 仕様書

## 📋 目次

1. [プロジェクト概要](#プロジェクト概要)
2. [技術スタック](#技術スタック)
3. [システム構成](#システム構成)
4. [機能仕様](#機能仕様)
5. [画面仕様](#画面仕様)
6. [印刷仕様](#印刷仕様)
7. [デザインシステム](#デザインシステム)
8. [データベース設計](#データベース設計)
9. [コーディング規約](#コーディング規約)
10. [デプロイメント](#デプロイメント)

---

## プロジェクト概要

### プロジェクト名
**単語テスト作成アプリケーション (Test Generator)**

### 目的
学校や学習塾向けに、英単語テストを簡単に作成・印刷できるWebアプリケーションを提供する。

### ターゲットユーザー
- 教員（中学・高校）
- 学習塾の講師
- 学生（自習用）

### 主要機能
1. 科目・単元選択による単語テスト自動生成
2. 難易度・問題数のカスタマイズ
3. プロフェッショナルな印刷レイアウト
4. 印刷履歴の管理
5. タブレット対応のキオスク端末モード

---

## 技術スタック

### バックエンド
- **言語**: Ruby 3.x
- **フレームワーク**: Ruby on Rails 8.x
- **アセット管理**: Propshaft
- **データベース**: SQLite (開発) / PostgreSQL (本番想定)

### フロントエンド
- **CSS**: Tailwind CSS 3.x
- **JavaScript**: Stimulus (Hotwire)
- **アイコン**: 絵文字 + SVG

### インフラ
- **開発環境**: GitHub Codespaces
- **バージョン管理**: Git / GitHub
- **デプロイ**: GitHub Codespaces (開発) / Cloudflare Pages (本番想定)

### 主要ライブラリ
- **Turbo**: ページ遷移の高速化
- **Stimulus**: JavaScriptコントローラー
- **QR Code API**: QRコード生成

---

## システム構成

### ディレクトリ構造

```
webapp/
├── app/
│   ├── assets/
│   │   ├── images/
│   │   │   ├── book-printer-bg.png         # ランディング画面背景
│   │   │   └── book-printer-illustration.png
│   │   └── stylesheets/
│   │       ├── application.css             # メインCSS
│   │       ├── application.tailwind.css    # Tailwind設定
│   │       ├── landing.css                 # ランディング画面専用
│   │       ├── show_page.css               # 完了・印刷画面専用
│   │       ├── index_page.css              # 履歴画面専用
│   │       ├── step2_page.css              # Step2画面専用
│   │       ├── kiosk-ui.css                # 共通UIコンポーネント
│   │       ├── glassmorphism.css           # ガラスモーフィズム効果
│   │       ├── kiosk.css                   # Kiosk共通スタイル
│   │       ├── print.css                   # 印刷専用スタイル
│   │       └── test_sheets.css             # テストシート固有
│   ├── controllers/
│   │   └── test_sheets_controller.rb       # メインコントローラー
│   ├── javascript/
│   │   └── controllers/
│   │       ├── kiosk_idle_controller.js    # アイドル時自動リセット
│   │       ├── disable_idle_controller.js  # 自動リセット無効化
│   │       └── print_controller.js         # 印刷制御
│   ├── models/
│   │   ├── test_sheet.rb                   # テストシートモデル
│   │   ├── subject.rb                      # 科目モデル
│   │   ├── unit.rb                         # 単元モデル
│   │   ├── question.rb                     # 問題モデル
│   │   └── test_sheet_question.rb          # テスト-問題関連
│   └── views/
│       ├── layouts/
│       │   └── application.html.erb        # 共通レイアウト
│       └── test_sheets/
│           ├── landing.html.erb            # ランディング画面
│           ├── step1.html.erb              # Step1: 科目選択
│           ├── step2.html.erb              # Step2: 単元・設定
│           ├── show.html.erb               # 完了・印刷画面
│           └── index.html.erb              # 履歴画面
├── config/
│   ├── routes.rb                           # ルーティング設定
│   ├── tailwind.config.js                  # Tailwind設定
│   └── database.yml                        # DB設定
├── db/
│   ├── migrate/                            # マイグレーションファイル
│   └── seeds.rb                            # 初期データ
├── public/
│   └── images/                             # 公開画像
├── .vscode/
│   └── settings.json                       # VSCode設定
├── .gitignore                              # Git除外設定
├── Gemfile                                 # Ruby依存関係
├── Procfile.dev                            # 開発サーバー設定
└── README.md                               # プロジェクト説明
```

---

## 機能仕様

### 1. ランディング画面

**目的**: アプリケーションの入り口、テスト作成の開始

**URL**: `/` または `/test_sheets/landing`

**機能**:
- シンプルで魅力的なUI
- 「画面をタップしてスタート」ボタン
- 背景イラスト（本とプリンター）
- スクロール不要の1画面完結デザイン

**画面遷移**:
- スタートボタン → Step1 (科目選択)

**自動リセット**: なし（ランディング画面では無効）

---

### 2. Step1: 科目選択

**目的**: テストを作成する科目を選択

**URL**: `/test_sheets/step1`

**機能**:
- 科目一覧の表示（カード型UI）
- 各科目にアイコンと名前を表示
- タップで科目選択

**科目例**:
- 📚 英語
- 🔢 数学
- 🧪 理科
- 🌍 社会
- 📖 国語

**画面遷移**:
- 科目選択 → Step2 (単元選択)
- ホームに戻るボタン → ランディング画面

**自動リセット**: あり（30秒間操作なしでランディング画面へ）

---

### 3. Step2: 単元選択・設定

**目的**: 単元の選択とテスト設定のカスタマイズ

**URL**: `/test_sheets/step2`

**機能**:
1. **単元選択**
   - カルーセル型UI
   - ラジオボタンで単一選択
   - スクロール可能

2. **問題数設定**
   - ドロップダウンリスト
   - 利用可能な問題数を表示
   - 範囲: 10〜50問（単元により異なる）

3. **難易度設定**
   - ラジオボタン
   - オプション: 易しい / 普通 / 難しい

4. **ヒント設定**
   - チェックボックス
   - オプション: ヒントあり / なし

5. **解答欄設定**
   - チェックボックス
   - オプション: 解答欄あり / なし

**画面遷移**:
- テスト作成ボタン → 完了画面 (show)
- 戻るボタン → Step1

**自動リセット**: あり（30秒間操作なしでランディング画面へ）

---

### 4. テスト作成完了・印刷画面

**目的**: テスト作成の完了確認と印刷

**URL**: `/test_sheets/:id`

**機能**:
1. **成功メッセージ**
   - ✅ アイコン
   - 「テスト作成完了！」メッセージ

2. **テスト内容サマリー**
   - 📚 科目
   - 📖 単元
   - 🔢 問題数
   - 📊 難易度
   - 💡 ヒント有無
   - ✍️ 解答欄有無

3. **印刷ボタン**
   - 🖨️ 印刷する（大きな緑ボタン）
   - クリックで印刷ダイアログ表示

4. **アクションボタン**
   - ⬅️ 単元選択に戻る
   - 📚 続けてテストを作成する
   - 🏠 ホームに戻る

**印刷機能**:
- ブラウザの印刷機能を使用
- 専用の印刷レイアウトを表示
- PDF出力対応

**自動リセット**: **なし**（完了画面では無効化）

**理由**: 印刷や確認に十分な時間を確保するため

---

### 5. 印刷履歴画面

**目的**: 過去に作成したテストの一覧と再印刷

**URL**: `/test_sheets`

**機能**:
1. **統計情報**
   - 総テスト数
   - 印刷済み数
   - 未印刷数

2. **履歴リスト**
   - テストごとにカード表示
   - 表示情報:
     - 科目アイコン + 名前
     - 単元名
     - 印刷状態（印刷済み / 未印刷）
     - 問題数
     - 難易度
     - ヒント有無
     - 解答欄有無
     - 作成日時
     - 印刷日時（印刷済みの場合）

3. **アクション**
   - 再印刷ボタン
   - 削除ボタン（確認ダイアログあり）

4. **ページネーション**
   - 1ページ20件表示
   - 前へ / 次へボタン

5. **空状態**
   - テストがない場合のメッセージ
   - 「テストを作成する」ボタン

**画面遷移**:
- テスト詳細 → 完了画面 (show)
- テスト作成ボタン → Step1
- ホームに戻るボタン → ランディング画面

**自動リセット**: あり（30秒間操作なしでランディング画面へ）

---

### 6. キオスク端末モード

**目的**: 学校や塾の共用端末での自動リセット機能

**実装**: Stimulus Controller (`kiosk_idle_controller.js`)

**動作**:
1. **アイドル検出**
   - タイマー: 30秒（デフォルト）
   - イベント監視: click, touchstart, keydown, scroll

2. **自動リセット**
   - 30秒間操作なし → ランディング画面へリダイレクト
   - ランディング画面では無効

3. **無効化ページ**
   - ランディング画面: 自動リセットなし
   - 完了画面: 自動リセットなし（`disable_idle_controller.js`で無効化）

**設定**:
- タイムアウト時間は `data-kiosk-idle-timeout-value` で変更可能
- 特定ページで無効化: `data-controller="disable-idle"`を追加

---

## 画面仕様

### ランディング画面 (landing.html.erb)

#### レイアウト
```
┌─────────────────────────────────┐
│                                 │
│    今日の単語力を、             │ ← イラスト上部（z-index: 10）
│    今すぐプリントアウト         │
│                                 │
│  ┌───────────────────────┐      │
│  │ [本とプリンターのイラスト] │  │ ← 背景（z-index: 0）
│  └───────────────────────┘      │
│                                 │
│  📱 画面をタップしてスタート     │ ← イラスト下部（z-index: 10）
│                                 │
└─────────────────────────────────┘
```

#### デザイン仕様

**背景**:
- グラデーション: `linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)`
- イラスト: `book-printer-bg.png`（最大幅600px、透明度50%）

**タイトル**:
- フォントサイズ: 5xl (デスクトップ), 6xl (タブレット+)
- カラー: `#1565c0`（青）
- テキストシャドウ:
  - `0 2px 30px rgba(255, 255, 255, 0.95)`
  - `0 4px 20px rgba(255, 255, 255, 0.8)`
- 配置: 上部、8vh padding-top

**ボタン**:
- フォントサイズ: 2.25rem
- パディング: 2rem × 5rem
- 背景: `linear-gradient(135deg, #2196f3 0%, #42a5f5 100%)`
- ボックスシャドウ: `0 12px 32px rgba(33, 150, 243, 0.4)`
- ホバー効果: `translateY(-4px)`
- 配置: 下部、8vh padding-bottom

**レスポンシブ**:
- タブレット (≤1024px): イラスト550px、タイトル3rem、ボタン2rem
- 小型タブレット (≤768px): イラスト450px、タイトル2.25rem、ボタン1.75rem
- モバイル (≤480px): イラスト350px、タイトル1.75rem、ボタン1.5rem

---

### Step1: 科目選択画面 (step1.html.erb)

#### レイアウト
```
┌─────────────────────────────────┐
│ 【Step 1】                      │ ← プログレスバー
│ ●━━━○━━━○                      │
│                                 │
│ 📚 科目を選んでください          │ ← ヘッダー
│                                 │
│ ┌───────┐ ┌───────┐ ┌───────┐  │
│ │ 📚   │ │ 🔢   │ │ 🧪   │  │ ← 科目カード
│ │ 英語 │ │ 数学 │ │ 理科 │  │
│ └───────┘ └───────┘ └───────┘  │
│                                 │
│ [🏠 ホームに戻る]               │ ← フッター
└─────────────────────────────────┘
```

#### デザイン仕様

**プログレスバー**:
- 3ステップ表示
- アクティブステップ: 青い●
- 完了ステップ: グレーの○
- 進行線: 青/グレーの線

**科目カード**:
- グラスモーフィズム効果
- 背景: `rgba(255, 255, 255, 0.2)`
- ブラー: `blur(20px)`
- ホバー効果: 拡大 + シャドウ強化
- サイズ: 正方形、padding 3rem

**アイコン**:
- フォントサイズ: 4rem
- 絵文字使用

---

### Step2: 単元選択・設定画面 (step2.html.erb)

#### レイアウト
```
┌─────────────────────────────────┐
│ 【Step 2】                      │ ← プログレスバー
│ ●━━━●━━━○                      │
│                                 │
│ 📚 英語                         │ ← 科目バッジ
│                                 │
│ 📖 単元を選んでください          │
│ ○ Unit 1   ○ Unit 2   ○ Unit 3│ ← カルーセル
│                                 │
│ 🔢 問題数                       │
│ [▼ 30問]                       │ ← ドロップダウン
│ 利用可能: 50問                  │
│                                 │
│ 📊 難易度                       │
│ ○ 易しい  ○ 普通  ○ 難しい    │ ← ラジオボタン
│                                 │
│ 💡 ヒント                       │
│ ☐ ヒントを表示する              │ ← チェックボックス
│                                 │
│ ✍️ 解答欄                       │
│ ☐ 解答欄を印刷する              │
│                                 │
│ [📝 テストを作成する]           │ ← 作成ボタン
│ [⬅️ 戻る]                       │
└─────────────────────────────────┘
```

#### デザイン仕様

**科目バッジ**:
- 動的背景色（科目ごとに異なる）
- パディング: 1rem × 2rem
- 角丸: 2rem
- フォントサイズ: 1.5rem
- 中央配置

**カルーセル**:
- 横スクロール
- カード型UI
- 選択状態: 青いボーダー + シャドウ
- 未選択状態: グレーのボーダー

**フォーム要素**:
- ラベル: 左側、アイコン付き
- 入力欄: 右側、十分な幅
- 間隔: 2rem

**作成ボタン**:
- 幅: 100%
- 高さ: 大きめ（padding 2rem）
- 背景: 緑のグラデーション
- フォントサイズ: 2rem

---

### 完了・印刷画面 (show.html.erb)

#### 画面表示時のレイアウト
```
┌─────────────────────────────────┐
│           ✅                    │ ← 成功アイコン
│                                 │
│   テスト作成完了！              │ ← メインメッセージ
│                                 │
│ 印刷ボタンを押してプリンターから │
│ 用紙をお受け取りください         │
│                                 │
│ ┌─────────────────────────┐    │
│ │ 📋 テスト内容             │    │
│ │ 📚 科目: 英語            │    │ ← サマリーカード
│ │ 📖 単元: Unit 1          │    │
│ │ 🔢 問題数: 30問          │    │
│ │ 📊 難易度: 普通          │    │
│ └─────────────────────────┘    │
│                                 │
│ [🖨️ 印刷する]                  │ ← 印刷ボタン
│                                 │
│ [⬅️ 単元選択に戻る]             │
│ [📚 続けてテストを作成する]     │
│ [🏠 ホームに戻る]               │
└─────────────────────────────────┘
```

#### デザイン仕様

**成功アイコン**:
- サイズ: 220px × 220px
- グラスカード背景
- 中央配置

**サマリーカード**:
- グラスモーフィズム
- 2カラムグリッド
- アイコン + ラベル + 値

**印刷ボタン**:
- フォントサイズ: 2rem
- パディング: 2rem × 4rem
- 背景: 緑のグラデーション
- 最大幅: 制限なし

---

### 履歴画面 (index.html.erb)

#### レイアウト
```
┌─────────────────────────────────┐
│ 🕐 印刷履歴                     │ ← ヘッダー
│                                 │
│ ┌─────────────────────────┐    │
│ │ 総テスト数: 15              │    │ ← 統計サマリー
│ │ 印刷済み: 12 | 未印刷: 3    │    │
│ └─────────────────────────┘    │
│                                 │
│ ┌─────────────────────────┐    │
│ │ 📚 英語 - Unit 1          │    │
│ │ ✅ 印刷済み               │    │ ← 履歴カード
│ │ 30問 | 普通 | 2024/11/24  │    │
│ │ [再印刷] [削除]           │    │
│ └─────────────────────────┘    │
│                                 │
│ [← 前へ] 1 / 3 [次へ →]        │ ← ページネーション
│                                 │
│ [🏠 ホームに戻る]               │
└─────────────────────────────────┘
```

#### デザイン仕様

**統計カード**:
- グラスモーフィズム
- 3つの値を横並び表示
- フォントサイズ: 大きめ

**履歴カード**:
- グラスモーフィズム
- 左側: 科目アイコン + 情報
- 右側: アクションボタン
- 印刷済み: 緑のチェックマーク
- 未印刷: グレーの×マーク

**ページネーション**:
- 中央配置
- 前へ / 次へボタン
- 現在ページ / 総ページ数表示

---

## 印刷仕様

### 印刷レイアウト (小テストジェネレーター風)

#### 全体構成
```
┌───────────────────────────────────────────┐
│ 小テストジェネレーター                      │ ← ヘッダー（青背景）
├───────────────────────────────────────────┤
│ 英単語ターゲット1900...      [名前] /30点  │ ← テスト情報
├────┬─────────┬──────────┬────┬─────────┬──────────┤
│270 │strategy │          │1256│priest   │          │
├────┼─────────┼──────────┼────┼─────────┼──────────┤
│1289│prehistoric│        │866 │shame    │          │ ← 単語リスト
├────┼─────────┼──────────┼────┼─────────┼──────────┤
│... │...      │          │... │...      │          │
└────┴─────────┴──────────┴────┴─────────┴──────────┘
 番号    単語      解答欄    番号    単語      解答欄
（青背景）                  （青背景）

┌─────────────────────────────────────────┬────┐
│ 注意書き（小さな文字）                    │ QR │ ← フッター
│ プリント作成方法の説明...                 │コード│
└─────────────────────────────────────────┴────┘
```

#### 詳細仕様

##### 1. ヘッダー部分

**タイトルバー**:
- 背景色: `#4A5F8D`（青）
- テキスト色: 白
- フォントサイズ: 13px
- パディング: 6px × 12px
- テキスト: 「小テストジェネレーター」

**テスト情報バー**:
- ボーダー: `1px solid #4A5F8D`
- 背景: 白
- パディング: 8px × 12px

**テスト情報テキスト**:
- フォントサイズ: 11px
- 中央揃え
- 内容: 「[科目]ターゲット1900 [単元]の1～[問題数]番のランダム[問題数]問」

**名前欄**:
- ラベル: 「名前」（12px）
- 入力ボックス: 
  - 幅: 180px
  - 高さ: 20px
  - ボーダー: `1px solid #333`

**得点欄**:
- テキスト: 「/[問題数]点」
- 背景: `#E8F0FF`（薄い青）
- ボーダー: `1px solid #4A5F8D`
- パディング: 3px × 12px
- フォントサイズ: 12px

##### 2. メインコンテンツ（単語リスト）

**テーブル構造**:
- 6列構成: `[番号|単語|解答欄] × 2セット`
- テーブル幅: 100%
- ボーダー崩壊: `border-collapse: collapse`
- 固定レイアウト: `table-layout: fixed`

**セルの種類と仕様**:

1. **番号セル** (`print-cell-number`):
   - 幅: 8%
   - 背景: `#5370A0`（青）
   - テキスト色: 白
   - フォント: 太字、中央揃え
   - フォントサイズ: 11px
   - ボーダー: `1px solid #999`
   - パディング: 5px × 6px
   - `print-color-adjust: exact`（色保証）

2. **単語セル** (`print-cell-word`):
   - 幅: 17%
   - 背景: 白
   - テキスト: 中央揃え
   - フォントサイズ: 11px
   - ボーダー: `1px solid #999`
   - パディング: 5px × 6px

3. **解答欄セル** (`print-cell-answer`):
   - 幅: 25%
   - 背景: 白
   - ボーダー: `1px solid #999`
   - パディング: 5px × 6px
   - 空白（生徒が手書きで記入）

**行の配置**:
- 左側: 問題1～N/2
- 右側: 問題N/2+1～N
- 各行の高さ: 22px

##### 3. フッター部分

**レイアウト**:
- Flexbox: `display: flex`
- 配置: `justify-content: space-between`
- 下部揃え: `align-items: flex-end`

**注意書き** (`print-footer-note`):
- フレックス: `flex: 1`
- パディング右: 15px
- フォントサイズ: 7px
- 行間: 1.4
- テキスト揃え: 左
- 内容:
  ```
  中学・高校生用ターゲットプリントの作成は、小テストジェネレーター
  (https://www.printgenerator.net/) で簡単に作成！参考書にある順番
  （前←→後）で期間設定可能で印刷してください。（英→日）（日→英）の
  2種類があります。日本語の意味はターゲット本の中から1つを表示します。
  詳細は参考書をご確認ください。（カッコ）があったら、カッコの中も含めて
  解答してください。
  ```

**QRコード** (`print-footer-qr`):
- フレックス: `flex-shrink: 0`
- サイズ: 60px × 60px
- API: `https://api.qrserver.com/v1/create-qr-code/`
- データ: テスト詳細ページのURL

##### 4. 印刷設定

**@pageルール**:
```css
@page {
  margin: 15mm;
  size: A4 portrait;
}
```

**@media print**:
```css
@media print {
  /* 画面要素を非表示 */
  .bg-kiosk, nav, header, footer {
    display: none !important;
  }
  
  /* 印刷用要素を表示 */
  #print-sheet {
    display: block !important;
  }
  
  /* 色の保証 */
  * {
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
}
```

**画面表示時**:
```css
@media screen {
  #print-sheet {
    display: none !important;
  }
}
```

---

## デザインシステム

### カラーパレット

#### プライマリカラー
```javascript
// tailwind.config.js
colors: {
  primary: {
    DEFAULT: '#2196F3',  // Vibrant Blue
    light: '#42A5F5',
    dark: '#1976D2'
  }
}
```

#### アクセントカラー
```javascript
accent: {
  yellow: '#FFC107',    // Bright Yellow
  blue: '#03A9F4',      // Light Blue
  green: '#4CAF50'      // Light Green
}
```

#### テキストカラー
```javascript
text: {
  dark: '#37474F',      // Dark Gray
  DEFAULT: '#546E7A',   // Medium Gray
  light: '#90A4AE',     // Light Gray
  white: '#FFFFFF'
}
```

#### 背景カラー
```javascript
bg: {
  DEFAULT: '#FFFFFF',   // White
  light: '#F5F5F5',     // Light Gray
  kiosk: '#E3F2FD'      // Light Blue
}
```

#### 印刷専用カラー
```css
/* ヘッダー背景 */
--print-header-bg: #4A5F8D;

/* 番号セル背景 */
--print-number-bg: #5370A0;

/* 得点欄背景 */
--print-score-bg: #E8F0FF;

/* ボーダー */
--print-border: #999;
```

### タイポグラフィ

#### フォントファミリー
```javascript
fontFamily: {
  sans: [
    'Noto Sans JP',
    'Hiragino Kaku Gothic Pro',
    'Hiragino Sans',
    'Meiryo',
    'sans-serif'
  ]
}
```

#### フォントサイズ
```javascript
fontSize: {
  'xs': '0.75rem',      // 12px
  'sm': '0.875rem',     // 14px
  'base': '1rem',       // 16px
  'lg': '1.125rem',     // 18px
  'xl': '1.25rem',      // 20px
  '2xl': '1.5rem',      // 24px
  '3xl': '1.875rem',    // 30px
  '4xl': '2.25rem',     // 36px
  '5xl': '3rem',        // 48px
  '6xl': '3.75rem'      // 60px
}
```

### 角丸（Border Radius）
```javascript
borderRadius: {
  'none': '0',
  'sm': '0.25rem',      // 4px
  DEFAULT: '0.5rem',    // 8px
  'md': '0.75rem',      // 12px
  'lg': '1rem',         // 16px
  'xl': '1.5rem',       // 24px
  '2xl': '2rem',        // 32px
  '3xl': '3rem',        // 48px
  'pill': '9999px',     // 完全な丸
  'card': '1.5rem',     // カード用
  'kiosk': '2rem'       // キオスクUI用
}
```

### ボックスシャドウ
```javascript
boxShadow: {
  'primary-btn': '0 12px 32px rgba(33, 150, 243, 0.4)',
  'glass': '0 8px 32px rgba(31, 38, 135, 0.15)',
  'neo': '8px 8px 16px rgba(0, 0, 0, 0.1), -8px -8px 16px rgba(255, 255, 255, 0.7)'
}
```

### グラスモーフィズム
```css
.glass-card {
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 8px 32px rgba(31, 38, 135, 0.15);
}

.glass-card-static {
  background: rgba(255, 255, 255, 0.25);
  backdrop-filter: blur(30px);
  -webkit-backdrop-filter: blur(30px);
  border: 2px solid rgba(255, 255, 255, 0.4);
}
```

### ニューモーフィズム
```css
.btn-neo {
  background: var(--bg);
  box-shadow: 
    8px 8px 16px rgba(0, 0, 0, 0.1),
    -8px -8px 16px rgba(255, 255, 255, 0.7);
  border: none;
  transition: all 0.3s ease;
}

.btn-neo:hover {
  box-shadow: 
    12px 12px 24px rgba(0, 0, 0, 0.12),
    -12px -12px 24px rgba(255, 255, 255, 0.8);
}

.btn-neo:active {
  box-shadow: 
    inset 4px 4px 8px rgba(0, 0, 0, 0.1),
    inset -4px -4px 8px rgba(255, 255, 255, 0.7);
}
```

---

## データベース設計

### テーブル構成

#### 1. subjects（科目）
```ruby
create_table :subjects do |t|
  t.string :name, null: false          # 科目名（例: 英語）
  t.string :icon                       # アイコン絵文字
  t.string :color                      # テーマカラー
  t.integer :display_order             # 表示順序
  t.timestamps
end
```

**インデックス**:
- `index :subjects, :display_order`

#### 2. units（単元）
```ruby
create_table :units do |t|
  t.references :subject, null: false, foreign_key: true
  t.string :name, null: false          # 単元名（例: Unit 1）
  t.text :description                  # 説明
  t.integer :display_order             # 表示順序
  t.timestamps
end
```

**インデックス**:
- `index :units, [:subject_id, :display_order]`

#### 3. questions（問題）
```ruby
create_table :questions do |t|
  t.references :unit, null: false, foreign_key: true
  t.string :question_text, null: false # 問題文（英単語）
  t.string :answer_text, null: false   # 解答（日本語）
  t.string :hint                       # ヒント
  t.integer :difficulty, default: 2    # 難易度 (1:易, 2:普通, 3:難)
  t.integer :display_order             # 単元内での順序
  t.timestamps
end
```

**インデックス**:
- `index :questions, [:unit_id, :display_order]`
- `index :questions, :difficulty`

#### 4. test_sheets（テストシート）
```ruby
create_table :test_sheets do |t|
  t.references :subject, null: false, foreign_key: true
  t.references :unit, null: false, foreign_key: true
  t.integer :question_count, null: false  # 問題数
  t.integer :difficulty, default: 2       # 難易度
  t.boolean :show_hints, default: false   # ヒント表示
  t.boolean :show_answers, default: false # 解答欄表示
  t.boolean :printed, default: false      # 印刷済みフラグ
  t.datetime :printed_at                  # 印刷日時
  t.timestamps
end
```

**インデックス**:
- `index :test_sheets, :created_at`
- `index :test_sheets, :printed`

#### 5. test_sheet_questions（テストシート-問題関連）
```ruby
create_table :test_sheet_questions do |t|
  t.references :test_sheet, null: false, foreign_key: true
  t.references :question, null: false, foreign_key: true
  t.integer :question_order, null: false  # テスト内での順序
  t.timestamps
end
```

**インデックス**:
- `index :test_sheet_questions, [:test_sheet_id, :question_order]`
- `index :test_sheet_questions, :question_id`

### ER図
```
subjects (科目)
  ├── units (単元)
  │     └── questions (問題)
  │           └── test_sheet_questions (中間テーブル)
  └── test_sheets (テストシート)
        └── test_sheet_questions (中間テーブル)
```

### リレーションシップ

```ruby
# app/models/subject.rb
class Subject < ApplicationRecord
  has_many :units, dependent: :destroy
  has_many :test_sheets, dependent: :destroy
end

# app/models/unit.rb
class Unit < ApplicationRecord
  belongs_to :subject
  has_many :questions, dependent: :destroy
  has_many :test_sheets, dependent: :destroy
end

# app/models/question.rb
class Question < ApplicationRecord
  belongs_to :unit
  has_many :test_sheet_questions, dependent: :destroy
  has_many :test_sheets, through: :test_sheet_questions
end

# app/models/test_sheet.rb
class TestSheet < ApplicationRecord
  belongs_to :subject
  belongs_to :unit
  has_many :test_sheet_questions, dependent: :destroy
  has_many :questions, through: :test_sheet_questions
end

# app/models/test_sheet_question.rb
class TestSheetQuestion < ApplicationRecord
  belongs_to :test_sheet
  belongs_to :question
end
```

---

## コーディング規約

### 基本方針

1. **インラインスタイル禁止**
   - HTMLに`style="..."`を記述しない
   - 例外: JavaScriptで動的に計算された値のみ許可（要コメント）

2. **ハードコード禁止**
   - カラーコード（例: `#ffffff`）を直接記述しない
   - ピクセル値（例: `10px`）を直接記述しない
   - フォント名を直接記述しない
   - すべて`tailwind.config.js`に定義

3. **Tailwind任意値記法禁止**
   - `w-[100px]`のような記法を使用しない
   - カスタムクラスを定義して使用

### CSS設計原則

#### ファイル構成
```
app/assets/stylesheets/
├── application.css              # メインエントリーポイント
├── application.tailwind.css     # Tailwind設定（使用中止予定）
├── landing.css                  # ランディング画面専用
├── show_page.css                # 完了・印刷画面専用
├── index_page.css               # 履歴画面専用
├── step2_page.css               # Step2画面専用
├── kiosk-ui.css                 # 共通UIコンポーネント
├── glassmorphism.css            # ガラスモーフィズム効果
├── kiosk.css                    # Kiosk共通スタイル
├── print.css                    # 印刷専用スタイル
└── test_sheets.css              # テストシート固有
```

#### CSSインポート順序
```css
/* application.css */
@import "tailwindcss/base";
@import "tailwindcss/components";
@import "tailwindcss/utilities";

/* Custom component styles */
@import "./landing.css";
@import "./show_page.css";
@import "./index_page.css";
@import "./step2_page.css";
```

#### クラス命名規則

**BEM風命名**:
```css
/* Block */
.print-sheet-container { }

/* Element */
.print-header-title { }
.print-cell-number { }

/* Modifier */
.btn-neo-green { }
.glass-card-static { }
```

**プレフィックス**:
- `print-`: 印刷専用スタイル
- `landing-`: ランディング画面専用
- `show-`: 完了画面専用
- `kiosk-`: キオスクUI共通

### JavaScript設計原則

#### Stimulus Controller規約

**ファイル命名**:
- スネークケース: `kiosk_idle_controller.js`
- `_controller.js`で終わる

**クラス命名**:
```javascript
// Good
export default class extends Controller {
  // クラス名は自動的に推論される
}

// Bad
export default class KioskIdleController extends Controller {
  // 明示的なクラス名は不要
}
```

**メソッド命名**:
```javascript
export default class extends Controller {
  // ライフサイクルメソッド
  connect() { }
  disconnect() { }
  
  // アクションメソッド（動詞で開始）
  resetTimer() { }
  executeAll() { }
  
  // プライベートメソッド（_プレフィックス）
  _calculateTimeout() { }
}
```

**データ属性**:
```html
<!-- Controller -->
<div data-controller="kiosk-idle"></div>

<!-- Value -->
<div data-kiosk-idle-timeout-value="30000"></div>

<!-- Target -->
<div data-kiosk-idle-target="timer"></div>

<!-- Action -->
<button data-action="click->kiosk-idle#resetTimer"></button>
```

### Ruby/Rails規約

#### モデル
```ruby
class TestSheet < ApplicationRecord
  # Relations
  belongs_to :subject
  belongs_to :unit
  has_many :test_sheet_questions
  
  # Validations
  validates :question_count, presence: true, numericality: { greater_than: 0 }
  
  # Scopes
  scope :printed, -> { where(printed: true) }
  scope :recent, -> { order(created_at: :desc) }
  
  # Instance methods
  def mark_as_printed!
    update(printed: true, printed_at: Time.current)
  end
end
```

#### コントローラー
```ruby
class TestSheetsController < ApplicationController
  before_action :set_test_sheet, only: [:show, :destroy]
  
  def index
    @test_sheets = TestSheet.includes(:subject, :unit)
                             .recent
                             .page(params[:page])
  end
  
  private
  
  def set_test_sheet
    @test_sheet = TestSheet.find(params[:id])
  end
  
  def test_sheet_params
    params.require(:test_sheet).permit(:subject_id, :unit_id, :question_count, :difficulty)
  end
end
```

#### ビュー
```erb
<%# Good: Tailwind + カスタムクラス %>
<div class="glass-card p-8 mb-6">
  <h1 class="heading-kiosk-1">
    <%= @test_sheet.subject.name %>
  </h1>
</div>

<%# Bad: インラインスタイル %>
<div style="background: rgba(255,255,255,0.2); padding: 2rem;">
  <h1 style="font-size: 3rem; color: #1565c0;">
    <%= @test_sheet.subject.name %>
  </h1>
</div>
```

---

## デプロイメント

### 開発環境（GitHub Codespaces）

#### セットアップ
```bash
# リポジトリクローン
git clone https://github.com/t0j1/test-generator.git
cd test-generator

# 依存関係インストール
bundle install

# データベースセットアップ
bin/rails db:create
bin/rails db:migrate
bin/rails db:seed

# 開発サーバー起動
bin/dev
```

#### アクセスURL
```
https://bug-free-broccoli-9wxgr5q6pjvcx5r-3000.app.github.dev/
```

#### 開発サーバー構成
```yaml
# Procfile.dev
web: bin/rails server
css: bin/rails tailwindcss:watch
```

### 本番環境（想定）

#### Cloudflare Pages（想定）
- 静的サイト生成後にデプロイ
- エッジネットワークで高速配信
- 自動HTTPS対応

#### Heroku（代替案）
- Ruby on Railsアプリケーションとしてデプロイ
- PostgreSQLデータベース使用
- 無料プラン対応

### デプロイ手順（Heroku例）

```bash
# Herokuアプリ作成
heroku create test-generator

# PostgreSQL追加
heroku addons:create heroku-postgresql:hobby-dev

# 環境変数設定
heroku config:set RAILS_ENV=production
heroku config:set RAILS_MASTER_KEY=<your_master_key>

# デプロイ
git push heroku main

# マイグレーション
heroku run rails db:migrate
heroku run rails db:seed

# アプリを開く
heroku open
```

---

## 付録

### A. 今後の拡張案

1. **ユーザー認証**
   - 教員アカウント
   - 学生アカウント
   - 管理者アカウント

2. **解答機能**
   - オンライン解答入力
   - 自動採点
   - 成績管理

3. **カスタム問題**
   - 教員が独自問題を追加
   - CSVインポート
   - 問題バンク共有

4. **統計機能**
   - テスト作成履歴の分析
   - よく使われる単元の統計
   - 印刷数のグラフ表示

5. **モバイルアプリ**
   - iOS/Androidネイティブアプリ
   - オフライン対応
   - プッシュ通知

### B. パフォーマンス最適化

1. **データベース**
   - インデックスの最適化
   - N+1問題の解消
   - キャッシュの活用

2. **フロントエンド**
   - 画像の最適化
   - CSSの最小化
   - JavaScriptの遅延読み込み

3. **サーバー**
   - CDNの活用
   - HTTPキャッシュ
   - Gzip圧縮

### C. セキュリティ対策

1. **CSRF保護**
   - Rails標準機能で対応済み

2. **SQLインジェクション対策**
   - ActiveRecordのパラメーター化クエリ使用

3. **XSS対策**
   - ERBの自動エスケープ機能

4. **認証・認可**
   - 将来的にDeviseなどを導入

---

## 変更履歴

| 日付 | バージョン | 変更内容 | 担当者 |
|------|-----------|---------|--------|
| 2024-11-24 | 1.0.0 | 初版作成 | - |

---

## 参考資料

- Ruby on Rails Guides: https://guides.rubyonrails.org/
- Tailwind CSS Documentation: https://tailwindcss.com/docs
- Stimulus Handbook: https://stimulus.hotwired.dev/handbook/introduction
- 小テストジェネレーター: https://www.printgenerator.net/

---

**文書管理情報**
- ファイル名: `SPECIFICATION.md`
- 最終更新日: 2024年11月24日
- 文書形式: Markdown
- 文書所有者: プロジェクトチーム
