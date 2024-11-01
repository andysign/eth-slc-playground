#!/usr/bin/env node

/**
 * Deal data templateAddress link remover.
 *
 * usage: ./data-link-remover.js [IN_PATH] [OUT_PATH]
 */

const fs = require("fs")
const path = require("path")

const args = process.argv.slice(2);
const INPUT_NAME = args.length > 0 ? args[0] : "data-addressed.json"
const OUTPUT_NAME = args.length > 1 ? args[1] : "data.json"

const getPath = (n) => {
  return n.indexOf("/") > -1 ? n : path.join(process.cwd(), "template/", n)
}

async function linkRemover() {
  if (!fs.existsSync(getPath(INPUT_NAME))) {
    console.log(getPath(INPUT_NAME));
    console.log("ERROR:InputFileDoesNotExist");
    process.exit(1);
  }

  let data;
  try {
    data = JSON.parse(fs.readFileSync(getPath(INPUT_NAME), "utf8"));
  } catch (e) { process.exit(1); }

  delete data.templateAddress;

  const dataStr = JSON.stringify(data, null, " ");

  fs.writeFileSync(getPath(OUTPUT_NAME), dataStr + "\n");
}

linkRemover();
