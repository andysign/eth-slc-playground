#!/usr/bin/env node

/**
 * Generates a PDF file from the template folder provided
 *
 * usage: ./slc-viewer.js <IN_PATH_OPT> <OUT_NAME_OPT>
 * usageJS: const { viewerPdf } = require("./slc-viewer.js"); // ...
 */

async function viewerPdf(INPUT_PATH, OUTPUT_NAME) {
  const fs = require("fs");
  const path = require("path");

  const Transform = require("@accordproject/markdown-transform");
  const { Template, Clause } = require("@accordproject/cicero-core");

  const pdfMake = require("pdfmake/build/pdfmake");
  const pdfFonts = require("pdfmake/build/vfs_fonts");
  const { JSDOM } = require("jsdom");
  const { window } = new JSDOM("");
  const htmlToPdfMake = require("html-to-pdfmake");

  pdfMake.vfs = pdfFonts.pdfMake.vfs;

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
  for (const f of l) if (!fs.existsSync(path.join(INPUT_PATH, f))) {
    console.error(`File not found: ${f}`);
    process.exit(1);
  }

  const template = await Template.fromDirectory(INPUT_PATH);
  const clause = new Clause(template);

  const dataStr = fs.readFileSync(path.join(INPUT_PATH, "data.json"));
  clause.setData(JSON.parse(dataStr.toString())); // console.log( { data } );

  const html = await Transform.transform(clause.draft(), "markdown", ["html"]); // fs.writeFileSync(pathFull, html);

  const pdfMakeHtml = htmlToPdfMake(html, { window });

  const docDefinition = { // pageOrientation: "landscape",
    content: [pdfMakeHtml],
    styles: { "html-h1": { color: "#003366", background: "white" } }
  };

  const pdfDocGenerator = pdfMake.createPdf(docDefinition);

  pdfDocGenerator.getBuffer((bfr) => fs.writeFileSync(pathFull, bfr));

  console.log(`Done. Saved in: ${getPath(OUTPUT_NAME)}`);

  return OUTPUT_NAME;
}

module.exports = { viewerPdf }

if (!module.parent) {
  // Get command-line arguments (or default values if not provided)
  const args = process.argv.slice(2);
  const INPUT_PATH = args.length ? args[0] : "./template";
  const OUTPUT_NAME = args.length > 1 ? args[1] : "sample.pdf";

  viewerPdf(INPUT_PATH, OUTPUT_NAME);
}
