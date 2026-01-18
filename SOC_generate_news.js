const { McpClient, SOC_DS, frame, rect, text, brandBar, headline, glassCard } = require('./figma-helper');

async function generateNews() {
    const c = new McpClient();
    try {
        console.log("🚀 Starting Social News Generation...");
        await c.connect();

        const news = {
            category: "BREAKING NEWS",
            title: "AI AGENTS ARE\nTAKING OVER FIGMA",
            desc: "New MCP servers allow AI to design complex layouts in seconds, changing the industry forever."
        };

        const x = SOC_DS.offsets.news;
        const y = 0;
        const P = SOC_DS.padding;
        const S = SOC_DS.square;

        const postFrame = await frame(c, x, y, S.w, S.h, "News Post");

        // Background Image Placeholder (Big Rect)
        await rect(c, 0, 0, S.w, S.h * 0.6, SOC_DS.colors.dark, 0, postFrame.id);
        await text(c, S.w / 2 - 100, S.h * 0.25, "IMAGE HERE", 32, 700, SOC_DS.colors.gray, postFrame.id);

        // Content Area (Bottom Overlay)
        const cardBody = await rect(c, 0, S.h * 0.55, S.w, S.h * 0.45, SOC_DS.colors.bg, 0, postFrame.id);

        // Badge
        await rect(c, P, S.h * 0.55 - 20, 250, 40, SOC_DS.colors.secondary, 8, postFrame.id);
        await text(c, P + 25, S.h * 0.55 - 12, news.category, 20, 800, SOC_DS.colors.fg, postFrame.id);

        // Title
        await text(c, P, S.h * 0.55 + 60, news.title, 64, 900, SOC_DS.colors.primary, postFrame.id, { maxWidth: S.w - (P * 2) });

        // Description
        await text(c, P, S.h * 0.55 + 230, news.desc, 24, 400, SOC_DS.colors.fg, postFrame.id, { maxWidth: S.w - (P * 2) });

        // Branding
        await brandBar(c, postFrame.id, "@TECH_NEWS_DAILY");

        console.log("✅ Generated: News Post");

    } catch (e) {
        console.error("❌ Generation failed:", e.message);
    }
}

generateNews();
