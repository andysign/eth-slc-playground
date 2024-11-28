#!/usr/bin/env node

/**
 * Deal data templateAddress link remover.
 *
 * usage: ./data-link-remover.js <[INPUT_NAME]> <[OUTPUT_NAME]>
 * usageJS: const { linkRemover } = require('./data-link-remover'); // ...
 */

async function linkRemover(INPUT_NAME, OUTPUT_NAME) {
  const fs = require("fs");
  const path = require("path");

  const getPath = (n) => {
    return n.indexOf("/") > -1 ? n : path.join(process.cwd(), "template/", n);
  }

  if (!INPUT_NAME || !OUTPUT_NAME) throw new Error(`InvalidArgs`);

  if (!fs.existsSync(getPath(INPUT_NAME))) {
    console.log(getPath(INPUT_NAME));
    console.log("ERROR:InputFileDoesNotExist");
    process.exit(1);
  }

  let data;
  try {
    data = JSON.parse(fs.readFileSync(getPath(INPUT_NAME), "utf8"));
  } catch (e) { process.exit(1); }

  delete data.grammarAndCtoAddress;

  const dataStr = JSON.stringify(data, null, "  ");

  fs.writeFileSync(getPath(OUTPUT_NAME), dataStr + "\n");

  return OUTPUT_NAME;
}

module.exports = { linkRemover }

if (!module.parent) {
  const args = process.argv.slice(2);
  const INPUT_NAME = args.length ? args[0] : "data-addressed.json";
  const OUTPUT_NAME = args.length > 1 ? args[1] : "data.json";

  linkRemover(INPUT_NAME, OUTPUT_NAME).then(p=>console.log(`Data addressed saved to path ${p}`));
}
