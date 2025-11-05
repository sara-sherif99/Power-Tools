const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const fetch = require("node-fetch");


const key = crypto.createHash("sha256").update("my-secret-key").digest();
const algorithm = "aes-256-cbc";
const filePath = path.join(__dirname, "../Connection/Connections.json");

function loadConnections() {
  if (!fs.existsSync(filePath)) return [];
  var connectionFile = fs.readFileSync(filePath, "utf-8");
  if (connectionFile != null && connectionFile != "") {
    const data = JSON.parse(connectionFile);
    return data.map(c => ({ ...c, password: decrypt(c.password) }));
  }
  else
    return [];
}

function saveConnections(connections) {
  const encrypted = connections.map(c => ({ ...c, password: encrypt(c.password) }));

  fs.writeFileSync(filePath, JSON.stringify(encrypted, null, 2));
}

function getSelectedConnection(connections) {
  const index = connections.findIndex(c => c.selectConnection === true);
  if (index !== -1)
    return connections[index];
  else
    return null;
}

//#region Helper Functions
function encrypt(text) {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(algorithm, key, iv);
  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");
  return iv.toString("hex") + ":" + encrypted;
}
function decrypt(data) {
  try {
    const [ivHex, encrypted] = data.split(":");
    const iv = Buffer.from(ivHex, "hex");
    const decipher = crypto.createDecipheriv(algorithm, key, iv);
    let decrypted = decipher.update(encrypted, "hex", "utf8");
    decrypted += decipher.final("utf8");
    return decrypted;
  } catch {
    return "";
  }
}
function testOnlineConnection(connection) {
}
//#endregion
module.exports = { loadConnections, saveConnections, getSelectedConnection};
