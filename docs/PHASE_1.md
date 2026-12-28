# Phase 1 performance and replay

The desktop Chrome replay passed the timing and cancellation checks. Keep the encoder decision open until both phones have been measured.

## Follow-up after the mobile picker

Three fresh Chrome launches per build, using the same host, production preview, fixture and profile order. Values below are medians. The comparison starts at 501015c. The updated build includes the Phase 2 phone picker. The worker stall timeout was subsequently hardened and tested separately.

| Profile            | First draw, ms | p95 frame interval, ms | Tracking, Hz |
| ------------------ | -------------- | ---------------------- | ------------ |
| Desktop            | 637 → 596      | 7.8 → 8.1              | 30 → 30      |
| Pixel 5 viewport   | 269 → 236      | 7.8 → 7.9              | 30 → 30      |
| iPhone 12 viewport | 249 → 215      | 45.3 → 7.8             | 15 → 30      |

The first draw improved in every profile, though it still took longer than the earliest single run below. Desktop ran first and paid the initial graphics setup cost. Only compare a profile with its own baseline. The studio now shares fret geometry, uses fewer bevel segments and creates optional silk thread meshes on demand.

Windows Playwright WebKit intermittently crashed during the Duo viewport change on both the baseline and the updated build. The Windows WebKit layout test now allows accelerated compositing. All assertions remain in place. This change affects the test runner only.

Compatible phones now use worker inference with an explicit offscreen canvas. The DOM fallback remains capped at 15 Hz. The iPhone profile measured the worker path in Chrome. Actual Safari frame pacing, sustained recording performance, motion-to-display latency and OS sharing still require hardware testing.

Run `node checks/phone.js` after building to test the mobile controls, simulated permission denial and retry, tab recovery, both languages, portrait and landscape, recording and a simulated file share. The test uses a fake camera and never sends a file.

## Studio profile

Windows Chrome 160, local production build, Drums, two-hand Y4M camera fixture, five seconds after warm-up. Each pair shows the baseline at f5560c1 followed by the updated build. Mobile rows use Playwright viewport and user agent emulation on the same host.

| Profile          | First draw ms | Draws/s   | p95 interval ms | Tracking Hz | p95 input ms | Peak JS MB | Panel mutations |
| ---------------- | ------------- | --------- | --------------- | ----------- | ------------ | ---------- | --------------- |
| Desktop 1366×768 | 409 → 624     | 144 → 143 | 7.4 → 7.7       | 29 → 30     | 5.6 → 5.5    | 27 → 29    | 10785 → 0       |
| Pixel 5          | 157 → 264     | 144 → 143 | 7.4 → 8.0       | 30 → 30     | 14.2 → 4.6   | 27 → 28    | 10800 → 0       |
| iPhone 12        | 151 → 255     | 122 → 89  | 29.3 → 44.7     | 11 → 15     | 6 → 2.9      | 31 → 30    | 9150 → 0        |

First draw measures navigation to the first WebGL draw in a fresh page. Input measures eight marker arrow presses to the next draw. Camera latency and display scanout remain unmeasured. Heap samples exclude GPU, codec and native memory. One run per configuration shows fewer redundant panel updates. Startup was slower across all three profiles. The iOS fallback reached its 15 Hz main-thread cap with worse frame pacing. Repeat on hardware before changing this cap or claiming a speedup.

## Replay experiment

The development page drives the studio Timpanist with alternating synthetic finger curls in a simple room. A bounded in-memory take saves motion, mallet lifts, camera position and timestamped drum events. Each replay uses a fresh cursor. Canceling an export preserves the original download and allows retry. Reloading clears the take. No camera images are stored in the take.

Chrome encoded VP9/Opus WebM in real time. The 720×1280 original took 15.007 s with 441 decoded frames. The 1080×1920 replay took 15.004 s with 449 frames and a 3.30 MB file. Both peaked at 28 MB sampled JS heap and dispatched 73 hits. The original showed a startup gap and roughly 52–54 ms median audio lag. The replay benchmark alone advances WebM sound by 50 ms based on the first Chrome measurements.

For the final replay, decoded audio onsets fell within one 30 fps frame of all 73 estimated contacts. Median sound delay was 6 ms on the left and 11 ms on the right, ranging from −8 to +18 ms overall. This is a fixture-specific estimate. Using FFmpeg frame timestamps, compare the lowest hand position near each expected hit (470 ms then every 200 ms) with the onset at half the local peak in 2 ms mono audio blocks. The browser test checks events, playback, dimensions and cancellation separately.

## Repeat

Run `npm ci` and `npm run check` with Chrome installed. Set `PUPPET_CAMERA` to a local two-hand Y4M file and run `node checks/profile.js`. The fixture is local and excluded from Git. Run `node checks/benchmark-replay.js` independently to save both clips under `output/`. The optional `--webkit` run requires Web Audio, unavailable in the Windows WebKit runner here.

For a 6 GB Android phone with Chrome, run `npm run dev -- --host 127.0.0.1`, forward the Vite port with `adb reverse tcp:5173 tcp:5173` and open `http://localhost:5173/checks/replay.html`. For iPhone 12 Safari use a trusted private HTTPS development origin. Record, cancel the enhanced pass, save the original and retry. Measure total process memory with device tools and check both downloaded clips. If 1080p fails, verify the 720p original before trying a shorter take.

On each phone also measure cold startup, sustained frame intervals, tracking rate and finger-to-display delay in the studio with a real hand. Aim for 60 fps with a 30 fps fallback, 24–30 tracking samples/s where supported, export within 45 s and audio within 33 ms. Neither physical phone was connected for this run.
