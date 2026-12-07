# mockuplab-mcp

An [MCP](https://modelcontextprotocol.io) server for [MockupLab](https://mockuplab.luca-leone.ch): ask Claude (or any MCP client) for a 3D mock-up of your screenshot, poster, flyer, packaging… and get a photorealistic picture back.

> « Put `~/Desktop/home.png` on a laptop and `~/Desktop/app.png` on a phone, dark studio, 16:9. »

- **Free and open source**, no account, no API key.
- **Nothing is uploaded**: rendering happens in a headless browser on your machine. Your images go from this server into that local browser and nowhere else.
- 30+ devices and objects: phones, tablets, laptops, monitors, TV, watch, browser window, social post, business card, flyer, poster, magazine, book, box, mug, bottle, tote, t-shirt…
- Scene presets (studios, podiums, flat lays, neon…), light presets, camera angles, ratios up to 4K, PNG / JPEG / WebP, transparent backgrounds.

## Install

It needs Node.js 18+ and Google Chrome (or Edge). Without either browser, run `npx playwright install chromium` once.

**Claude Code**

```bash
claude mcp add mockuplab -- npx -y mockuplab-mcp
```

**Claude Desktop**: Settings → Developer → Edit Config, then add:

```json
{
  "mcpServers": {
    "mockuplab": { "command": "npx", "args": ["-y", "mockuplab-mcp"] }
  }
}
```

**Cursor, VS Code, others**: the same command, `npx -y mockuplab-mcp`, as a stdio server.

## Tools

| Tool | What it does |
| --- | --- |
| `render_mockup` | Renders devices with your images (file paths or URLs), saves the full picture to disk and shows a preview in the chat. |
| `list_devices` | Every model with its image slots (aspect ratio, suggested size), finishes (colours) and parameters. |
| `list_scenes` | Scene presets, layouts, lights, camera angles, ratios, resolutions and formats. |

`render_mockup` arguments:

```jsonc
{
  "devices": [
    { "model": "laptop-14", "images": ["/Users/me/home.png"] },
    { "model": "phone-pro", "images": ["/Users/me/app.png"], "finish": "black" }
  ],
  "scene": "studio-dark",       // list_scenes
  "background": "#f4efe8",      // or "transparent"; overrides the scene's
  "layout": "auto",             // auto, row, fan, cascade
  "camera": "threeQuarter",     // front, threeQuarter, isometric, top, high, low
  "zoom": 1,
  "ratio": "16:9",              // 16:9, 3:2, 4:3, 1:1, 4:5, 9:16, a4
  "resolution": "2k",           // 1080, 2k, 4k
  "format": "png",              // png, jpeg, webp
  "output": "~/Desktop/mockups/" // file or folder; default ~/Downloads
}
```

A slot without an image shows a built-in sample, so `{ "devices": [{ "model": "mug" }] }` already renders.

## Settings

| Variable | Default | |
| --- | --- | --- |
| `MOCKUPLAB_OUTPUT_DIR` | `~/Downloads` | Where pictures are saved when `output` is not given. |
| `MOCKUPLAB_URL` | `https://mockuplab.luca-leone.ch/studio` | The MockupLab to drive (e.g. a local `npm run dev`). |

## How it works

The server opens the MockupLab studio in a headless Chrome with `?automation`, which installs a small versioned API (`window.mockuplab`, see [`src/automation/api.ts`](../src/automation/api.ts)). Each call sets the scene, waits until every image is decoded and drawn, and renders through the same exporter as the app's Export button. The browser stays open between calls, so after the first one a render takes a couple of seconds.

## License

MIT — made by [Luca Leone](https://luca-leone.ch), in Switzerland.
