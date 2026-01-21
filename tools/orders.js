const { z } = require("zod");
const User = require("../models/User");
const Order = require("../models/Order");

module.exports = function registerOrderTools(mcpServer) {
  mcpServer.tool(
    "orders.create",
    "Créer une commande pour un utilisateur existant",
    {
      email: z.string().email().describe("Email de l'utilisateur"),
      product: z.string().min(1).describe("Nom du produit"),
      quantity: z.number().int().positive().describe("Quantité"),
    },
    async ({ email, product, quantity }) => {
      try {
        // 1) Vérifier l'utilisateur
        const user = await User.findOne({ email })
          .select("_id email")
          .lean();

        if (!user) {
          return {
            content: [
              {
                type: "text",
                text: JSON.stringify(
                  {
                    ok: false,
                    message: "User not found",
                    email,
                  },
                  null,
                  2
                ),
              },
            ],
          };
        }

        // 2) Créer la commande
        const order = await Order.create({
          userEmail: email,
          product,
          quantity,
          createdAt: new Date(),
        });

        // 3) Retour MCP valide
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(
                {
                  ok: true,
                  order: {
                    id: String(order._id),
                    userEmail: order.userEmail,
                    product: order.product,
                    quantity: order.quantity,
                    createdAt: order.createdAt,
                  },
                },
                null,
                2
              ),
            },
          ],
        };
      } catch (err) {
        // ⚠️ Toujours renvoyer un format MCP valide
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
};
