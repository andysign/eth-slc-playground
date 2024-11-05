#!/usr/bin/env node

/**
 * Generates a HTML file from the template folder provided
 *
 * usage: ./slc-viewer-html.js <IN_PATH_OPT> <OUT_NAME_OPT>
 */

const Transform = require("@accordproject/markdown-transform");
const { Template, Clause } = require("@accordproject/cicero-core");
const fs = require("fs");
const path = require("path");

const args = process.argv.slice(2);
const INPUT_PATH = args.length ? args[0] : "./template";
const OUTPUT_NAME = args.length > 1 ? args[1] : "sample.html";

const getPath = (n) => n.includes("/") ? n : path.join(INPUT_PATH, "./text", n);

const pathFull = getPath(OUTPUT_NAME);

async function viewerHtml() {
  const l = [ "package.json", "data.json", "model/model.cto", "text/grammar.tem.md" ];
  for (const f of l) if (!fs.existsSync(path.join(INPUT_PATH, f))) {
    console.error(`File not found: ${f}`);
    process.exit(1);
  }

  const template = await Template.fromDirectory(INPUT_PATH);
  const clause = new Clause(template);

  const dataStr = fs.readFileSync(path.join(INPUT_PATH, "data.json"));
  clause.setData(JSON.parse(dataStr.toString())); // console.log( { data } );

  const html = await Transform.transform(clause.draft(), "markdown", ["html"]);

  fs.writeFileSync(pathFull, html);

  console.log(`Done. Saved in: ${pathFull}`);
}

viewerHtml();
