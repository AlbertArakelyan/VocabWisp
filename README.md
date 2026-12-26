<div align="center">
  <img src="./public/vocabwisp_logo.svg" alt="VocabWisp" width="138" height="138">
  <h1>VocabWisp</h1>
  <div align="center">
    <img src="https://img.shields.io/github/v/release/AlbertArakelyan/VocabWisp?color=blue&style=flat-square" alt="Latest release">
    <img src="https://img.shields.io/badge/language-Rust%20%7C%20TypeScript-orange?style=flat-square" alt="Language">
    <img src="https://img.shields.io/badge/platforms-Windows,%20macOS,%20Linux-green?style=flat-square" alt="Platforms">
    <img src="https://img.shields.io/github/license/AlbertArakelyan/VocabWisp?style=flat-square" alt="License">
    <img src="https://img.shields.io/github/downloads/AlbertArakelyan/VocabWisp/total.svg?style=flat-square" alt="Downloads">
  </div>
  <p>
    A small desktop app that helps you memorize new words, for Windows, macOS, and Linux. <br>
    Add the words you're learning, and VocabWisp sends them to you as notifications during the day.
  </p>
</div>

<div align="center">
  <img src="./resources/vocabwisp-screenshot.png" alt="VocabWisp main screen with the word form, the CSV upload and a list of topics" width="800">
</div>

## <img height="18" src="https://octicons-col.vercel.app/sparkle/8c9eeb"> Features

- **Learn while you work**: a word, its meaning and its topic pop up as a notification, as often as you like
- **Organized**: group words by topic, and switch topics on or off depending on what you're learning
- **Examples at hand**: give a word a description with bold, italic and lists, for example sentences that use it
- **Easy to manage**: search, sort, edit and delete the words in any topic, and rename or delete the topic itself
- **Out of the way**: close the window and VocabWisp keeps running in the tray
- **Private**: your words stay on your computer, with no account and no cloud

## <img height="18" src="https://octicons-col.vercel.app/download/8c9eeb"> Installation & Setup

1. Download the installer for your system from [GitHub Releases](https://github.com/AlbertArakelyan/VocabWisp/releases/latest):

   | System | File |
   | --- | --- |
   | Windows | `VocabWisp_<version>_x64-setup.exe` |
   | Mac with Apple Silicon | `VocabWisp_<version>_aarch64.dmg` |
   | Mac with Intel | `VocabWisp_<version>_x64.dmg` |
   | Linux (Debian, Ubuntu) | `VocabWisp_<version>_amd64.deb` |
   | Linux (other distributions) | `VocabWisp_<version>_amd64.AppImage` |

2. Open the downloaded file and follow the steps
3. Open VocabWisp

> For detailed instructions, including what to do if your system shows a warning, check [resources/INSTALLATION.md](./resources/INSTALLATION.md).

## <img height="18" src="https://octicons-col.vercel.app/rocket/8c9eeb"> Getting Started

1. Create your database: type a name and choose the folder to keep it in
2. On the **Words** page, add a word, its meaning and a topic. The description is optional and only shown in the app, not in notifications
3. In **Settings**, choose how often you want a word, turn on **Receive vocabulary pings**, and click **Save Settings**

That's it. You get words from every topic that's switched on, and new topics start on. Switch a topic off on the **Words** page to pause it, or click its name to see and change its words, rename it, or delete it together with its words. To stop VocabWisp completely, right-click its tray icon and choose **Quit**.

You can keep separate databases, for example one per language. Create, open and switch between them in **Settings**. Only one is open at a time, and VocabWisp reopens the last one when it starts.

To add many words at once, use **Upload from CSV** on the **Words** page. The file needs the columns word and meaning, and can also have topic and description:

```csv
word,meaning,topic,description
hello,bonjour,French,She said **hello** to everyone.
hola,hello,Spanish,
```

The header row is optional, and words without a topic go to `general`. Words you already have, in any topic, are skipped, and upper and lower case count as the same.

## <img height="18" src="https://octicons-col.vercel.app/project-roadmap/8c9eeb"> Roadmap

- [x] Add words and group them by topic
- [x] Upload words from a CSV file
- [x] Search, sort, edit and delete words
- [x] Rename and delete topics
- [x] Descriptions with bold, italic and lists
- [x] Notifications at an interval you choose
- [x] Keep running in the tray
- [x] Separate databases, saved where you choose
- [ ] Spaced repetition, so words come back at the right time instead of at random

## <img height="18" src="https://octicons-col.vercel.app/code/8c9eeb"> Development

Want to build VocabWisp yourself or work on the code? See [DEV_README.md](./DEV_README.md).

## <img height="18" src="https://octicons-col.vercel.app/law/8c9eeb"> License

Published under the [MIT License](./LICENSE). Feel free to use it and contribute.
