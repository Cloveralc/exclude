#!/usr/bin/env python3
"""Generate assets/js/data/novel-text.js from assets/data/novel.txt.

The app runs directly from file:// (double click index.html), where fetch() of a
local .txt is blocked by CORS, so the novel text is embedded as a JS string.
Re-run after replacing assets/data/novel.txt:

    python tools/build-novel-data.py
"""
from pathlib import Path
import json
import re

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets" / "data" / "novel.txt"
OUT = ROOT / "assets" / "js" / "data" / "novel-text.js"

raw = SRC.read_bytes().decode("utf-8")
lf = raw.replace("\r\n", "\n").replace("\r", "\n")
total_chars = len(lf)              # 168,273：与设计稿「总字数 168,273」一致（统一 LF 换行后的字符数）
text = lf.lstrip("\ufeff")

js_text = json.dumps(text, ensure_ascii=False)
js_text = js_text.replace("</", "<\\/")   # 防止文本中出现 </script> 提前闭合
js_meta = json.dumps({"totalChars": total_chars, "source": "assets/data/novel.txt"}, ensure_ascii=False)

OUT.write_text(
    "/**\n"
    " * 小说原文（自动生成，勿手改）\n"
    " * 来源：assets/data/novel.txt（用户提供的完整小说《许其少年时-Pikachu-Q.txt》副本）\n"
    " * 重新生成：python tools/build-novel-data.py\n"
    " * 说明：页面可能以 file:// 直接打开，fetch 本地 txt 会被 CORS 拦截，故原文内嵌为 JS 字符串，\n"
    " *       运行时由 assets/js/core/novel.js 解析为分节数据。\n"
    " */\n"
    "(function (TCO) {\n"
    "  'use strict';\n"
    "  TCO.data = TCO.data || {};\n"
    f"  TCO.data.novelMeta = {js_meta};\n"
    f"  TCO.data.novelText = {js_text};\n"
    "})(window.TCO = window.TCO || {});\n",
    encoding="utf-8",
)
print("wrote", OUT.relative_to(ROOT), OUT.stat().st_size, "bytes; totalChars =", total_chars, "; chars(text) =", len(text))
