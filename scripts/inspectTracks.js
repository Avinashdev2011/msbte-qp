import fs from "fs";

const raw = fs.readFileSync("src/data/tracksData.json", "utf-8");
const tracks = JSON.parse(raw);

console.log("Total tracks in tracksData.json:", tracks.length);
console.log("Sample track 0:", JSON.stringify(tracks[0], null, 2));
console.log("Sample track 1:", JSON.stringify(tracks[1], null, 2));

const urlTypes = {};
tracks.forEach(t => {
  if (!t.url) return;
  if (t.url.includes("firebasestorage")) urlTypes["firebasestorage"] = (urlTypes["firebasestorage"] || 0) + 1;
  else if (t.url.startsWith("http")) {
    const domain = new URL(t.url).hostname;
    urlTypes[domain] = (urlTypes[domain] || 0) + 1;
  } else {
    urlTypes["local/other"] = (urlTypes["local/other"] || 0) + 1;
  }
});

console.log("URL types distribution:", urlTypes);
