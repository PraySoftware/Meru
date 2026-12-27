# 第三方组件与署名

NanoRP 发行包将上游许可原文放在 licenses 目录。组件的版本与来源由 tools/dependencies.lock.json、Cargo.lock 和发行清单固定。下列署名随二进制一起提供。示例文档、字体、参考程序集和参考图不在发行包内。

- Little CMS 2.20，MIT，见 licenses/lcms.txt。
- HarfBuzz 14.2.0，见 licenses/harfbuzz.txt。
- FreeType 2.13.3 选用 FTL，见 licenses/freetype.txt。BDF、PCF 与 gzip 的附加声明分别见 bdf.txt、pcf.txt、zlib.txt。

Portions of this software are copyright © 2024 The FreeType Project (www.freetype.org). All rights reserved.

- Emscripten 4.0.23，运行时与工具链许可见 licenses/emscripten.txt。
- Rust 依赖包括 wasm-bindgen、serde、serde_json、ICU4X、unicode-bidi 和 unicode-vo。版本与许可表达式见 licenses/crates.json，原文按包名与版本保存，包含构建依赖。Unicode 数据的许可随对应组件提供。
- 图片解码使用 image 0.25.10 及其 PNG、WebP、GIF 等依赖，许可原文与版本见 licenses/crates.json 和同目录的许可文件。
- JPEG XL、TIFF、EXR 等使用 jxl-oxide、tiff、exr 及其 Rust 依赖，具体版本和许可见 licenses/crates.json。
- AVIF 使用 @jsquash/avif 2.1.1 的独立解码模块，Apache-2.0，见 licenses/jsquash-avif.txt。上游解码器为 libavif，源码与构建说明见 [jSquash](https://github.com/jamsinclair/jSquash/tree/main/packages/avif)。
- HEIF 使用 libheif-js 1.23.7 的独立可替换 ESM 模块，包含 libheif。上游包声明 LGPL-3.0，许可原文见 licenses/libheif-js.txt 和 licenses/libheif.txt。[模块构建脚本](https://github.com/catdad-experiments/libheif-js)和 [libheif 源码](https://github.com/strukturag/libheif)可供核查。当前为本地开发构建，外部分发前还需核实对应源码交付、传递依赖许可及目标地区的 HEVC 专利授权。
- XCF 与 PSD 使用 pako 2.1.0 解压 DEFLATE 流，许可见 licenses/pako.txt。
