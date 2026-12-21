# 日本の観光地デジタルスタンプラリー & 日本語学習Webアプリ（開発中）

HAL東京の学内展示会（HEW / 2027年2月予定）に向けて開発中のWebアプリケーションです。
日本の観光地をめぐってデジタルスタンプを集めながら、Gemini APIを活用して観光地の解説や日本語学習ができる仕組みを目指しています。

## ステータス
現在開発中（WIP）のため、一部機能やUIを順次実装・改善しています。

## 主な機能（実装中・予定）
- 観光地のデジタルスタンプラリー機能
- 観光地・日本語の解説サポート（Gemini API連携）
- 学習・閲覧用のWebフロントエンド

## 使用技術
- **Frontend:** HTML / CSS / JavaScript
- **Backend:** Python / Flask
- **AI / API:** Gemini API
- **Tools:** Git / GitHub / VS Code / GitHub Copilot

## ローカルでの起動方法
1. リポジトリをクローンします。
2. 仮想環境を作成し、必要なパッケージ（Flask / python-dotenv / 使用しているGemini SDKなど）をインストールします。
3. `.env.example` をコピーして `.env` を作成し、ご自身の `GEMINI_API_KEY` を設定します。
   ```bash
   cp .env.example .env