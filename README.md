# Amaretto.

个人网站，纯 HTML/CSS/JS，通过 GitHub Pages 部署：https://jeniter.github.io

## 结构

- `index.html` 页面
- `assets/css/style.css` 样式，颜色、字体、间距都在顶部的 CSS 变量里
- `assets/js/main.js` 深色模式切换等脚本

## 本地预览

```bash
python3 -m http.server 8000
```

打开 http://localhost:8000

## 发布

推送到 `main` 分支，GitHub Pages 会自动更新。
