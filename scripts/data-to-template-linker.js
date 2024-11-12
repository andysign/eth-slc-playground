#!/usr/bin/env node

/**
 * Data to template (aka template) linker.
 *
 * usage: ./template-to-logic-n-cto-linker.js <TEMPLATE_ADDRESS> <INPUT_NAME> <OUTPUT_NAME>
 * usageJS: const { linkerData } = require('./data-to-template-linker'); // ...
 */

async function linkerData(TEMPLATE_ADDRESS, INPUT_NAME, OUTPUT_NAME) {
  const fs = require('fs');
  const path = require('path');

  const getPath = (n) => {
    return n.indexOf("/") > -1 ? n : path.join(process.cwd(), "template/", n);
  }

  if (!TEMPLATE_ADDRESS || !INPUT_NAME || !OUTPUT_NAME) throw new Error(`InvalidArgs`);

  if (!fs.existsSync(getPath(INPUT_NAME))) {
    console.log("ERROR:InputFileDoesNotExist");
    process.exit(1);
  }
	let dataStr;
	try {
		dataStr = fs.readFileSync(getPath(INPUT_NAME), 'utf8');
	} catch (e) { process.exit(1); }

	let data;
	try {
		data = JSON.parse(dataStr);
	} catch (e) { process.exit(1); }

	data["templateAddress"] = TEMPLATE_ADDRESS;
  try {
    fs.writeFileSync(getPath(OUTPUT_NAME), JSON.stringify(data));

    return data;
  } catch (error) {
    console.log("Error writing file:", error.message);
    process.exit(1);
  }
}

module.exports = { linkerData }

if (!module.parent) {
  const ZERO = `0x${"0".repeat(40)}`;

  const args = process.argv.slice(2);
  const TEMPLATE_ADDRESS = args.length > 0 ? args[0] : ZERO;
  const INPUT_NAME = args.length > 1 ? args[1] : "data.json";
  const OUTPUT_NAME = args.length > 2 ? args[2] : "data-addressed.json";

  console.log("TEMPLATE_ADDRESS: ", TEMPLATE_ADDRESS);
  console.log("---");

  linkerData(TEMPLATE_ADDRESS, INPUT_NAME, OUTPUT_NAME).then(console.log);
}
