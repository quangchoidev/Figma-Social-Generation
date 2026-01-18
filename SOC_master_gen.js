const { McpClient, SOC_DS, frame, rect, text, watermarkCentered, backgroundPattern, parseContentMd, toHex8 } = require('./figma-helper');
const THEME = require('./SOC_THEME'); // FILE CẤU HÌNH MÀU
const path = require('path');
const fs = require('fs');

/**
 * Chuyển đổi mã màu và độ mờ thành Hex8 cho Pattern
 */
function getPatternColor(hex, opacity) {
    const cleanHex = hex.startsWith('#') ? hex.substring(1) : hex;
    const alpha = Math.round(opacity * 255).toString(16).padStart(2, '0').toUpperCase();
    return `#${cleanHex}${alpha}`;
}

async function masterGen() {
    const c = new McpClient();
    try {
        console.log("🎨 Social Media THEMED Edition v9.5 Starting...");
        await c.connect();

        const mdPath = path.join(__dirname, 'SOCIAL_CONTENT.md');
        const contentList = parseContentMd(mdPath);

        if (contentList.length === 0) return;

        const itemWidth = SOC_DS.square.w;
        const itemHeight = SOC_DS.square.h;
        const gap = 80;

        // --- LOGIC BỘ NHỚ (STATE) ---
        const statePath = path.join(__dirname, 'GEN_STATE.json');
        let state = { lastY: 140000, genCount: 0 };
        if (fs.existsSync(statePath)) {
            try { state = JSON.parse(fs.readFileSync(statePath, 'utf8')); } catch (e) { }
        }

        const sessionGap = 500; // Khoảng cách giữa các lần chạy
        const startY = state.lastY + (state.genCount === 0 ? 0 : sessionGap);
        state.genCount++;
        // ---------------------------

        for (let i = 0; i < contentList.length; i++) {
            const item = contentList[i].content;
            const isCover = (i === 0);

            // Lấy màu từ file THEME.js tùy theo loại ảnh
            const cfg = isCover ? THEME.cover : THEME.details;

            // LOGIC GRID: 3 ảnh một dòng
            const col = i % 3;
            const row = Math.floor(i / 3);

            const x = col * (itemWidth + gap);
            const y = startY + (row * (itemHeight + gap));

            const P = SOC_DS.padding;
            const S = SOC_DS.square;

            console.log(`⏳ Gen item ${i + 1} [Row ${row + 1}, Col ${col + 1}]: ${item.subject}...`);
            const postFrame = await frame(c, x, y, S.w, S.h, `V12_Opt${THEME.layoutOption}_${i + 1}`, cfg.background);
            if (!postFrame) continue;

            // BACKGROUND PATTERN
            if (!isCover || THEME.layoutOption === 2) {
                const pCol = getPatternColor(cfg.hashtag || "#FFFFFF", THEME.details.patternOpacity);
                await backgroundPattern(c, postFrame.id, item.subject, pCol);
            }

            if (isCover) {
                // COVER PAGE - LỰA CHỌN LAYOUT
                switch (THEME.layoutOption) {
                    case 1:
                        // OPTION 1: CLASSIC (Top Image 55%, Bottom Text)
                        await rect(c, 0, 0, S.w, S.h * 0.55, "#DDDDDD", 0, postFrame.id); // Light gray for image placeholder
                        const sText1 = (item.subject || "SUBJECT").toUpperCase();
                        const badgeW1 = sText1.length * 18 + 60;
                        await rect(c, P, S.h * 0.55 - 30, badgeW1, 60, cfg.badgeBg, 12, postFrame.id);
                        await text(c, P, S.h * 0.55 - 18, sText1, 24, 800, cfg.badgeText, postFrame.id, { align: "CENTER", width: badgeW1 });
                        // Smaller text to avoid watermark overlap
                        // Smaller text to avoid watermark overlap
                        await text(c, P, S.h * 0.55 + 80, item.title, cfg.titleSize, cfg.titleWeight, cfg.title, postFrame.id, { maxLines: 3 });
                        await text(c, P, S.h * 0.55 + 240, item.text, cfg.textSize, cfg.textWeight, cfg.subtext, postFrame.id, { maxLines: 2 });
                        break;

                    case 2:
                        // OPTION 2: FULL YOUTUBE STYLE
                        // Thumbnail Area (full width with padding)
                        const thumbY2 = P + 60;
                        const thumbH = S.h * 0.55;
                        await rect(c, P, thumbY2, S.w - P * 2, thumbH, cfg.imageArea, 24, postFrame.id);

                        // Play Button circle
                        const playSize2 = 140;
                        const playX2 = S.w / 2 - playSize2 / 2 + 10;
                        const playY2 = thumbY2 + thumbH / 2 - playSize2 / 2;
                        await rect(c, playX2, playY2, playSize2, playSize2, "#FFFFFF", playSize2 / 2, postFrame.id);

                        // Triangle using Unicode ▶
                        await text(c, playX2 + playSize2 / 2 - 30, playY2 + playSize2 / 2 - 45, "▶", 90, 800, cfg.badgeText, postFrame.id);

                        // Title
                        const titleY2 = thumbY2 + thumbH + 50;
                        await text(c, P, titleY2, item.title, cfg.titleSize + 12, 700, cfg.title, postFrame.id);

                        await watermarkCentered(c, postFrame.id, item.watermark, cfg.watermark);
                        break;


                    case 3:
                        // OPTION 3: SPLIT SCREEN (Left Image 45%, Right Text 55%)
                        await rect(c, 0, 0, S.w * 0.45, S.h, cfg.imageArea, 0, postFrame.id);
                        const sText3 = (item.subject || "SUBJECT").toUpperCase();
                        const badgeW3 = sText3.length * 18 + 60;
                        await rect(c, S.w * 0.45 - 30, P, badgeW3, 60, cfg.badgeBg, 12, postFrame.id);
                        await text(c, S.w * 0.45 - 30, P + 12, sText3, 24, 800, cfg.badgeText, postFrame.id, { align: "CENTER", width: badgeW3 });

                        const leftStart = S.w * 0.45 + 50;
                        await text(c, leftStart, S.h / 2 - 100, item.title, cfg.titleSize + 11, 700, cfg.title, postFrame.id, { width: S.w - leftStart - P });
                        await text(c, leftStart, S.h / 2 + 200, item.text, cfg.textSize + 2, 400, cfg.subtext, postFrame.id, { width: S.w - leftStart - P });
                        break;
                }

                // Watermark for cover
                await watermarkCentered(c, postFrame.id, item.watermark, cfg.watermark);
            } else {
                // DETAIL PAGES
                // 1. SUBJECT AS HASHTAG (Left aligned)
                const hashtag = `#${item.subject || "Subject"}`;
                await text(c, P, P, hashtag, cfg.hashtagSize, cfg.hashtagWeight, cfg.subjectHashtag, postFrame.id);

                // 2. TITLE: Extra Bold, Size from Config
                await text(c, P, P + 100, item.title, cfg.titleSize, cfg.titleWeight, cfg.title, postFrame.id);

                // 3. TEXT: Content text
                await text(c, P, P + 420, item.text, cfg.textSize, cfg.textWeight, cfg.text, postFrame.id);

                // Watermark for details (use text color for contrast on paper bg)
                await watermarkCentered(c, postFrame.id, item.watermark, cfg.text);
            }

            console.log(`✅ [${i + 1}] Done at Y=${Math.round(y)}`);
        }

        // --- LƯU TRẠNG THÁI CHO LẦN SAU ---
        const maxRow = Math.floor((contentList.length - 1) / 3);
        const nextY = startY + ((maxRow + 1) * (itemHeight + gap));
        state.lastY = nextY;
        fs.writeFileSync(statePath, JSON.stringify(state, null, 2));
        console.log(`💾 Saved state: Next generation will start at Y=${nextY}`);
        // ------------------------------------

        console.log("🏁 THEME EDITION COMPLETED!");

    } catch (e) {
        console.error("❌ Master Gen Error:", e.message);
    }
}

masterGen();
