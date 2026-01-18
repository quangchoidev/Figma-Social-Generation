const { McpClient, SOC_DS, frame, rect, text, watermarkCentered, backgroundPattern, parseContentMd, toHex8 } = require('./figma-helper');
const THEME = require('./SOC_THEME');
const path = require('path');
const fs = require('fs');

async function genAllOptions() {
    const c = new McpClient();
    try {
        console.log("🎨 Generating ALL OPTIONS...");
        await c.connect();

        const mdPath = path.join(__dirname, 'SOCIAL_CONTENT.md');
        const contentList = parseContentMd(mdPath);

        if (contentList.length === 0) return;

        // Reset state
        fs.writeFileSync(path.join(__dirname, 'GEN_STATE.json'), JSON.stringify({ lastY: 0, genCount: 0 }, null, 2));

        // Gen Option 1, 2, 3
        for (let opt = 1; opt <= 3; opt++) {
            console.log(`\n📦 Generating Option ${opt}...`);
            THEME.layoutOption = opt;

            const { exec } = require('child_process');
            await new Promise((resolve) => {
                exec('node SOC_master_gen.js', { cwd: __dirname }, (error, stdout) => {
                    console.log(stdout);
                    resolve();
                });
            });

            await new Promise(r => setTimeout(r, 2000));
        }

        console.log("\n✅ ALL OPTIONS GENERATED!");

    } catch (e) {
        console.error("❌ Error:", e.message);
    }
}

genAllOptions();
