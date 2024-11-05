#!/usr/bin/env node

/**
 * Generates a PDF file from the template folder provided
 *
 * usage: ./slc-viewer-pdf.js <IN_PATH_OPT> <OUT_NAME_OPT>
 */

const Transform = require("@accordproject/markdown-transform");
const { Template, Clause } = require("@accordproject/cicero-core");
const fs = require("fs");
const path = require("path");

const pdfMake = require("pdfmake/build/pdfmake");
const pdfFonts = require("pdfmake/build/vfs_fonts");
const { JSDOM } = require("jsdom");
const { window } = new JSDOM("");
const htmlToPdfMake = require("html-to-pdfmake");

pdfMake.vfs = pdfFonts.pdfMake.vfs;

const args = process.argv.slice(2);
const INPUT_PATH = args.length ? args[0] : "./template";
const OUTPUT_NAME = args.length > 1 ? args[1] : "sample.pdf";

const getPath = (n) => n.includes("/") ? n : path.join(INPUT_PATH, "./text", n);

const pathFull = getPath(OUTPUT_NAME);

async function viewerPdf() {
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

  // fs.writeFileSync(pathFull, html);

  const pdfMakeHtml = htmlToPdfMake(html, { window });

  const docDefinition = {
    // pageOrientation: "landscape",
    content: [pdfMakeHtml],
    styles: {
      "html-h1": { color: "#003366", background: "white" }
    }
  };

  const pdfDocGenerator = pdfMake.createPdf(docDefinition);

  pdfDocGenerator.getBuffer((bfr) => fs.writeFileSync(pathFull, bfr));

  console.log(`Done. Saved in: ${getPath(OUTPUT_NAME)}`);
}

viewerPdf();

/*
FOLDER_PATH_DEFAULT="./template";
FOLDER_PATH=${1:-$FOLDER_PATH_DEFAULT};

if [ ! -f ${FOLDER_PATH} ]; then echo Error404FileOrFolder; exit 1; fi;
if [ ! -f ${FOLDER_PATH}/package.json ]; then echo Error404FileOrFolder; exit 1; fi;
if [ ! -f ${FOLDER_PATH}/data.json ]; then echo Error404FileOrFolder; exit 1; fi;
if [ ! -f ${FOLDER_PATH}/model/model.cto ]; then echo Error404FileOrFolder; exit 1; fi;
if [ ! -f ${FOLDER_PATH}/text/grammar.tem.md ]; then echo Error404FileOrFolder; exit 1; fi;

./node_modules/.bin/cicero draft --template ${FOLDER_PATH} --data ${FOLDER_PATH}/data.json --output ${FOLDER_PATH}/text/sample.md > /dev/null;

./node_modules/.bin/markus transform --model ${FOLDER_PATH}/model/model.cto --input ${FOLDER_PATH}/text/sample.md --from markdown --output ${FOLDER_PATH}/text/sample.html --to html;

./node_modules/.bin/html-export-pdf-cli -i ${FOLDER_PATH}/text/sample.html -o ${FOLDER_PATH}/text/sample.pdf;

echo ${FOLDER_PATH}/text/sample.pdf;
*/
