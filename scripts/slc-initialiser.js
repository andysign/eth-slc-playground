#!/usr/bin/env node

/**
 * Smart Legal Contract initialiser
 *
 * usage: ./slc-initialiser.js <CTO_IN> <TEMPLATE_IN> <TEMPLATE_OUT> <DATA_IN> <DATA_OUT> <PORT>
 * usageJS: const { slcInitialiser } = require('./slc-initialiser'); // ...
 */

async function slcInitialiser(CTO_IN, TEMPLATE_IN, TEMPLATE_OUT, DATA_IN, DATA_OUT, PORT) {
  // Import(s)
  const fs = require("fs");

  const { deployLogic } = require("./logic-integrator");
  const { deployFile } = require("./file-saver.js");
  const { linkerLogicAndCto } = require("./template-to-logic-n-cto-linker");
  const { linkerData } = require("./data-to-template-linker");

  if (!CTO_IN || !TEMPLATE_IN || !TEMPLATE_OUT || !DATA_IN || !DATA_OUT || !PORT) throw new Error(`InvalidArgs`);

  // Check if CTO file exists; exit with error message if not
  // if (!fs.existsSync(CTO_IN)) {
  //   console.error("CtoNotFound");
  //   process.exit(1);
  // }
  // Check if TEMPLATE_IN file exists; exit with error message if not
  // if (!fs.existsSync(TEMPLATE_IN)) {
  //   console.error("TemplateNotFound");
  //   process.exit(1);
  // }
  // Check if DATA_IN file exists; exit with error message if not
  // if (!fs.existsSync(DATA_IN)) {
  //   console.error("DataJsonNotFound");
  //   process.exit(1);
  // }

  const filePaths = [CTO_IN, TEMPLATE_IN, DATA_IN];
  filePaths.forEach((f) => {
    if (!fs.existsSync(f)) {
      console.error(`Missing file: ${f}`);
      process.exit(1);
    }
  });

  const LOGIC_ADDRESS = await deployLogic(PORT);
  console.log(`LOGIC: ${LOGIC_ADDRESS}`);

  // Get data types from CTO file
  const CTO_ADDRESS = await deployFile(CTO_IN, PORT);
  console.log(`CTO DATA TYPES: ${CTO_ADDRESS}`);

  // Integrate logic with template and save to TEMPLATE_OUT file
  await linkerLogicAndCto( LOGIC_ADDRESS, CTO_ADDRESS, TEMPLATE_IN, TEMPLATE_OUT);

  // Get address of generated template
  const TEMPLATE_ADDRESS = await deployFile(TEMPLATE_OUT, PORT);
  console.log(`TEMPLATE: ${TEMPLATE_ADDRESS}`);

  // Integrate data with template and save to DATA_OUT file
  await linkerData(TEMPLATE_ADDRESS, DATA_IN, DATA_OUT);

  // Get address of generated data
  const DEAL_DATA_ADDRESS = await deployFile(DATA_OUT, PORT);
  console.log(`DATA: ${DEAL_DATA_ADDRESS}`);

  return [LOGIC_ADDRESS, CTO_ADDRESS, TEMPLATE_ADDRESS, DEAL_DATA_ADDRESS];
}

module.exports = { slcInitialiser }

if (!module.parent) {
  // Define default parameters
  const CTO_IN_DEFAULT = "./template/model/model.cto";
  const TEMPLATE_IN_DEFAULT = "./template/text/grammar.tem.md.txt";
  const TEMPLATE_OUT_DEFAULT = "./template/text/grammar.tem.md";
  const DATA_IN_DEFAULT = "./template/data.json";
  const DATA_OUT_DEFAULT = "./template/data-addressed.json";

  // Get command-line arguments or default values
  const args = process.argv.slice(2);
  const CTO_IN = args.length ? args[0] : CTO_IN_DEFAULT;
  const TEMPLATE_IN = args.length > 1 ? args[1] : TEMPLATE_IN_DEFAULT;
  const TEMPLATE_OUT = args.length > 2 ? args[2] : TEMPLATE_OUT_DEFAULT;
  const DATA_IN = args.length > 3 ? args[3] : DATA_IN_DEFAULT;
  const DATA_OUT = args.length > 4 ? args[4] : DATA_OUT_DEFAULT;
  const PORT = args.length > 5 ? args[5] : 8545;

  slcInitialiser(CTO_IN, TEMPLATE_IN, TEMPLATE_OUT, DATA_IN, DATA_OUT, PORT);
}
