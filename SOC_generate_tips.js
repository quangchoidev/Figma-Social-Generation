const { McpClient, SOC_DS, frame, rect, text, brandBar, headline } = require('./figma-helper');

async function generateTips() {
    const c = new McpClient();
    try {
        console.log("🚀 Starting Social Tips Generation...");
        await c.connect();

        const data = {
            title: "3 TIPS FOR\nFIGMA PROS",
            tips: [
                "Use Auto Layout for everything",
                "Keep your layers organized",
                "Master the keyboard shortcuts"
            ]
        };

        const x = SOC_DS.offsets.tips;
        const y = 0;
        const P = SOC_DS.padding;
        const S = SOC_DS.square;

        const postFrame = await frame(c, x, y, S.w, S.h, "Tips Post");

        // Background Accent
        await rect(c, S.w * 0.6, 0, S.w * 0.4, S.h, SOC_DS.colors.primary, 0, postFrame.id);

        // Header
        await headline(c, P, P + 50, "MẸO HAY", 40, postFrame.id);
        await text(c, P, P + 120, data.title, 80, 900, SOC_DS.colors.fg, postFrame.id, { maxWidth: 600 });

        // Tips list
        for (let i = 0; i < data.tips.length; i++) {
            const ty = P + 350 + (i * 120);

            // Number Circle
            const circle = await rect(c, P, ty, 60, 60, SOC_DS.colors.secondary, SOC_DS.r.full, postFrame.id);
            await text(c, P + 22, ty + 12, (i + 1).toString(), 32, 800, SOC_DS.colors.fg, postFrame.id);

            // Tip Text
            await text(c, P + 90, ty + 12, data.tips[i], 28, 600, SOC_DS.colors.fg, postFrame.id, { maxWidth: 500 });
        }

        // Branding
        await brandBar(c, postFrame.id, "@FIGMA_EXPERT_VN");

        console.log("✅ Generated: Tips Post");

    } catch (e) {
        console.error("❌ Generation failed:", e.message);
    }
}

generateTips();
