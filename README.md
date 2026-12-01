# 四国军棋复盘室 · 工兵转线

[在浏览器里打开教学棋谱](https://mengqiking.github.io/junqi-replay-demo/)

你坐南家。第 1 手，点亮的东家棋子仍有多种候选身份。点「下一手」，看它沿铁路换线，原有候选收敛为工兵；再退一手，这条线索就消失了。切到东家，则从开局就知道这枚己方棋子的身份。

这是从个人四国军棋复盘项目中整理的一个交互样例。页面收录原创 24 手合成教学棋谱，支持四个座位、逐手回退、棋子选择和证据跳转。当前显示的候选和证据取自原复盘引擎按座位与手数计算的结果，发布时逐一核对了 4 × 25 个局面。浏览器加载预计算数据即可回放。该公开版的范围是教学回放与证据查看。

## 本机查看

在仓库根目录执行以下命令，再用浏览器打开 `http://127.0.0.1:8000`。

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
```

棋盘拓扑源自 [BitByBitG/siguo-junqi 的固定版本](https://github.com/BitByBitG/siguo-junqi/blob/f4b911aebc303a63ceeacd20890714c60203a13e/server/game.js)。本仓库保留其 [MIT 许可及版权声明](docs/LICENSE-board.txt)。
