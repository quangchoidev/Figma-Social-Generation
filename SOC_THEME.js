const THEME = {
    // TÙY CHỌN LAYOUT CHO ẢNH BÌA (Option: 1, 2, 3, 4, 5)
    // 1: Classic top image
    // 2: YouTube style
    // 3: Split screen
    // 4: Gradient Purple-Pink (trendy)
    // 5: Paper texture (detail slides only)
    layoutOption: 1,

    // Cấu hình cho ảnh bìa (Cover - Ảnh số 1)
    cover: {
        background: "#DA291C", // Manchester United Red
        imageArea: "#DDDDDD",  // Màu vùng chứa ảnh minh họa (Xám nhạt)
        badgeBg: "#FFFFFF",    // Màu nền nhãn Subject
        badgeText: "#DA291C",  // Chữ trong nhãn màu Đỏ
        title: "#FFFFFF",      // Màu tiêu đề
        subtext: "#FFFFFF",    // Màu text mô tả
        watermark: "#FFFFFF",   // Màu watermark

        // Typography Config
        titleSize: 44,
        titleWeight: 600, // SemiBold
        textSize: 32,
        textWeight: 400   // Regular
    },

    // Cấu hình cho các ảnh chi tiết (Slide 2 trở đi) - PAPER TEXTURE
    details: {
        background: "#F5F1E8", // Nền giấy beige
        subjectHashtag: "#DA291C", // Hashtag đỏ MU
        title: "#DA291C",      // Title màu đỏ MU (brand)
        text: "#2d2d2d",       // Text xám đậm
        watermark: "#666666",  // Watermark xám
        patternOpacity: 0.02,

        // Typography Config
        hashtagSize: 28,
        hashtagWeight: 800, // ExtraBold
        titleSize: 80,
        titleWeight: 800, // ExtraBold
        textSize: 44,
        textWeight: 400   // Regular
    },

    // GRADIENT OPTIONS (Trendy 2024-2025)
    gradients: {
        // Option 4: Purple Dream
        purplePink: {
            cover: { start: "#667eea", end: "#764ba2" },
            details: { start: "#f093fb", end: "#f5576c" }
        },
        // Option 5: Ocean Blue
        oceanBlue: {
            cover: { start: "#2E3192", end: "#1BFFFF" },
            details: { start: "#4facfe", end: "#00f2fe" }
        },
        // Option 6: Sunset Orange
        sunset: {
            cover: { start: "#fa709a", end: "#fee140" },
            details: { start: "#ff9a56", end: "#ff6a88" }
        }
    }
};

module.exports = THEME;
