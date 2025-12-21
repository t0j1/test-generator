# 単語テスト作成アプリケーション - AI実装指示書

このドキュメントは、AIエージェント（Claude、GPTなど）に対して、「単語テスト作成アプリケーション」と同等の機能を持つWebアプリケーションを再構築するための詳細な実装指示書です。

---

## 📌 プロジェクト概要

### アプリケーション名
**単語テスト作成アプリケーション (Test Generator)**

### 目的
学校や学習塾で使用するタブレット端末において、英単語テストを簡単に作成・印刷できるWebアプリケーションを提供する。

### ターゲットユーザー
- 教員（中学・高校）
- 学習塾の講師
- 学生（自習用）

### 主要機能
1. 科目・単元選択による単語テスト自動生成
2. 難易度・問題数のカスタマイズ
3. 小テストジェネレーター風の印刷レイアウト
4. 印刷履歴の管理
5. タブレット対応のキオスク端末モード（自動リセット機能）

---

## 🎯 実装要件

### 技術スタック

#### バックエンド
- **言語**: Ruby 3.x
- **フレームワーク**: Ruby on Rails 8.x
- **アセット管理**: Propshaft
- **データベース**: SQLite (開発環境) / PostgreSQL (本番環境想定)

#### フロントエンド
- **CSS**: Tailwind CSS 3.x
- **JavaScript**: Stimulus (Hotwire)
- **アイコン**: 絵文字ベース

#### インフラ
- **開発環境**: GitHub Codespaces
- **バージョン管理**: Git / GitHub
- **デプロイ**: Cloudflare Pages または Heroku

---

## 📁 ディレクトリ構造

```
webapp/
├── app/
│   ├── assets/
│   │   ├── images/
│   │   │   ├── book-printer-bg.png              # ランディング画面背景
│   │   │   └── book-printer-illustration.png
│   │   └── stylesheets/
│   │       ├── application.css                  # メインCSS
│   │       ├── landing.css                      # ランディング画面専用
│   │       ├── show_page.css                    # 完了・印刷画面専用
│   │       ├── index_page.css                   # 履歴画面専用
│   │       ├── step2_page.css                   # Step2画面専用
│   │       ├── kiosk-ui.css                     # 共通UIコンポーネント
│   │       ├── glassmorphism.css                # ガラスモーフィズム効果
│   │       ├── kiosk.css                        # Kiosk共通スタイル
│   │       └── print.css                        # 印刷専用スタイル
│   ├── controllers/
│   │   └── test_sheets_controller.rb            # メインコントローラー
│   ├── javascript/
│   │   └── controllers/
│   │       ├── kiosk_idle_controller.js         # アイドル時自動リセット
│   │       ├── disable_idle_controller.js       # 自動リセット無効化
│   │       └── print_controller.js              # 印刷制御
│   ├── models/
│   │   ├── test_sheet.rb                        # テストシートモデル
│   │   ├── subject.rb                           # 科目モデル
│   │   ├── unit.rb                              # 単元モデル
│   │   ├── question.rb                          # 問題モデル
│   │   └── test_sheet_question.rb               # テスト-問題関連
│   └── views/
│       ├── layouts/
│       │   └── application.html.erb             # 共通レイアウト
│       └── test_sheets/
│           ├── landing.html.erb                 # ランディング画面
│           ├── step1.html.erb                   # Step1: 科目選択
│           ├── step2.html.erb                   # Step2: 単元・設定
│           ├── show.html.erb                    # 完了・印刷画面
│           └── index.html.erb                   # 履歴画面
├── config/
│   ├── routes.rb                                # ルーティング設定
│   ├── tailwind.config.js                       # Tailwind設定
│   └── database.yml                             # DB設定
├── db/
│   ├── migrate/                                 # マイグレーションファイル
│   └── seeds.rb                                 # 初期データ
└── Procfile.dev                                 # 開発サーバー設定
```

---

## 🗄️ データベース設計

### テーブル構成

#### 1. subjects（科目）
```ruby
create_table :subjects do |t|
  t.string :name, null: false           # 科目名（例: 英語）
  t.string :icon                        # アイコン絵文字（例: 📚）
  t.string :color                       # テーマカラー（例: #2196F3）
  t.integer :display_order              # 表示順序
  t.timestamps
end

add_index :subjects, :display_order
```

#### 2. units（単元）
```ruby
create_table :units do |t|
  t.references :subject, null: false, foreign_key: true
  t.string :name, null: false           # 単元名（例: Unit 1）
  t.text :description                   # 説明
  t.integer :display_order              # 表示順序
  t.timestamps
end

add_index :units, [:subject_id, :display_order]
```

#### 3. questions（問題）
```ruby
create_table :questions do |t|
  t.references :unit, null: false, foreign_key: true
  t.string :question_text, null: false  # 問題文（英単語）
  t.string :answer_text, null: false    # 解答（日本語）
  t.string :hint                        # ヒント
  t.integer :difficulty, default: 2     # 難易度 (1:易, 2:普通, 3:難)
  t.integer :display_order              # 単元内での順序
  t.timestamps
end

add_index :questions, [:unit_id, :display_order]
add_index :questions, :difficulty
```

#### 4. test_sheets（テストシート）
```ruby
create_table :test_sheets do |t|
  t.references :subject, null: false, foreign_key: true
  t.references :unit, null: false, foreign_key: true
  t.integer :question_count, null: false   # 問題数
  t.integer :difficulty, default: 2        # 難易度
  t.boolean :show_hints, default: false    # ヒント表示
  t.boolean :show_answers, default: false  # 解答欄表示
  t.boolean :printed, default: false       # 印刷済みフラグ
  t.datetime :printed_at                   # 印刷日時
  t.timestamps
end

add_index :test_sheets, :created_at
add_index :test_sheets, :printed
```

#### 5. test_sheet_questions（テストシート-問題関連）
```ruby
create_table :test_sheet_questions do |t|
  t.references :test_sheet, null: false, foreign_key: true
  t.references :question, null: false, foreign_key: true
  t.integer :question_order, null: false   # テスト内での順序
  t.timestamps
end

add_index :test_sheet_questions, [:test_sheet_id, :question_order]
add_index :test_sheet_questions, :question_id
```

### モデルのリレーションシップ

```ruby
# app/models/subject.rb
class Subject < ApplicationRecord
  has_many :units, dependent: :destroy
  has_many :test_sheets, dependent: :destroy
  
  validates :name, presence: true
  validates :display_order, numericality: { only_integer: true }, allow_nil: true
end

# app/models/unit.rb
class Unit < ApplicationRecord
  belongs_to :subject
  has_many :questions, dependent: :destroy
  has_many :test_sheets, dependent: :destroy
  
  validates :name, presence: true
end

# app/models/question.rb
class Question < ApplicationRecord
  belongs_to :unit
  has_many :test_sheet_questions, dependent: :destroy
  has_many :test_sheets, through: :test_sheet_questions
  
  validates :question_text, presence: true
  validates :answer_text, presence: true
  validates :difficulty, inclusion: { in: 1..3 }
end

# app/models/test_sheet.rb
class TestSheet < ApplicationRecord
  belongs_to :subject
  belongs_to :unit
  has_many :test_sheet_questions, -> { order(:question_order) }, dependent: :destroy
  has_many :questions, through: :test_sheet_questions
  
  validates :question_count, presence: true, numericality: { greater_than: 0 }
  
  scope :printed, -> { where(printed: true) }
  scope :recent, -> { order(created_at: :desc) }
  
  def mark_as_printed!
    update(printed: true, printed_at: Time.current)
  end
end

# app/models/test_sheet_question.rb
class TestSheetQuestion < ApplicationRecord
  belongs_to :test_sheet
  belongs_to :question
  
  validates :question_order, presence: true
end
```

---

## 🌐 ルーティング設計

```ruby
# config/routes.rb
Rails.application.routes.draw do
  root "test_sheets#landing"
  
  resources :test_sheets do
    collection do
      get :landing          # ランディング画面
      get :step1            # Step1: 科目選択
      get :step2            # Step2: 単元選択・設定
    end
    
    member do
      post :mark_as_printed # 印刷完了マーク
    end
  end
end
```

### URL構成
```
/                              → ランディング画面
/test_sheets/landing           → ランディング画面
/test_sheets/step1             → Step1: 科目選択
/test_sheets/step2?subject_id=1 → Step2: 単元選択・設定
/test_sheets                   → 印刷履歴一覧
/test_sheets/:id               → テスト作成完了・印刷画面
/test_sheets/:id/mark_as_printed → 印刷済みマーク（POST）
```

---

## 🎨 画面仕様

### 1. ランディング画面 (landing.html.erb)

#### 目的
アプリケーションの入り口。テスト作成を開始する。

#### レイアウト構成
```
┌─────────────────────────────────┐
│                                 │
│    今日の単語力を、             │ ← イラスト上部（z-index: 10）
│    今すぐプリントアウト         │
│                                 │
│  ┌───────────────────────┐      │
│  │ [本とプリンターのイラスト] │  │ ← 背景（z-index: 0, opacity: 0.5）
│  └───────────────────────┘      │
│                                 │
│  📱 画面をタップしてスタート     │ ← イラスト下部（z-index: 10）
│                                 │
└─────────────────────────────────┘
```

#### デザイン要件
1. **背景**
   - グラデーション: `linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)`
   - イラスト: `book-printer-bg.png`（最大幅600px、透明度50%）
   - イラストを`position: absolute`で背面に配置（`z-index: 0`）

2. **タイトル**
   - テキスト: 「今日の単語力を、今すぐプリントアウト」
   - フォントサイズ: `text-4xl md:text-5xl`
   - カラー: `#1565c0`（青）
   - テキストシャドウ: 二重シャドウで視認性向上
     - `0 2px 30px rgba(255, 255, 255, 0.95)`
     - `0 4px 20px rgba(255, 255, 255, 0.8)`
   - 配置: イラスト上部、8vh padding-top
   - z-index: 10（イラストより前面）

3. **スタートボタン**
   - テキスト: 「📱 画面をタップしてスタート」
   - フォントサイズ: 2.25rem
   - パディング: 2rem × 5rem
   - 背景: `linear-gradient(135deg, #2196f3 0%, #42a5f5 100%)`
   - ボックスシャドウ: `0 12px 32px rgba(33, 150, 243, 0.4)`
   - ホバー効果: `translateY(-4px)`
   - 配置: イラスト下部、8vh padding-bottom
   - z-index: 10（イラストより前面）

4. **レスポンシブ対応**
   - タブレット (≤1024px): イラスト550px、タイトル3rem、ボタン2rem
   - 小型タブレット (≤768px): イラスト450px、タイトル2.25rem、ボタン1.75rem
   - モバイル (≤480px): イラスト350px、タイトル1.75rem、ボタン1.5rem

5. **重要**: スクロールなしで1画面に収まること

#### HTML構造例
```html
<div class="landing-container">
  <!-- タイトルエリア（上部） -->
  <div class="landing-title-area">
    <h1 class="landing-title">
      今日の単語力を、<br>今すぐプリントアウト
    </h1>
  </div>
  
  <!-- 背景イラスト（絶対配置） -->
  <div class="landing-illustration-bg">
    <%= image_tag "book-printer-bg.png", class: "landing-illustration-img" %>
  </div>
  
  <!-- ボタンエリア（下部） -->
  <div class="landing-button-area">
    <%= link_to step1_test_sheets_path, class: "landing-start-button" do %>
      📱 画面をタップしてスタート
    <% end %>
  </div>
</div>
```

#### CSS実装例
```css
/* landing.css */

/* コンテナ */
.landing-container {
  width: 100%;
  min-height: 100vh;
  background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  overflow: hidden;
}

/* 背景イラスト */
.landing-illustration-bg {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 0;
  opacity: 0.50;
}

.landing-illustration-img {
  width: 100%;
  max-width: 600px;
  height: auto;
  object-fit: contain;
}

/* タイトルエリア */
.landing-title-area {
  position: relative;
  z-index: 10;
  padding-top: 8vh;
  padding-bottom: 4vh;
  flex-shrink: 0;
}

.landing-title {
  font-size: 2.5rem;
  line-height: 1.2;
  color: #1565c0;
  text-align: center;
  font-weight: 700;
  text-shadow: 
    0 2px 30px rgba(255, 255, 255, 0.95),
    0 4px 20px rgba(255, 255, 255, 0.8);
}

/* ボタンエリア */
.landing-button-area {
  position: relative;
  z-index: 10;
  padding-top: 4vh;
  padding-bottom: 8vh;
  flex-shrink: 0;
}

.landing-start-button {
  display: inline-block;
  font-size: 2.25rem;
  padding: 2rem 5rem;
  background: linear-gradient(135deg, #2196f3 0%, #42a5f5 100%);
  color: white;
  text-decoration: none;
  border-radius: 2rem;
  box-shadow: 0 12px 32px rgba(33, 150, 243, 0.4);
  transition: all 0.3s ease;
  font-weight: 600;
  text-align: center;
}

.landing-start-button:hover {
  transform: translateY(-4px);
  box-shadow: 0 16px 40px rgba(33, 150, 243, 0.5);
}

/* レスポンシブ対応 */
@media (max-width: 1024px) {
  .landing-illustration-img {
    max-width: 550px;
  }
  .landing-title {
    font-size: 3rem;
  }
  .landing-start-button {
    font-size: 2rem;
  }
}

@media (max-width: 768px) {
  .landing-illustration-img {
    max-width: 450px;
  }
  .landing-title {
    font-size: 2.25rem;
  }
  .landing-start-button {
    font-size: 1.75rem;
    padding: 1.5rem 4rem;
  }
}

@media (max-width: 480px) {
  .landing-illustration-img {
    max-width: 350px;
  }
  .landing-title {
    font-size: 1.75rem;
  }
  .landing-start-button {
    font-size: 1.5rem;
    padding: 1.25rem 3rem;
  }
}
```

---

### 2. Step1: 科目選択画面 (step1.html.erb)

#### 目的
テストを作成する科目を選択する。

#### レイアウト構成
```
┌─────────────────────────────────┐
│ 【Step 1】                      │ ← プログレスバー
│ ●━━━○━━━○                      │    (Step1が青●、他はグレー○)
│                                 │
│ 📚 科目を選んでください          │ ← ヘッダー
│                                 │
│ ┌───────┐ ┌───────┐ ┌───────┐  │
│ │ 📚   │ │ 🔢   │ │ 🧪   │  │ ← 科目カード（グラスモーフィズム）
│ │ 英語 │ │ 数学 │ │ 理科 │  │
│ └───────┘ └───────┘ └───────┘  │
│                                 │
│ [🏠 ホームに戻る]               │ ← フッター
└─────────────────────────────────┘
```

#### 機能要件
1. **科目一覧の表示**
   - データベースから`Subject`を取得
   - `display_order`順に並べる
   - 各科目にアイコン、名前、テーマカラーを表示

2. **科目カード**
   - グラスモーフィズム効果
   - 背景: `rgba(255, 255, 255, 0.2)`
   - ブラー: `blur(20px)`
   - ホバー効果: 拡大 + シャドウ強化

3. **画面遷移**
   - 科目カードクリック → Step2画面 (`/test_sheets/step2?subject_id=1`)
   - ホームボタン → ランディング画面 (`/test_sheets/landing`)

4. **自動リセット**: あり（30秒間操作なしでランディング画面へ）

#### HTML構造例
```html
<div class="bg-kiosk min-h-screen p-8" data-controller="kiosk-idle">
  <!-- プログレスバー -->
  <div class="progress-bar">
    <div class="step active">Step 1</div>
    <div class="step">Step 2</div>
    <div class="step">完了</div>
  </div>
  
  <!-- ヘッダー -->
  <h1 class="text-center text-5xl font-bold my-12">
    📚 科目を選んでください
  </h1>
  
  <!-- 科目カード -->
  <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
    <% @subjects.each do |subject| %>
      <%= link_to step2_test_sheets_path(subject_id: subject.id), class: "glass-card p-12 text-center hover:scale-105 transition-transform" do %>
        <div class="text-7xl mb-4"><%= subject.icon %></div>
        <div class="text-2xl font-bold"><%= subject.name %></div>
      <% end %>
    <% end %>
  </div>
  
  <!-- フッター -->
  <div class="text-center mt-16">
    <%= link_to landing_test_sheets_path, class: "btn-kiosk-secondary" do %>
      🏠 ホームに戻る
    <% end %>
  </div>
</div>
```

---

### 3. Step2: 単元選択・設定画面 (step2.html.erb)

#### 目的
単元の選択とテスト設定のカスタマイズを行う。

#### レイアウト構成
```
┌─────────────────────────────────┐
│ 【Step 2】                      │ ← プログレスバー
│ ●━━━●━━━○                      │    (Step1,2が青●)
│                                 │
│ 📚 英語                         │ ← 科目バッジ（動的背景色）
│                                 │
│ 📖 単元を選んでください          │
│ ○ Unit 1   ○ Unit 2   ○ Unit 3│ ← カルーセル（横スクロール）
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
│ ☐ 解答欄を印刷する              │ ← チェックボックス
│                                 │
│ [📝 テストを作成する]           │ ← 作成ボタン（大きめ）
│ [⬅️ 戻る]                       │
└─────────────────────────────────┘
```

#### 機能要件
1. **単元選択**
   - カルーセル型UI（横スクロール）
   - ラジオボタンで単一選択
   - 選択状態: 青いボーダー + シャドウ

2. **問題数設定**
   - ドロップダウンリスト
   - 利用可能な問題数を表示
   - 範囲: 10〜50問（単元により異なる）

3. **難易度設定**
   - ラジオボタン
   - オプション: 易しい (1) / 普通 (2) / 難しい (3)

4. **ヒント設定**
   - チェックボックス
   - オプション: ヒントあり / なし

5. **解答欄設定**
   - チェックボックス
   - オプション: 解答欄あり / なし

6. **画面遷移**
   - テスト作成ボタン → 完了画面 (`/test_sheets/:id`)
   - 戻るボタン → Step1 (`/test_sheets/step1`)

7. **自動リセット**: あり（30秒間操作なしでランディング画面へ）

#### フォーム処理
```ruby
# app/controllers/test_sheets_controller.rb

def step2
  @subject = Subject.find(params[:subject_id])
  @units = @subject.units.order(:display_order)
end

def create
  @test_sheet = TestSheet.new(test_sheet_params)
  
  # 問題をランダムに選択
  questions = @test_sheet.unit.questions
                .where(difficulty: @test_sheet.difficulty)
                .order("RANDOM()")
                .limit(@test_sheet.question_count)
  
  # テストシートに問題を紐付け
  questions.each_with_index do |question, index|
    @test_sheet.test_sheet_questions.build(
      question: question,
      question_order: index + 1
    )
  end
  
  if @test_sheet.save
    redirect_to @test_sheet
  else
    render :step2, status: :unprocessable_entity
  end
end

private

def test_sheet_params
  params.require(:test_sheet).permit(
    :subject_id, :unit_id, :question_count,
    :difficulty, :show_hints, :show_answers
  )
end
```

---

### 4. テスト作成完了・印刷画面 (show.html.erb)

#### 目的
テスト作成の完了確認と印刷を行う。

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
│ [🖨️ 印刷する]                  │ ← 印刷ボタン（緑）
│                                 │
│ [⬅️ 単元選択に戻る]             │
│ [📚 続けてテストを作成する]     │
│ [🏠 ホームに戻る]               │
└─────────────────────────────────┘
```

#### 機能要件
1. **成功メッセージ**
   - ✅ アイコン（220px × 220px）
   - 「テスト作成完了！」メッセージ
   - 「印刷ボタンを押して...」説明文

2. **テスト内容サマリー**
   - グラスモーフィズムカード
   - 2カラムグリッド
   - アイコン + ラベル + 値

3. **印刷ボタン**
   - フォントサイズ: 2rem
   - パディング: 2rem × 4rem
   - 背景: 緑のグラデーション
   - クリックで印刷ダイアログ表示

4. **アクションボタン**
   - ⬅️ 単元選択に戻る → Step2
   - 📚 続けてテストを作成する → Step1
   - 🏠 ホームに戻る → ランディング画面

5. **自動リセット**: **なし**（完了画面では無効化）
   - 理由: 印刷や確認に十分な時間を確保するため
   - 実装: `data-controller="disable-idle"`を追加

#### 印刷機能の実装
- ブラウザの印刷機能を使用
- 専用の印刷レイアウトを表示（後述）
- PDF出力対応

#### HTML構造例
```html
<!-- 画面表示部分 -->
<div class="bg-kiosk min-h-screen p-8" data-controller="disable-idle">
  <!-- 成功アイコン -->
  <div class="text-center mb-8">
    <div class="glass-card inline-flex items-center justify-center w-48 h-48 mb-6">
      <span class="text-8xl">✅</span>
    </div>
    <h1 class="text-5xl font-bold text-primary mb-4">テスト作成完了！</h1>
    <p class="text-2xl text-text">印刷ボタンを押してプリンターから用紙をお受け取りください</p>
  </div>
  
  <!-- テスト内容サマリー -->
  <div class="glass-card max-w-3xl mx-auto p-8 mb-8">
    <h2 class="text-3xl font-bold mb-6 text-center">📋 テスト内容</h2>
    <div class="grid grid-cols-2 gap-6">
      <div class="flex items-center">
        <span class="text-4xl mr-4">📚</span>
        <div>
          <div class="text-sm text-text-light">科目</div>
          <div class="text-2xl font-bold"><%= @test_sheet.subject.name %></div>
        </div>
      </div>
      <div class="flex items-center">
        <span class="text-4xl mr-4">📖</span>
        <div>
          <div class="text-sm text-text-light">単元</div>
          <div class="text-2xl font-bold"><%= @test_sheet.unit.name %></div>
        </div>
      </div>
      <div class="flex items-center">
        <span class="text-4xl mr-4">🔢</span>
        <div>
          <div class="text-sm text-text-light">問題数</div>
          <div class="text-2xl font-bold"><%= @test_sheet.question_count %>問</div>
        </div>
      </div>
      <div class="flex items-center">
        <span class="text-4xl mr-4">📊</span>
        <div>
          <div class="text-sm text-text-light">難易度</div>
          <div class="text-2xl font-bold"><%= difficulty_text(@test_sheet.difficulty) %></div>
        </div>
      </div>
    </div>
  </div>
  
  <!-- 印刷ボタン -->
  <div class="text-center mb-8">
    <button onclick="window.print()" class="btn-kiosk-print">
      🖨️ 印刷する
    </button>
  </div>
  
  <!-- アクションボタン -->
  <div class="text-center space-x-4">
    <%= link_to step2_test_sheets_path(subject_id: @test_sheet.subject_id), class: "btn-kiosk-secondary" do %>
      ⬅️ 単元選択に戻る
    <% end %>
    <%= link_to step1_test_sheets_path, class: "btn-kiosk-secondary" do %>
      📚 続けてテストを作成する
    <% end %>
    <%= link_to landing_test_sheets_path, class: "btn-kiosk-secondary" do %>
      🏠 ホームに戻る
    <% end %>
  </div>
</div>

<!-- 印刷用レイアウト（hidden、印刷時のみ表示） -->
<div id="print-sheet" class="print-sheet-container">
  <!-- 印刷レイアウト（後述） -->
</div>
```

---

### 5. 印刷履歴画面 (index.html.erb)

#### 目的
過去に作成したテストの一覧と再印刷を提供する。

#### レイアウト構成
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

#### 機能要件
1. **統計情報**
   - 総テスト数
   - 印刷済み数
   - 未印刷数

2. **履歴リスト**
   - テストごとにカード表示
   - 印刷済み: 緑のチェックマーク
   - 未印刷: グレーの×マーク

3. **アクション**
   - 再印刷ボタン → 完了画面へ
   - 削除ボタン → 確認ダイアログ後削除

4. **ページネーション**
   - 1ページ20件表示
   - 前へ / 次へボタン

5. **空状態**
   - テストがない場合のメッセージ
   - 「テストを作成する」ボタン

6. **自動リセット**: あり（30秒間操作なしでランディング画面へ）

---

## 🖨️ 印刷仕様（最重要）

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
│1289│prehistoric│        │866 │shame    │          │ ← 単語リスト（2カラム）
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
- 中央: テスト情報（科目、単元、範囲、問題数）
- 右側: 名前欄（180px幅の入力ボックス）+ 得点欄（`/30点`など）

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
- 6列構成: `[番号|単語|解答欄] × 2セット`（2カラム）
- テーブル幅: 100%
- `border-collapse: collapse`
- `table-layout: fixed`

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
  .bg-kiosk, nav, header, footer, .no-print {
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

#### 印刷レイアウトのHTML構造例

```html
<!-- 印刷用レイアウト（hidden、印刷時のみ表示） -->
<div id="print-sheet" class="print-sheet-container">
  <!-- ヘッダー -->
  <div class="print-header">
    <div class="print-header-title">小テストジェネレーター</div>
    <div class="print-header-info">
      <div class="print-test-info">
        <%= @test_sheet.subject.name %>ターゲット1900 <%= @test_sheet.unit.name %>の1～<%= @test_sheet.question_count %>番のランダム<%= @test_sheet.question_count %>問
      </div>
      <div class="print-name-score">
        <label for="print-name-input">名前</label>
        <input type="text" id="print-name-input" class="print-name-input">
        <span class="print-score">/<%= @test_sheet.question_count %>点</span>
      </div>
    </div>
  </div>
  
  <!-- メインコンテンツ（単語リスト） -->
  <table class="print-word-table">
    <tbody>
      <% half = (@test_sheet.questions.count / 2.0).ceil %>
      <% @test_sheet.questions.each_slice(half).to_a.transpose.each do |left_q, right_q| %>
        <tr>
          <!-- 左側 -->
          <% if left_q %>
            <td class="print-cell-number"><%= left_q.display_order %></td>
            <td class="print-cell-word"><%= left_q.question_text %></td>
            <td class="print-cell-answer"></td>
          <% else %>
            <td class="print-cell-number"></td>
            <td class="print-cell-word"></td>
            <td class="print-cell-answer"></td>
          <% end %>
          
          <!-- 右側 -->
          <% if right_q %>
            <td class="print-cell-number"><%= right_q.display_order %></td>
            <td class="print-cell-word"><%= right_q.question_text %></td>
            <td class="print-cell-answer"></td>
          <% else %>
            <td class="print-cell-number"></td>
            <td class="print-cell-word"></td>
            <td class="print-cell-answer"></td>
          <% end %>
        </tr>
      <% end %>
    </tbody>
  </table>
  
  <!-- フッター -->
  <div class="print-footer">
    <div class="print-footer-note">
      中学・高校生用ターゲットプリントの作成は、小テストジェネレーター (https://www.printgenerator.net/) で簡単に作成！参考書にある順番（前←→後）で期間設定可能で印刷してください。（英→日）（日→英）の2種類があります。日本語の意味はターゲット本の中から1つを表示します。詳細は参考書をご確認ください。（カッコ）があったら、カッコの中も含めて解答してください。
    </div>
    <div class="print-footer-qr">
      <img src="https://api.qrserver.com/v1/create-qr-code/?size=60x60&data=<%= test_sheet_url(@test_sheet) %>" alt="QR Code">
    </div>
  </div>
</div>
```

#### 印刷レイアウトのCSS例

```css
/* show_page.css */

/* 画面表示時は非表示 */
@media screen {
  #print-sheet {
    display: none !important;
  }
}

/* 印刷時のみ表示 */
@media print {
  /* 画面要素を非表示 */
  .bg-kiosk, nav, header, footer, .no-print {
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
  
  /* A4サイズ設定 */
  @page {
    margin: 15mm;
    size: A4 portrait;
  }
}

/* 印刷レイアウト コンテナ */
.print-sheet-container {
  width: 100%;
  font-family: 'Noto Sans JP', sans-serif;
  background: white;
  color: #333;
}

/* ヘッダー */
.print-header {
  margin-bottom: 10px;
}

.print-header-title {
  background: #4A5F8D;
  color: white;
  font-size: 13px;
  padding: 6px 12px;
  text-align: center;
  font-weight: bold;
  border-radius: 2px;
}

.print-header-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border: 1px solid #4A5F8D;
  padding: 8px 12px;
  margin-top: 4px;
}

.print-test-info {
  font-size: 11px;
  text-align: center;
  flex: 1;
}

.print-name-score {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
}

.print-name-input {
  width: 180px;
  height: 20px;
  border: 1px solid #333;
  padding: 2px 6px;
  font-size: 12px;
}

.print-score {
  background: #E8F0FF;
  border: 1px solid #4A5F8D;
  padding: 3px 12px;
  font-size: 12px;
  font-weight: bold;
}

/* メインコンテンツ（単語リスト） */
.print-word-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
  margin-bottom: 10px;
}

.print-word-table tr {
  height: 22px;
}

/* 番号セル */
.print-cell-number {
  width: 8%;
  background: #5370A0;
  color: white;
  font-weight: bold;
  text-align: center;
  font-size: 11px;
  border: 1px solid #999;
  padding: 5px 6px;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}

/* 単語セル */
.print-cell-word {
  width: 17%;
  text-align: center;
  font-size: 11px;
  border: 1px solid #999;
  padding: 5px 6px;
  background: white;
}

/* 解答欄セル */
.print-cell-answer {
  width: 25%;
  border: 1px solid #999;
  padding: 5px 6px;
  background: white;
}

/* フッター */
.print-footer {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  padding-top: 10px;
}

.print-footer-note {
  flex: 1;
  font-size: 7px;
  line-height: 1.4;
  text-align: left;
  padding-right: 15px;
}

.print-footer-qr {
  flex-shrink: 0;
  width: 60px;
  height: 60px;
}

.print-footer-qr img {
  width: 100%;
  height: 100%;
}
```

---

## 🎨 デザインシステム

### カラーパレット

#### tailwind.config.js
```javascript
module.exports = {
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#2196F3',   // Vibrant Blue
          light: '#42A5F5',
          dark: '#1976D2'
        },
        accent: {
          yellow: '#FFC107',    // Bright Yellow
          blue: '#03A9F4',      // Light Blue
          green: '#4CAF50'      // Light Green
        },
        text: {
          dark: '#37474F',      // Dark Gray
          DEFAULT: '#546E7A',   // Medium Gray
          light: '#90A4AE',     // Light Gray
          white: '#FFFFFF'
        },
        bg: {
          DEFAULT: '#FFFFFF',   // White
          light: '#F5F5F5',     // Light Gray
          kiosk: '#E3F2FD'      // Light Blue
        },
        print: {
          header: '#4A5F8D',    // ヘッダー背景
          number: '#5370A0',    // 番号セル背景
          score: '#E8F0FF',     // 得点欄背景
          border: '#999'        // ボーダー
        }
      }
    }
  }
}
```

### グラスモーフィズム

```css
/* kiosk-ui.css */

.glass-card {
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 8px 32px rgba(31, 38, 135, 0.15);
  border-radius: 1.5rem;
  transition: all 0.3s ease;
}

.glass-card:hover {
  background: rgba(255, 255, 255, 0.3);
  box-shadow: 0 12px 40px rgba(31, 38, 135, 0.2);
  transform: translateY(-4px);
}

.glass-card-static {
  background: rgba(255, 255, 255, 0.25);
  backdrop-filter: blur(30px);
  -webkit-backdrop-filter: blur(30px);
  border: 2px solid rgba(255, 255, 255, 0.4);
  border-radius: 1.5rem;
}
```

### ボタンスタイル

```css
/* kiosk-ui.css */

/* プライマリボタン */
.btn-kiosk-primary {
  display: inline-block;
  font-size: 1.5rem;
  padding: 1.25rem 3rem;
  background: linear-gradient(135deg, #2196f3 0%, #42a5f5 100%);
  color: white;
  text-decoration: none;
  border-radius: 1.5rem;
  box-shadow: 0 8px 24px rgba(33, 150, 243, 0.3);
  transition: all 0.3s ease;
  font-weight: 600;
  border: none;
  cursor: pointer;
}

.btn-kiosk-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 32px rgba(33, 150, 243, 0.4);
}

/* 印刷ボタン */
.btn-kiosk-print {
  display: inline-block;
  font-size: 2rem;
  padding: 2rem 4rem;
  background: linear-gradient(135deg, #4caf50 0%, #66bb6a 100%);
  color: white;
  text-decoration: none;
  border-radius: 1.5rem;
  box-shadow: 0 8px 24px rgba(76, 175, 80, 0.3);
  transition: all 0.3s ease;
  font-weight: 600;
  border: none;
  cursor: pointer;
}

.btn-kiosk-print:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 32px rgba(76, 175, 80, 0.4);
}

/* セカンダリボタン */
.btn-kiosk-secondary {
  display: inline-block;
  font-size: 1.25rem;
  padding: 1rem 2rem;
  background: rgba(255, 255, 255, 0.3);
  backdrop-filter: blur(10px);
  color: #37474F;
  text-decoration: none;
  border-radius: 1rem;
  border: 1px solid rgba(255, 255, 255, 0.5);
  transition: all 0.3s ease;
  font-weight: 500;
  cursor: pointer;
}

.btn-kiosk-secondary:hover {
  background: rgba(255, 255, 255, 0.4);
  transform: translateY(-2px);
}
```

---

## 🔧 JavaScript実装

### キオスクアイドルコントローラー (kiosk_idle_controller.js)

```javascript
// app/javascript/controllers/kiosk_idle_controller.js
import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static values = {
    timeout: { type: Number, default: 30000 }  // 30秒（デフォルト）
  }
  
  connect() {
    console.log("Kiosk idle controller connected")
    this.resetTimer()
    this.startListening()
  }
  
  disconnect() {
    this.stopListening()
    this.clearTimer()
  }
  
  startListening() {
    // イベントリスナーを追加
    this.events = ['click', 'touchstart', 'keydown', 'scroll']
    this.events.forEach(event => {
      document.addEventListener(event, this.resetTimer.bind(this))
    })
  }
  
  stopListening() {
    // イベントリスナーを削除
    this.events.forEach(event => {
      document.removeEventListener(event, this.resetTimer.bind(this))
    })
  }
  
  resetTimer() {
    this.clearTimer()
    
    // タイマーをリセット
    this.timer = setTimeout(() => {
      console.log("Idle timeout reached - redirecting to landing page")
      window.location.href = "/test_sheets/landing"
    }, this.timeoutValue)
  }
  
  clearTimer() {
    if (this.timer) {
      clearTimeout(this.timer)
      this.timer = null
    }
  }
}
```

### 自動リセット無効化コントローラー (disable_idle_controller.js)

```javascript
// app/javascript/controllers/disable_idle_controller.js
import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  connect() {
    console.log("DisableIdleController connected - auto-redirect disabled")
    
    // kiosk-idleコントローラーを無効化
    const kioskIdleElements = document.querySelectorAll('[data-controller="kiosk-idle"]')
    kioskIdleElements.forEach(element => {
      const controller = this.application.getControllerForElementAndIdentifier(
        element,
        'kiosk-idle'
      )
      if (controller) {
        controller.stopListening()
        controller.clearTimer()
        console.log("Kiosk idle timer disabled for this page")
      }
    })
  }
}
```

---

## 📝 コーディング規約

### 基本方針

1. **インラインスタイル禁止**
   - HTMLに`style="..."`を記述しない
   - 例外: JavaScriptで動的に計算された値のみ許可（要コメント）

2. **ハードコード禁止**
   - カラーコード（例: `#ffffff`）を直接記述しない
   - ピクセル値（例: `10px`）を直接記述しない
   - すべて`tailwind.config.js`に定義

3. **Tailwind任意値記法禁止**
   - `w-[100px]`のような記法を使用しない
   - カスタムクラスを定義して使用

### CSS設計原則

#### ファイル構成
```
app/assets/stylesheets/
├── application.css              # メインエントリーポイント
├── landing.css                  # ランディング画面専用
├── show_page.css                # 完了・印刷画面専用
├── index_page.css               # 履歴画面専用
├── step2_page.css               # Step2画面専用
├── kiosk-ui.css                 # 共通UIコンポーネント
├── glassmorphism.css            # ガラスモーフィズム効果
├── kiosk.css                    # Kiosk共通スタイル
└── print.css                    # 印刷専用スタイル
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

#### クラス命名規則（BEM風）
```css
/* Block */
.print-sheet-container { }

/* Element */
.print-header-title { }
.print-cell-number { }

/* Modifier */
.btn-kiosk-primary { }
.glass-card-static { }
```

**プレフィックス**:
- `print-`: 印刷専用スタイル
- `landing-`: ランディング画面専用
- `show-`: 完了画面専用
- `kiosk-`: キオスクUI共通

---

## 🗂️ 初期データ (db/seeds.rb)

```ruby
# db/seeds.rb

# 科目データ
subjects = [
  { name: '英語', icon: '📚', color: '#2196F3', display_order: 1 },
  { name: '数学', icon: '🔢', color: '#FF9800', display_order: 2 },
  { name: '理科', icon: '🧪', color: '#4CAF50', display_order: 3 },
  { name: '社会', icon: '🌍', color: '#9C27B0', display_order: 4 },
  { name: '国語', icon: '📖', color: '#F44336', display_order: 5 }
]

subjects.each do |subject_data|
  subject = Subject.create!(subject_data)
  
  # 単元データ（各科目に5単元）
  5.times do |i|
    unit = subject.units.create!(
      name: "Unit #{i + 1}",
      description: "#{subject.name} Unit #{i + 1}の説明",
      display_order: i + 1
    )
    
    # 問題データ（各単元に50問）
    50.times do |j|
      unit.questions.create!(
        question_text: "word_#{i + 1}_#{j + 1}",
        answer_text: "意味_#{i + 1}_#{j + 1}",
        hint: "ヒント: #{j + 1}",
        difficulty: [1, 2, 3].sample,
        display_order: j + 1
      )
    end
  end
end

puts "Seed data created successfully!"
puts "- #{Subject.count} subjects"
puts "- #{Unit.count} units"
puts "- #{Question.count} questions"
```

---

## 📋 実装チェックリスト

### データベース
- [ ] マイグレーションファイル作成（5テーブル）
- [ ] モデル作成とリレーションシップ定義
- [ ] バリデーション実装
- [ ] スコープ定義（`printed`, `recent`など）
- [ ] 初期データ作成（seeds.rb）

### ルーティング
- [ ] `routes.rb`設定
- [ ] ランディング画面（`/`, `/test_sheets/landing`）
- [ ] Step1（`/test_sheets/step1`）
- [ ] Step2（`/test_sheets/step2`）
- [ ] 完了・印刷画面（`/test_sheets/:id`）
- [ ] 履歴画面（`/test_sheets`）

### コントローラー
- [ ] `TestSheetsController`作成
- [ ] `landing`アクション
- [ ] `step1`アクション
- [ ] `step2`アクション
- [ ] `create`アクション（テスト作成）
- [ ] `show`アクション（完了画面）
- [ ] `index`アクション（履歴画面）
- [ ] `destroy`アクション（削除）
- [ ] Strong Parameters実装

### ビュー
- [ ] `landing.html.erb`（背景イラスト、重なり配置）
- [ ] `step1.html.erb`（科目選択、グラスカード）
- [ ] `step2.html.erb`（単元選択、カルーセル、フォーム）
- [ ] `show.html.erb`（完了画面、印刷ボタン）
- [ ] `index.html.erb`（履歴画面、ページネーション）
- [ ] 印刷レイアウト（`show.html.erb`内）

### CSS
- [ ] `application.css`（エントリーポイント）
- [ ] `landing.css`（ランディング画面専用）
- [ ] `show_page.css`（完了・印刷画面専用）
- [ ] `index_page.css`（履歴画面専用）
- [ ] `step2_page.css`（Step2画面専用）
- [ ] `kiosk-ui.css`（共通UIコンポーネント）
- [ ] `glassmorphism.css`（ガラスモーフィズム）
- [ ] `print.css`（印刷専用）
- [ ] `tailwind.config.js`（カラーパレット定義）

### JavaScript
- [ ] `kiosk_idle_controller.js`（自動リセット機能）
- [ ] `disable_idle_controller.js`（自動リセット無効化）
- [ ] Stimulusコントローラー登録

### 印刷機能
- [ ] 小テストジェネレーター風レイアウト実装
- [ ] ヘッダー部分（タイトル、テスト情報、名前欄、得点欄）
- [ ] メインコンテンツ（2カラム、6列テーブル）
- [ ] 番号セル（青背景 #5370A0）
- [ ] 単語セル（中央揃え）
- [ ] 解答欄セル（空白）
- [ ] フッター（注意書き、QRコード）
- [ ] `@media print`ルール実装
- [ ] `print-color-adjust: exact`設定

### デザイン
- [ ] カラーパレット定義（`tailwind.config.js`）
- [ ] グラスモーフィズム効果
- [ ] ボタンスタイル（プライマリ、印刷、セカンダリ）
- [ ] レスポンシブ対応
- [ ] アイコン（絵文字ベース）

### テスト
- [ ] 各画面の表示確認
- [ ] 画面遷移の動作確認
- [ ] テスト作成フローの動作確認
- [ ] 印刷機能の動作確認
- [ ] 自動リセット機能の動作確認
- [ ] 自動リセット無効化の動作確認
- [ ] タブレット（10インチ）での表示確認
- [ ] スクロール不要の確認

---

## 🚀 実装手順

### フェーズ1: データベース設計
1. マイグレーションファイル作成
2. モデル作成とリレーションシップ定義
3. バリデーション実装
4. 初期データ作成（seeds.rb）
5. データベースのセットアップとシード実行

### フェーズ2: 基本画面実装
1. ルーティング設定
2. コントローラー作成（基本アクション）
3. ランディング画面実装
4. Step1（科目選択）画面実装
5. Step2（単元選択・設定）画面実装

### フェーズ3: 印刷機能実装
1. 完了画面（show.html.erb）実装
2. 印刷レイアウト実装（小テストジェネレーター風）
3. ヘッダー部分の実装
4. メインコンテンツ（2カラムテーブル）の実装
5. フッター（注意書き、QRコード）の実装
6. 印刷CSS（@media print）の実装
7. 色の保証設定（print-color-adjust）

### フェーズ4: 履歴機能実装
1. 履歴画面（index.html.erb）実装
2. 統計情報表示
3. 履歴カード実装
4. ページネーション実装
5. 削除機能実装

### フェーズ5: キオスク機能実装
1. kiosk_idle_controller.js実装
2. disable_idle_controller.js実装
3. 各画面へのコントローラー適用
4. 自動リセットの動作確認

### フェーズ6: デザイン調整
1. カラーパレット定義
2. グラスモーフィズム効果実装
3. ボタンスタイル実装
4. レスポンシブ対応
5. 全画面のデザイン統一

### フェーズ7: テストとデバッグ
1. 各画面の表示確認
2. 画面遷移の動作確認
3. 印刷機能の動作確認
4. タブレットでの表示確認
5. 自動リセット機能の動作確認
6. バグ修正

---

## 📄 補足事項

### 背景画像の準備
- **book-printer-bg.png**: ランディング画面用の背景イラスト
- サイズ: 最大幅600px推奨
- 形式: PNG（透過背景）
- 配置: `app/assets/images/book-printer-bg.png`

### Tailwind CSS設定
- Propshaftを使用
- `Procfile.dev`で`css: bin/rails tailwindcss:watch`を実行
- ビルド時にCSSを自動コンパイル

### Stimulusコントローラー
- Hotwireの一部として自動設定
- `app/javascript/controllers/`にファイルを配置
- ファイル名は`_controller.js`で終わる
- `data-controller="controller-name"`で適用

### QRコード生成
- 外部API使用: `https://api.qrserver.com/v1/create-qr-code/`
- サイズ: 60px × 60px
- データ: テスト詳細ページのURL

### 印刷時の色保証
```css
* {
  -webkit-print-color-adjust: exact !important;
  print-color-adjust: exact !important;
}
```
- 青い背景色（#5370A0）を確実に印刷するため
- すべての印刷要素に適用

---

## 🎓 参考資料

- Ruby on Rails Guides: https://guides.rubyonrails.org/
- Tailwind CSS Documentation: https://tailwindcss.com/docs
- Stimulus Handbook: https://stimulus.hotwired.dev/handbook/introduction
- 小テストジェネレーター: https://www.printgenerator.net/

---

## 📌 最終確認事項

### ランディング画面
- [ ] 背景イラストが絶対配置（z-index: 0、opacity: 0.5）
- [ ] タイトルがイラスト上部に重なっている（z-index: 10）
- [ ] ボタンがイラスト下部に重なっている（z-index: 10）
- [ ] スクロールなしで1画面に収まる
- [ ] 文字が読みやすい（text-shadow効果）
- [ ] タブレット（10インチ縦）で完璧に表示

### 印刷レイアウト
- [ ] 小テストジェネレーター風のデザイン
- [ ] ヘッダー（青背景 #4A5F8D、白文字）
- [ ] テスト情報（中央揃え、フォントサイズ11px）
- [ ] 名前欄（180px幅の入力ボックス）
- [ ] 得点欄（`/30点`など、薄い青背景 #E8F0FF）
- [ ] 2カラム6列テーブル（[番号|単語|解答欄] × 2）
- [ ] 番号セル（青背景 #5370A0、白文字、太字）
- [ ] 単語セル（中央揃え、フォントサイズ11px）
- [ ] 解答欄セル（空白）
- [ ] フッター（注意書き7px + QRコード60px）
- [ ] A4縦向き、余白15mm
- [ ] 色が正確に印刷される（print-color-adjust: exact）

### キオスク機能
- [ ] Step1、Step2、履歴画面で30秒後に自動リダイレクト
- [ ] ランディング画面では自動リダイレクトなし
- [ ] 完了画面では自動リダイレクトなし（disable-idle）
- [ ] ユーザー操作でタイマーがリセット

### 全体
- [ ] すべての画面がタブレット（10インチ縦）で正しく表示
- [ ] インラインスタイルなし（動的値を除く）
- [ ] ハードコード値なし（tailwind.config.jsに定義）
- [ ] Tailwind任意値記法なし（カスタムクラス使用）
- [ ] グラスモーフィズム効果が正しく適用
- [ ] ボタンのホバー効果が動作
- [ ] 画面遷移がスムーズ
- [ ] データベースリレーションシップが正しい

---

## 🔚 結論

この指示書に従って実装することで、「単語テスト作成アプリケーション」と同等の機能を持つWebアプリケーションを再構築できます。

**特に重要なポイント**:
1. **ランディング画面**: イラストを背面に配置し、テキストとボタンを重ねる
2. **印刷レイアウト**: 小テストジェネレーター風の詳細な仕様を厳密に実装
3. **キオスク機能**: 自動リセットと無効化の正しい実装
4. **コーディング規約**: インラインスタイル禁止、ハードコード禁止、Tailwind任意値記法禁止

すべての要件を満たすことで、タブレット端末で使いやすく、印刷物もプロフェッショナルな品質のアプリケーションが完成します。

---

**文書管理情報**
- ファイル名: `AI_INSTRUCTION.md`
- 最終更新日: 2024年11月24日
- 文書形式: Markdown
- 対象: AIエージェント（Claude、GPTなど）
