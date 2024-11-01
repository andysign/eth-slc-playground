#!/usr/bin/env node

/**
 * template to logic AND CTO linker.
 *
 * usage: ./template-to-logic-n-cto-linker.js <LOGIC_ADDR> <CTO_ADDR> <IN> <OUT>
 */

const fs = require("fs");
const path = require("path");

const ZERO = `0x${"0".repeat(40)}`;

const args = process.argv.slice(2);
const LOGIC_ADDRESS = args.length > 0 ? args[0] : ZERO;
const CTO_ADDRESS = args.length > 1 ? args[1] : ZERO;
const INPUT_NAME = args.length > 2 ? args[2] : "grammar.tem.md.txt";
const OUTPUT_NAME = args.length > 3 ? args[3] : "grammar.tem.md";

const getPath = (n) => {
  return n.indexOf("/") > -1 ? n : path.join(process.cwd(), "template/text", n);
}

console.log("LOGIC_ADDRESS: ", LOGIC_ADDRESS);
console.log("CTO_ADDRESS: ", CTO_ADDRESS);
console.log("---");
// console.log("INPUT_NAME: ", getPath(INPUT_NAME));
// console.log("OUTPUT_NAME: ", getPath(OUTPUT_NAME));

async function linker() {
  if (!fs.existsSync(getPath(INPUT_NAME))) {
    console.log("ERROR:InputFileDoesNotExist");
    process.exit(1);
  }
  let bfr;
  try {
    bfr = fs.readFileSync(getPath(INPUT_NAME));
  } catch (error) {
    console.error("Error reading the provided file:", error.message);
    process.exit(1);
  }

  const text = bfr.toString();
  const linkage = `\n<!-- LOGIC: ${LOGIC_ADDRESS}, CTO: ${CTO_ADDRESS} -->`;
  const textWithLinkage = text + linkage;

  try {
    fs.writeFileSync(getPath(OUTPUT_NAME), textWithLinkage);
    console.log(textWithLinkage);
  } catch (error) {
    console.log("Error writing file:", error.message);
    process.exit(1);
  }
}

linker();
