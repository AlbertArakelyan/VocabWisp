# Installation & Setup

### Windows

1. Download the latest `VocabWisp_<version>_x64-setup.exe` from [GitHub Releases](https://github.com/AlbertArakelyan/VocabWisp/releases/latest)
2. Open the downloaded file
3. If Windows shows a "Windows protected your PC" message, click **More info**, then **Run anyway**. It can appear because the installer isn't signed yet
4. Follow the installation wizard
5. Open VocabWisp

### Mac

1. Download the latest `.dmg` for your Mac from [GitHub Releases](https://github.com/AlbertArakelyan/VocabWisp/releases/latest):
   - `VocabWisp_<version>_aarch64.dmg` for Apple Silicon Macs (M1 or newer)
   - `VocabWisp_<version>_x64.dmg` for Intel Macs

   Not sure which one you have? Open the Apple menu > **About This Mac**. A **Chip** line means Apple Silicon, a **Processor** line means Intel.
2. Open the downloaded file and drag VocabWisp to Applications
3. Open VocabWisp from Applications
4. If your Mac blocks it, go to **System Settings** > **Privacy & Security**, scroll down and click **Open Anyway**. You only need to do this once

### Linux (Debian, Ubuntu)

1. Download the latest `VocabWisp_<version>_amd64.deb` from [GitHub Releases](https://github.com/AlbertArakelyan/VocabWisp/releases/latest)
2. Open the downloaded file in your file manager and follow the steps, or install it from a terminal in the folder you downloaded it to:

   ```bash
   sudo apt install ./VocabWisp_<version>_amd64.deb
   ```

3. Open VocabWisp

### Linux (other distributions)

1. Download the latest `VocabWisp_<version>_amd64.AppImage` from [GitHub Releases](https://github.com/AlbertArakelyan/VocabWisp/releases/latest)
2. Make it executable and run it from a terminal in the folder you downloaded it to:

   ```bash
   chmod +x VocabWisp_<version>_amd64.AppImage
   ./VocabWisp_<version>_amd64.AppImage
   ```

3. If it reports that FUSE is missing, install FUSE 2 from your package manager (the package is usually called `fuse2`, `fuse-libs` or `libfuse2`)

The AppImage doesn't install anything. Keep the file somewhere permanent and open it whenever you want to start VocabWisp.

## Not getting notifications?

- In **Settings**, check that **Receive vocabulary pings** is on, and click **Save Settings**
- On the **Words** page, check that at least one topic with words in it is switched on
- Check that your system allows notifications from VocabWisp
- Make sure VocabWisp is still running. Its icon should be in the tray
