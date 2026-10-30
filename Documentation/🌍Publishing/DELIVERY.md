# AUDIO.YouTubeMusic delivery

AUDIO.YouTubeMusic is static files. It is served as it sits in the tree.

- **Repository:** https://github.com/LikeDotAudio/APK.softapp.AUDIO.YouTubeMusic (private), a
  submodule of the APK.audio monorepo at `PODS/POD.THIN/Softapps/AUDIO/AUDIO.YouTubeMusic`.
- **Build:** none. There is no bundler, package file or compile step.
- **Images:** `PODS/POD.THIN/WEB.Frontend-Assets/Docker/Dockerfile` copies the whole
  `PODS/POD.THIN/Softapps` tree to `/srv/www/Softapps` and links it as `/srv/www/APK:Softapps`.
  That image (web-static) is the only one that carries Softapps. Since PLAN-3421.01 the
  Storage-Portal image built by `PODS/POD.database/DATABASE.server.SQL/Docker/Dockerfile` keeps an
  empty `Softapps/` placeholder and its `nginx.conf` proxies `/APK:Softapps/` and `/Softapps/` to
  web-static.
- **Where it lands:** `/APK:Softapps/AUDIO/AUDIO.YouTubeMusic/index.html` on web-static, and the
  same path on the Storage-Portal at :8080 through the proxy. The OS launcher opens it as
  `/repo/PODS/POD.THIN/Softapps/AUDIO/AUDIO.YouTubeMusic/index.html`. No container, port, volume
  or config file of its own.
- **After an edit:** run `up-stack.sh WEB.Frontend-Assets`
  (`PODS/POD.manager/MANAGER.Docktor/K8/up-stack.sh`). Rebuilding `DATABASE.server.SQL` is no
  longer needed for Softapps, since that image proxies them. Then commit in this repository and bump
  the submodule pointer in APK.audio.
