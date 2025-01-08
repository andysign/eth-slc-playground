#!/usr/bin/env node

/**
 * Generates a HTML file from the template folder provided
 *
 * usage: ./slc-viewer-html.js <IN_PATH_OPT> <OUT_NAME_OPT>
 * usageJS: const { viewerHtml } = require("./slc-viewer-html.js"); // ...
 */

async function viewerHtml(INPUT_PATH, OUTPUT_NAME) {
  const fs = require("fs");
  const path = require("path");

  const Transform = require("@accordproject/markdown-transform");
  const { Template, Clause } = require("@accordproject/cicero-core");

  const getPath = (n) => n.includes("/") ? n : require("path").join(INPUT_PATH, "./text", n);

  const pathFull = getPath(OUTPUT_NAME);

  if (!INPUT_PATH || !OUTPUT_NAME) throw new Error(`InvalidArgs`);

  const l = [
    "package.json", "data.json", "model/model.cto", "text/grammar.tem.md",
    "model/@models.accordproject.org.accordproject.contract.cto",
    "model/@models.accordproject.org.accordproject.runtime.cto",
    "model/@models.accordproject.org.money@0.2.0.cto",
    "model/@models.accordproject.org.time@0.2.0.cto",
  ];
  for await (const f of l) if (!fs.existsSync(path.join(INPUT_PATH, f))) {
    console.error(`File not found: ${f}`);
    process.exit(1);
  }

  const template = await Template.fromDirectory(INPUT_PATH);
  const clause = new Clause(template);

  const dataStr = fs.readFileSync(path.join(INPUT_PATH, "data.json"));
  clause.setData(await JSON.parse(dataStr.toString())); // console.log( { data } );

  const html = await Transform.transform(clause.draft(), "markdown", ["html"]);

  try {
    fs.writeFileSync(pathFull, html);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }

  return pathFull;
}

module.exports = { viewerHtml }

if (!module.parent) {
  // Get command-line arguments (or default values if not provided)
  const args = process.argv.slice(2);
  const INPUT_PATH = args.length ? args[0] : "./template";
  const OUTPUT_NAME = args.length > 1 ? args[1] : "sample.html";

  viewerHtml(INPUT_PATH, OUTPUT_NAME).then(console.log);
}
