const http = require('http');
const fs = require('fs');

function toHex8(hex) {
    if (!hex) return '#000000FF';
    let clean = hex.startsWith('#') ? hex.substring(1) : hex;
    if (clean.length === 6) return '#' + clean + 'FF';
    if (clean.length === 8) return '#' + clean;
    return '#000000FF';
}

/**
 * Manual Text Wrapping Utility with Max Lines Support
 */
function wrapTextManual(text, fontSize, maxWidth, fontWeight, maxLines) {
    if (!text) return " ";
    const words = text.split(' ');
    let lines = [];
    let currentLine = "";

    // Character width estimation factors for Inter font
    const charWidthFactor = fontWeight >= 600 ? 0.58 : 0.52;
    const avgCharWidth = fontSize * charWidthFactor;
    const maxChars = Math.floor(maxWidth / avgCharWidth);

    for (let word of words) {
        if ((currentLine + word).length > maxChars) {
            if (currentLine) lines.push(currentLine.trim());
            currentLine = word + " ";
            if (maxLines && lines.length >= maxLines) {
                currentLine = ""; // Stop adding
                break;
            }
        } else {
            currentLine += word + " ";
        }
    }
    if (currentLine && (!maxLines || lines.length < maxLines)) {
        lines.push(currentLine.trim());
    }
    return lines.join('\n');
}

function parseResult(content) {
    if (typeof content !== 'string') return content;
    try {
        const parsed = JSON.parse(content);
        if (typeof parsed === 'string') return parseResult(parsed);
        return parsed;
    } catch (e) { return content; }
}

class McpClient {
    constructor() {
        this.msgId = 1;
        this.sessionId = null;
    }

    async connect() {
        return new Promise((resolve, reject) => {
            const initPayload = {
                jsonrpc: "2.0", id: this.msgId++, method: "initialize",
                params: { protocolVersion: "2024-11-05", capabilities: {}, clientInfo: { name: "social-gen", version: "5.5" } }
            };
            this._send(null, initPayload, (err, res) => {
                if (err) return reject(err);
                this.sessionId = res.headers['mcp-session-id'];
                if (!this.sessionId) return reject("No Session ID");
                setTimeout(() => resolve(), 500);
            });
        });
    }

    async callTool(name, args) {
        await new Promise(r => setTimeout(r, 50));
        return new Promise((resolve) => {
            const payload = { jsonrpc: "2.0", id: this.msgId++, method: "tools/call", params: { name, arguments: args } };
            this._send(this.sessionId, payload, (err, res, data) => {
                if (err) {
                    console.error(`Tool error [${name}]:`, err.message);
                    return resolve(null);
                }
                try {
                    const lines = data.split('\n');
                    for (const line of lines) {
                        if (line.startsWith('data: ')) {
                            const jsonStr = line.substring(6);
                            if (jsonStr.trim() === '[DONE]') continue;
                            const parsed = JSON.parse(jsonStr);
                            if (parsed.id === payload.id && parsed.result) {
                                const val = parsed.result.isError ? null : parseResult(parsed.result.content?.[0]?.text || parsed.result);
                                resolve(val);
                                return;
                            }
                        }
                    }
                    resolve(null);
                } catch (e) {
                    console.error("Parse Error:", e.message, "Raw data:", data);
                    resolve(null);
                }
            });
        });
    }

    _send(sessionId, body, callback) {
        const bodyStr = JSON.stringify(body);
        const options = {
            hostname: 'localhost', port: 38450, path: '/mcp', method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json, text/event-stream',
                'Content-Length': Buffer.byteLength(bodyStr)
            }
        };
        if (sessionId) options.headers['mcp-session-id'] = sessionId;
        const req = http.request(options, (res) => {
            let data = ''; res.on('data', c => data += c);
            res.on('end', () => callback(null, res, data));
        });
        req.on('error', callback); req.write(bodyStr); req.end();
    }
}

// ========== MU RED DS ==========
const SOC_DS = {
    square: { w: 900, h: 900 },
    padding: 80,
    font: "Inter",
    contentMaxWidth: 740,
    colors: {
        main: "#DA291C",
        white: "#FFFFFF",
        black: "#000000"
    },
    r: { sm: 12, md: 24, lg: 40, full: 999 }
};

// ========== CORE FUNCTIONS ==========
async function frame(c, x, y, width, height, name, bgColor) {
    const f = await c.callTool("create-frame", { x, y, width, height, name });
    if (f?.id) {
        await c.callTool("set-fill-color", { id: f.id, color: toHex8(bgColor) });
        // BẬT CLIP CONTENT để không bị tràn hình/chữ ra ngoài frame
        await c.callTool("set-layout", { id: f.id, clip: true });
    }
    return f;
}

async function rect(c, x, y, width, height, color, cornerRadius, parentId, options = {}) {
    const r = await c.callTool("create-rectangle", {
        x: Math.round(x), y: Math.round(y),
        width: Math.round(width), height: Math.round(height),
        parentId
    });
    if (r?.id) {
        if (color) await c.callTool("set-fill-color", { id: r.id, color: toHex8(color) });
        if (cornerRadius !== undefined) await c.callTool("set-corner-radius", { id: r.id, cornerRadius });
        if (options.stroke) await c.callTool("set-stroke", { id: r.id, color: toHex8(options.stroke), weight: options.strokeWeight || 2 });
    }
    return r;
}

async function text(c, x, y, characters, fontSize, fontWeight, color, parentId, options = {}) {
    const targetMaxWidth = options.width || Math.min(SOC_DS.contentMaxWidth, options.maxWidth || SOC_DS.contentMaxWidth);

    // REVERT TO MANUAL WRAPPING
    const wrappedContent = wrapTextManual(String(characters || " "), fontSize, targetMaxWidth, fontWeight, options.maxLines);

    const t = await c.callTool("create-text", {
        x: Math.round(x), y: Math.round(y),
        text: wrappedContent,
        fontSize: Math.round(fontSize),
        fontWeight,
        fontColor: toHex8(color),
        parentId,
        fontName: SOC_DS.font,
        name: "Text",
        textAlignHorizontal: options.align || "LEFT"
        // width parameter removed since we handle wrapping manually
    });

    if (t?.id) await c.callTool("set-fill-color", { id: t.id, color: toHex8(color) });
    return t;
}

/**
 * Centered Watermark Logic
 */
async function watermarkCentered(c, parentId, watermarkText, fgColor) {
    const P = SOC_DS.padding;
    const size = SOC_DS.square;
    // Line stays centered
    await rect(c, P, size.h - P - 10, size.w - (P * 2), 1, fgColor, 0, parentId, { opacity: 0.3 });
    // TEXT: Use fgColor parameter for proper contrast
    await text(c, P, size.h - P + 10, watermarkText || "#MichaelAI", 22, 700, fgColor, parentId, {
        align: "CENTER",
        width: size.w - (P * 2)
    });
}

/**
 * Background Pattern based on Subject - Refined to prevent leak
 */
async function backgroundPattern(c, parentId, subjectText, customColor) {
    if (!subjectText) return;
    const faintingCol = customColor || "#FFFFFF08";
    // Giảm size xuống một chút và đặt vị trí hợp lý để không bị chồng lấn quá mạnh
    await text(c, 0, 150, subjectText, 180, 900, faintingCol, parentId, { align: "LEFT" });
    await text(c, 250, 500, subjectText, 180, 900, faintingCol, parentId, { align: "LEFT" });
}

function parseContentMd(filePath) {
    if (!fs.existsSync(filePath)) return [];
    const content = fs.readFileSync(filePath, 'utf8');
    const sections = content.split('---').map(s => s.trim()).filter(s => s);
    return sections.map(section => {
        const lines = section.split('\n');
        const item = { content: {} };
        lines.forEach(line => {
            const index = line.indexOf(':');
            if (index !== -1) {
                const key = line.substring(0, index).trim();
                const val = line.substring(index + 1).trim();
                item.content[key.toLowerCase()] = val;
            }
        });
        return item;
    });
}

module.exports = {
    McpClient, SOC_DS, toHex8, frame, rect, text, watermarkCentered, backgroundPattern, parseContentMd
};
