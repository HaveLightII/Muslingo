#!/usr/bin/env python3
"""匯入大考中心 7000 單字 3~6 級字卡資料。

來源：使用者 homepage 專案的 English/vocab_data.js
（高中英文參考詞彙表，111 學年度起適用；背面含詞性與中譯、詞性變化、
搭配詞、例句與例句中譯）。
產出：data/ceec7000.js，並將同一份資料併入 src/index.html 的
CEEC7000-BEGIN / CEEC7000-END 標記之間（標記不存在時插入 iconPaths 之前）。
用法：python3 scripts/importCeec.py [homepage 路徑]
"""
import json
import re
import sys
from pathlib import Path

LEVELS = ["3", "4", "5", "6"]
BEGIN = "// CEEC7000-BEGIN（由 scripts/importCeec.py 產生，勿手改）"
END = "// CEEC7000-END"


def main():
    homepage = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("/home/havelight/gits/homepage")
    project = Path(__file__).resolve().parent.parent
    source = homepage / "English" / "vocab_data.js"
    text = source.read_text(encoding="utf-8")
    match = re.search(r"=\s*(\{.*\})\s*;?\s*$", text, re.S)
    if not match:
        raise SystemExit(f"無法解析 {source}")
    all_data = json.loads(match.group(1))
    data = {}
    for level in LEVELS:
        rows = all_data[level]
        for row in rows:
            if not (isinstance(row, list) and len(row) == 2 and row[0] and row[1]):
                raise SystemExit(f"第 {level} 級資料格式錯誤：{row!r}")
        data[level] = rows
        print(f"第 {level} 級：{len(rows)} 字")
    payload = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    block = (
        BEGIN + "\n"
        "// 大考中心高中英文參考詞彙表（111 學年度起適用）7000 單字 3~6 級字卡，\n"
        "// 內容來自使用者 homepage 專案 English/vocab_data.js，格式 [單字, 背面內容]。\n"
        f"const ceecData = {payload};\n"
        + END
    )
    data_file = project / "data" / "ceec7000.js"
    data_file.write_text(block + "\n", encoding="utf-8")
    print(f"已寫入 {data_file}（{data_file.stat().st_size} bytes）")

    index_file = project / "src" / "index.html"
    html = index_file.read_text(encoding="utf-8")
    pattern = re.compile(re.escape(BEGIN) + r".*?" + re.escape(END), re.S)
    if pattern.search(html):
        html = pattern.sub(lambda _: block, html, count=1)
    else:
        anchor = "const iconPaths = {"
        if anchor not in html:
            raise SystemExit("src/index.html 找不到插入點 const iconPaths")
        html = html.replace(anchor, block + "\n" + anchor, 1)
    index_file.write_text(html, encoding="utf-8")
    print(f"已併入 {index_file}（{index_file.stat().st_size} bytes）")


if __name__ == "__main__":
    main()
