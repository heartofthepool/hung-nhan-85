# Thành phần bên thứ ba

- `vosk.js` — vosk-browser (https://github.com/ccoreilly/vosk-browser), Apache License 2.0.
- `vosk-vn-small-0.3.tar.gz` — mô hình nhận diện tiếng Việt vosk-model-small-vn-0.3 của Alpha Cephei Inc (https://alphacephei.com/vosk/models), Apache License 2.0 (xem `LICENSE-vosk-model.txt`). Đã bỏ các file rác `._*` của macOS, nội dung mô hình giữ nguyên.
- `vosk-vn-lite-0.3.tar.gz` — bản nhẹ của mô hình trên: thay `Gr.fst` (mô hình ngôn ngữ chung) bằng một FST rỗng giữ nguyên bảng từ, vì app luôn dùng chế độ khóa vốn từ.

The Developer of the ASR models is Alpha Cephei Inc (https://alphacephei.com/e).
Copyright 2019 Alpha Cephei Inc. All Rights Reserved.

- **qrcode-generator 2.0.4** (`qrcode.js`) — MIT, Kazuhiko Arase — vẽ mã QR cho link nhân viên.
- **tinyasr** (`tinyasr/*.wasm`, `tinyasr/vi.tzf.gz`) — https://github.com/dkaraush/tinyasr, Apache License 2.0 (xem `tinyasr/LICENSE`), bản c2e03f2 ngày 29/12/2026. Mô hình học chủ yếu từ YODAS v3 (ESPnet, CC BY 3.0). `tinyasr/silero_vad.onnx.gz` là Silero VAD (MIT). `tinyasr/nghe.js` là code của app.
