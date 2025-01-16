/**
 * Data to rest linker.
 *
 * usageJS: import { linkData } from "./data-to-docs-linker"; // ...
 */

import * as fs from "fs";
import * as path from "path";

export async function linkData(GRAMMAR_N_CTO_ADDR, INPUT_NAME, OUTPUT_NAME) {
  if (!GRAMMAR_N_CTO_ADDR || !INPUT_NAME || !OUTPUT_NAME) throw new Error(`InvalidArgs`);

  if (!fs.existsSync(path.resolve(INPUT_NAME))) {
    console.log("ERROR:InputFileDoesNotExist");
    process.exit(1);
  }
  let dataStr;
  try {
    dataStr = fs.readFileSync(path.resolve(INPUT_NAME), "utf8");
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
