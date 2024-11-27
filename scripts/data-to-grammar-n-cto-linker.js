#!/usr/bin/env node

/**
 * Data to rest linker.
 *
 * usage: data-to-grammar-n-cto-linker.js <GRAMMAR_N_CTO_ADDR> <INPUT_NAME> <OUTPUT_NAME>
 * usageJS: const { linkerData } = require('./data-to-grammar-n-cto-linker.js'); // ...
 */

async function linkerData(GRAMMAR_N_CTO_ADDR, INPUT_NAME, OUTPUT_NAME) {
  const fs = require('fs');
  const path = require('path');

  if (!GRAMMAR_N_CTO_ADDR || !INPUT_NAME || !OUTPUT_NAME) throw new Error(`InvalidArgs`);

  if (!fs.existsSync(path.resolve(INPUT_NAME))) {
    console.log("ERROR:InputFileDoesNotExist");
    process.exit(1);
  }
	let dataStr;
	try {
		dataStr = fs.readFileSync(path.resolve(INPUT_NAME), 'utf8');
	} catch (e) { process.exit(1); }

	let data;
	try {
		data = JSON.parse(dataStr);
	} catch (e) { process.exit(1); }

	data["grammarAndCtoAddress"] = GRAMMAR_N_CTO_ADDR;
  try {
    fs.writeFileSync(path.resolve(OUTPUT_NAME), `${JSON.stringify(data, "", "  ")}\n`);

    return OUTPUT_NAME;
  } catch (error) {
    console.log("Error writing file:", error.message);
    process.exit(1);
  }
}

module.exports = { linkerData }

if (!module.parent) {
  const ZERO = `0x${"0".repeat(40)}`;

  const args = process.argv.slice(2);

  const GRAMMAR_N_CTO_ADDR = args.length > 0 ? args[0] : ZERO + "/0";
  const INPUT_NAME = args.length > 1 ? args[1] : "./template/data.json";
  const OUTPUT_NAME = args.length > 2 ? args[2] : "./template/data-addressed.json";

  linkerData(GRAMMAR_N_CTO_ADDR, INPUT_NAME, OUTPUT_NAME).then(p=>console.log(`Outputted to ${p}`));
}
