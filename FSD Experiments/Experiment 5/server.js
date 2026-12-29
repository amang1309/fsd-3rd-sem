const http = require("http");

const PORT = 3000;

// Sample data (server chalne tak memory mein rahega)
let items = [
  { id: 1, name: "Notebook" },
  { id: 2, name: "Pen" }
];
let nextId = 3;

// Helper: Request body (JSON) ko read karne ke liye
function getRequestBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk.toString();
    });

    req.on("end", () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch (err) {
        reject(new Error("Invalid JSON body"));
      }
    });

    req.on("error", reject);
  });
}

// Helper: JSON response bhejne ke liye
function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { "Content-Type": "application/json" });
  res.end(JSON.stringify(payload, null, 2));
}

const server = http.createServer(async (req, res) => {
  const { method, url } = req;

  // URL se path aur id nikaalein (e.g., /items/1 -> ["items", "1"])
  const cleanUrl = url.split("?")[0];
  const parts = cleanUrl.split("/").filter(Boolean);

  // Sirf /items ya /items/:id handle karein
  if (parts[0] !== "items") {
    return sendJson(res, 404, {
      message: "Use /items or /items/:id with GET, POST, PUT, or DELETE"
    });
  }

  const id = parts[1] ? Number(parts[1]) : null;

  try {
    // 1. GET -> Saare items ya ek specific item laana
    if (method === "GET") {
      if (id !== null) {
        const item = items.find((i) => i.id === id);
        if (!item) {
          return sendJson(res, 404, { error: "Item not found" });
        }
        return sendJson(res, 200, { message: "Item fetched", data: item });
      }

      return sendJson(res, 200, { message: "All items fetched", data: items });
    }

    // 2. POST -> Naya item create karna
    if (method === "POST") {
      const body = await getRequestBody(req);
      if (!body.name) {
        return sendJson(res, 400, { error: "'name' is required in JSON body" });
      }

      const newItem = {
        id: nextId++,
        name: body.name
      };
      items.push(newItem);

      return sendJson(res, 201, { message: "Item created", data: newItem });
    }

    // 3. PUT -> Existing item ko update karna (/items/:id)
    if (method === "PUT") {
      if (id === null) {
        return sendJson(res, 400, { error: "Provide an ID in URL like /items/1" });
      }

      const item = items.find((i) => i.id === id);
      if (!item) {
        return sendJson(res, 404, { error: "Item not found" });
      }

      const body = await getRequestBody(req);
      if (!body.name) {
        return sendJson(res, 400, { error: "'name' is required in JSON body" });
      }

      item.name = body.name;
      return sendJson(res, 200, { message: "Item updated", data: item });
    }

    // 4. DELETE -> Item ko hatana (/items/:id)
    if (method === "DELETE") {
      if (id === null) {
        return sendJson(res, 400, { error: "Provide an ID in URL like /items/1" });
      }

      const index = items.findIndex((i) => i.id === id);
      if (index === -1) {
        return sendJson(res, 404, { error: "Item not found" });
      }

      const deleted = items.splice(index, 1)[0];
      return sendJson(res, 200, { message: "Item deleted", data: deleted });
    }

    // Agar koi aur HTTP method aaye
    return sendJson(res, 405, { error: `Method ${method} not allowed` });
  } catch (err) {
    return sendJson(res, 400, { error: err.message });
  }
});

server.listen(PORT, () => {
  console.log(`Node server running at http://localhost:${PORT}`);
});
