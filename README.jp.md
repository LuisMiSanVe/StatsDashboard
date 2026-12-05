> <ruby>言語<rt>げんご</rt></ruby>: [🇺🇸 <ruby>英語<rt>えいご</rt></ruby>](https://github.com/LuisMiSanVe/StatsDashboard/blob/main/README.md) | [🇪🇸 スペイン<ruby>語<rt>ご</rt></ruby>](https://github.com/LuisMiSanVe/StatsDashboard/blob/main/README.es.md) | [🇯🇵 <ruby>日本語<rt>にほんご</rt></ruby>](https://github.com/LuisMiSanVe/StatsDashboard/blob/main/README.jp.md)
# 📈 StatsDashboard
[![VisualStudioCode](https://img.shields.io/badge/Visual_Studio_Code-0078D4?style=for-the-badge&logo=visual%20studio%20code&logoColor=white)](https://code.visualstudio.com/)
[![NuGet](https://img.shields.io/badge/NuGet-%23004880.svg?style=for-the-badge&logo=nuget&logoColor=white)](https://www.nuget.org/)
[![itchIO](https://img.shields.io/badge/Itch-%23FF0B34.svg?style=for-the-badge&logo=Itch.io&logoColor=white)](https://kommagames.itch.io/)
[![Marketplace](https://img.shields.io/badge/VS_Marketplace-5C2D91?style=for-the-badge&logo=visual%20studio&logoColor=white)](https://marketplace.visualstudio.com/publishers/luismisanvekomma)
[![HuggingFace](https://img.shields.io/badge/Hugging%20Face-%23000040.svg?style=for-the-badge&logo=Hugging%20Face&logoColor=ffdf00)](https://huggingface.co/Komma-LuisMiSanVe)
[![JavaScript](https://img.shields.io/badge/javascript-%23ff8040.svg?style=for-the-badge&logo=JavaScript&logoColor=ffffff)](https://developer.mozilla.org/docs/Web/JavaScript)

Web Dashboard powered by `Node.js` that tracks the downloads of the software you've shared on different platforms, all in one Web interface.

> [!NOTE]
> Thanks to [Satori CI](https://satori.ci/) for their security analysis and providing the according [fixes](https://github.com/LuisMiSanVe/StatsDashboard/issues/6).

## 📝 <ruby>技術<rt>ぎじゅつ</rt></ruby><ruby>説明<rt>せつめい</rt></ruby>
A `Node.js` server hosts your webpage and it syncronizes your download count asking the different platforms via `API` or `HTTP` requests, so in certain platforms you will need an **API Key** to authorize these requests.

The current supported platforms are the following:
- **Github** (Releases/Package downloads & repo clones of the last 14 days)
- **itch.io** (Total downloads of all games)
- **NuGet Gallery**
- **Visual Studio Extension Marketplace**
- **Hugging Face**

## 📋 <ruby>前提条件<rt>ぜんていじょうけん</rt></ruby>
In order to deploy the server that hosts your webpage, you'll need to have [Node.js](https://nodejs.org/) installed.

## 🛠️ セットアップ
Once `Node.js` is installed, start the `server.js` with the following command:
```
node server.js
```
You can also use the `.bat` and `Powershell` scripts on the [Releases](https://github.com/LuisMiSanVe/StatsDashboard/releases) to start the server.

> [!NOTE]
> The Powershell script ables having the server open in the background without an open terminal.

Then enter [localhost:8080](http://localhost:8080/) in your prefered browser to visit the page.

> [!IMPORTANT]
> The server hosts the website on the port `8080` by default, if you have another service using that port, change it on the script.

## 🎨 カスタマイズ
Once on the website, you can go to `⚙️ Settings` to show/hide and link the platforms you use.

> [!NOTE]
> Hiden platforms won't sync even if they are linked.

> [!WARNING]
> Be aware that in order to get the Github download count several requests are made, which can slow down the sync process or even Github itself can block the request if your repository quantity is too large.
> This also applies to the rest of platforms but it's more notorious with Github. 

You can also tweak the visual style of the Dashboard's items with the respective `.css` files.

## 📂 ファイル
The web app creates two user-side files to store data:
- **config.json**
- **history.json**

As their name say, they save the configuration and download history respectively.

> [!CAUTION]
> Be extremely cautious with `config.json` as it contains the API Keys saved in plain text, please avoid leaks!

## 💻 使った技術
- プログラミング<ruby>言語<rt>げんご</rt></ruby> [JavaScript](https://developer.mozilla.org/docs/Web/JavaScript)
- フレームワーク [Node.js](https://nodejs.org/)
- おすすめのIDE [VS Code](https://code.visualstudio.com/)

<details>
  <summary>⚠ AI-generated content</summary>
  This repository includes AI generated code, which has been entirely <b>checked and verified</b> with the goal of learning different technologies and how to use them.

  The README files are hand-written after understanding and checking the AI generated code.

  This note only applies to repositories with large quantity of AI generated content.
</details>