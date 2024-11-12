#!/usr/bin/env node

/**
 * Grammar addresses extractor.
 *
 * usage: ./data-link-remover.js [IN_PATH] [OUT_PATH]
 * usageJS: const { linksExtractor } = require('./data-link-remover'); // ...
 */

async function linksExtractor(NAME) {
  const fs = require("fs");
  const path = require("path");

  const getPath = (n) => {
    return n.indexOf("/") > -1 ? n : path.join(process.cwd(), "text/", n);
  }

  if (!NAME) throw new Error(`InvalidArgs`);

  if (!fs.existsSync(getPath(NAME))) {
    console.log(getPath(NAME));
    console.log("ERROR:InputFileDoesNotExist");
    process.exit(1);
  }

  let content;
  try {
    content = fs.readFileSync(getPath(NAME), "utf8");
  } catch (e) { process.exit(1); }

  const [logicAddress, ctoAddress] = content.split("\n")
    .pop().replace(/<!--|-->/g, "").trim().split(",")
    .map(p => p.replace(/LOGIC:|CTO:/g, "").trim());

  return [logicAddress, ctoAddress];
}

module.exports = { linksExtractor }

if (!module.parent) {
  const args = process.argv.slice(2);
  const NAME = args.length > 0 ? args[0] : "grammar.tem.md";

  linksExtractor(NAME).then(o => console.log(o.join(",")));
}
