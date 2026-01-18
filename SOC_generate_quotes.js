const { McpClient, SOC_DS, frame, rect, text, brandBar, headline, glassCard } = require('./figma-helper');

async function generateQuotes() {
    const c = new McpClient();
    try {
        console.log("🚀 Starting Social Quote Generation...");
        await c.connect();

        const quotes = [
            {
                text: "The only way to do great work is to love what you do.",
                author: "Steve Jobs",
                theme: "vibrant"
            },
            {
                text: "Design is not just what it looks like and feels like. Design is how it works.",
                author: "Steve Jobs",
                theme: "dark"
            },
            {
                text: "Don't count the days, make the days count.",
                author: "Muhammad Ali",
                theme: "neon"
            }
        ];

        for (let i = 0; i < quotes.length; i++) {
            const q = quotes[i];
            const x = SOC_DS.offsets.quotes + (i * 1000);
            const y = 0;
            const P = SOC_DS.padding;
            const S = SOC_DS.square;

            const postFrame = await frame(c, x, y, S.w, S.h, `Quote Post ${i + 1}`);

            if (q.theme === "vibrant") {
                await c.callTool("set-fill-color", { id: postFrame.id, color: "#FF3366" });
                await glassCard(c, P / 2, P / 2, S.w - P, S.h - P, postFrame.id);
            } else if (q.theme === "neon") {
                await c.callTool("set-fill-color", { id: postFrame.id, color: "#121212" });
                await rect(c, 0, 0, S.w, S.h, "#00FFCC", 0, postFrame.id, { opacity: 0.1 });
            }

            // Quote Symbol
            await text(c, P, P, "“", 200, 900, SOC_DS.colors.primary, postFrame.id);

            // Quote Text
            await text(c, P, P + 150, q.text, 64, 800, SOC_DS.colors.fg, postFrame.id, {
                maxWidth: S.w - (P * 2)
            });

            // Author
            await text(c, P, P + 500, `— ${q.author}`, 32, 500, SOC_DS.colors.primary, postFrame.id);

            // Branding
            await brandBar(c, postFrame.id, "@ANTIGRAVITY_SOC");

            console.log(`✅ Generated: Quote ${i + 1}`);
        }

    } catch (e) {
        console.error("❌ Generation failed:", e.message);
    }
}

generateQuotes();
