const { z } = require("zod");
const User = require("../models/User");

/**
 * MCP tools: users
 */
module.exports = function registerUserTools(server) {
  /**
   * Tool: users.findByEmail
   */
  server.tool(
  "users.findByEmail",
  "Trouver un utilisateur par son email",
  { email: z.string().email().describe("Email de l'utilisateur") },
  async ({ email }) => {
    try {
      const user = await User.findOne({ email }).select("_id name email").lean();

      if (!user) {
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({ ok: false, message: "User not found", email },null,2),
            },
          ],
        };
      }

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({ok: true,user: {
                  id: String(user._id),
                  name: user.name ?? "",
                  email: user.email ?? email,
                },
              },
              null,
              2
            ),
          },
        ],
      };
    } catch (err) {
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                ok: false,
                message: "Database error",
                error: err?.message || String(err),
              },
              null,
              2
            ),
          },
        ],
      };
    }
  }
);
server.tool(
  "users.create",
  "Créer un nouvel utilisateur",
  {
    name: z.string().min(2).describe("Nom de l'utilisateur"),
    email: z.string().email().describe("Email de l'utilisateur"),
  },
  async ({ name, email }) => {
    try {
      const exists = await User.findOne({ email }).select("_id").lean();

      if (exists) {
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(
                { ok: false, message: "User already exists", email },
                null,
                2
              ),
            },
          ],
        };
      }

      const user = await User.create({ name, email });

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                ok: true,
                user: {
                  id: String(user._id),
                  name: user.name ?? "",
                  email: user.email ?? email,
                },
              },
              null,
              2
            ),
          },
        ],
      };
    } catch (err) {
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              { ok: false, message: "Database error", error: err?.message || String(err) },
              null,
              2
            ),
          },
        ],
      };
    }
  }
);

}