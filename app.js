    const express = require("express");
    const cors = require("cors");
    const mongoose=require("mongoose");
    require("dotenv").config();

    const { McpServer } = require("@modelcontextprotocol/sdk/server/mcp.js");
    const { StreamableHTTPServerTransport } = require("@modelcontextprotocol/sdk/server/streamableHttp.js");

    const app = express();
    app.use(cors());
    app.use(express.json({ limit: "2mb" }));

    // MCP server
    const mcpServer = new McpServer({
    name: "my-mcp-server",
    version: "1.0.0",
    });

    // Tools

    require("./tools/orders")(mcpServer);
     require("./tools/users")(mcpServer);

    // ✅ MCP endpoint pour n8n (HTTP Streamable)
    app.post("/mcp", async (req, res) => {
    try {
        const transport = new StreamableHTTPServerTransport(req, res);
        await mcpServer.connect(transport);
        await transport.handleRequest(req, res,req.body);
    } catch (error) {
        console.error("❌ MCP error:", error);
        if (!res.headersSent) res.status(500).json({ error: error.message });
    }
    });

    // Health (utile)
    app.get("/health", (_req, res) => res.json({ ok: true }));


//Connexion MongoDB
// Connexion à la base données
mongoose.connect(process.env.MONGO_URL)
.then(() => {console.log("DataBase Successfully Connected");})
.catch(err => { console.log("Unable to connect to database", err);
process.exit(); });

    app.listen(3000, () => {
    console.log("🚀 MCP server prêt: http://localhost:3000");
    console.log("➡️ MCP endpoint (n8n HTTP Streamable): http://localhost:3000/mcp");
    console.log("➡️ Health: http://localhost:3000/health");
    });
