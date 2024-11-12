#!/usr/bin/env node

/**
 * Smart Legal Contract retriever
 *
 * usage: ./slc-retriever.js <DEAL_DATA_ADDRESS> <OUT_FOLDER_PATH> <PORT>
 * usageJS: const { slcRetriever } = require("./slc-retriever.js"); // ...
 */

async function slcRetriever(DEAL_DATA_ADDRESS, OUT_FOLDER_PATH, PORT) {
  // Import(s)
  const fs = require("fs");
  const path = require("path");
  const { view } = require("./file-viewer");
  const { linkRemover } = require("./data-link-remover");
  const { linksExtractor } = require("./template-links-extractor");

  if (!DEAL_DATA_ADDRESS || !OUT_FOLDER_PATH) throw new Error(`InvalidArgs`);

  // Create output folder and subfolders
  fs.mkdirSync(path.join(OUT_FOLDER_PATH), { recursive: true });
  fs.mkdirSync(path.join(OUT_FOLDER_PATH, "text"), { recursive: true });
  fs.mkdirSync(path.join(OUT_FOLDER_PATH, "model"), { recursive: true });

  console.log(`PATH: ${OUT_FOLDER_PATH}`);

  // Get data-addressed.json and extract template addr
  await view(DEAL_DATA_ADDRESS, `${OUT_FOLDER_PATH}/data-addressed.json`, PORT);
  const dataAddressed = JSON.parse(fs.readFileSync(`${OUT_FOLDER_PATH}/data-addressed.json`).toString());
  const TEMPLATE_ADDRESS = dataAddressed.templateAddress;
  console.log(`Saved to: ${OUT_FOLDER_PATH}/data-addressed.json`);

  // Derive data.json and remove data-addressed.json file
  await linkRemover(`${OUT_FOLDER_PATH}/data-addressed.json`, `${OUT_FOLDER_PATH}/data.json`);
  fs.unlinkSync(`${OUT_FOLDER_PATH}/data-addressed.json`);
  console.log(`Saved to: ${OUT_FOLDER_PATH}/data.json`);

  // Get grammar.tem.md
  await view(TEMPLATE_ADDRESS, `${OUT_FOLDER_PATH}/text/grammar.tem.md`, PORT);
  console.log(`Saved to: ${OUT_FOLDER_PATH}/text/grammar.tem.md`);

  // Extract cto addr and then logic addr
  const ADDRESSES = await linksExtractor(`${OUT_FOLDER_PATH}/text/grammar.tem.md`);
  const CTO_ADDRESS = ADDRESSES[1];
  const LOGIC_ADDRESS = ADDRESSES[0];

  // Get model.cto
  await view(CTO_ADDRESS, `${OUT_FOLDER_PATH}/model/model.cto`, PORT);
  console.log(`Saved to: ${OUT_FOLDER_PATH}/model/model.cto`);

  // Create package.json
  const pkgJson = {
    name: "wayleave",
    displayName: "Wayleave",
    version: "0.1.0",
    description:
      "This is the structure of an example wayleave agreement with a single and currently non-functional termination clause.",
    author: "Digital Catapult",
    license: "Apache-2.0",
    accordproject: { template: "clause", cicero: "^0.24.0" },
    devDependencies: {},
    scripts: { test: `echo "Error: no test specified" && exit 1` },
    keywords: ["clause", "period", "acceptance", "notice", "rejecting"],
  };
  fs.writeFileSync(`${OUT_FOLDER_PATH}/package.json`, JSON.stringify(pkgJson, null, 2));
  console.log(`Saved to: ${OUT_FOLDER_PATH}/package.json`);

  // Display inside the output log the logic addr
  console.log(`LOGIC: ${LOGIC_ADDRESS}`);

  console.log("DONE");

  return LOGIC_ADDRESS;
}

module.exports = { slcRetriever }

if (!module.parent) {
  // Set default values
  const DEAL_DATA_ADDRESS_DEFAULT = `0x${"0".repeat(40)}`;
  const OUT_FOLDER_PATH_DEFAULT = `/tmp/template-${require("crypto").randomUUID().substring(0, 13)}`;

  // Get command-line arguments or default values
  const args = process.argv.slice(2);
  const DEAL_DATA_ADDRESS = args.length ? args[0] : DEAL_DATA_ADDRESS_DEFAULT;
  const OUT_FOLDER_PATH = args.length > 1 ? args[1] : OUT_FOLDER_PATH_DEFAULT;
  const PORT = args.length > 2 ? args[2] : 8545;

  slcRetriever(DEAL_DATA_ADDRESS, OUT_FOLDER_PATH, PORT);
}
