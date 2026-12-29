const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

// Helper function to read an HTML file using fs and send it
function serveHtmlFile(res, fileName) {
  const filePath = path.join(__dirname, "views", fileName);

  fs.readFile(filePath, "utf8", (err, htmlContent) => {
    if (err) {
      console.error("Error reading file:", err);
      return res.status(500).send("<h1>500 - Could not load page</h1>");
    }

    // Tell the browser this is HTML, then send the file contents
    res.setHeader("Content-Type", "text/html");
    return res.status(200).send(htmlContent);
  });
}

// Routes
app.get("/", (req, res) => {
  serveHtmlFile(res, "index.html");
});

app.get("/about", (req, res) => {
  serveHtmlFile(res, "about.html");
});

app.get("/contact", (req, res) => {
  serveHtmlFile(res, "contact.html");
});

// Optional: 404 page for any other route
app.use((req, res) => {
  res.status(404).send("<h1>404 - Page Not Found</h1>");
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
