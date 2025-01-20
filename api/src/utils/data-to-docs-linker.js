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
    throw new Error("ERROR:InputFileDoesNotExist");
  }
  let dataStr;
  try {
    dataStr = fs.readFileSync(path.resolve(INPUT_NAME), "utf8");
  } catch (e) {
    console.log("Error reading file:", e.message);
    throw new Error("Error reading file:", e.message);
  }

  let data;
  try {
    data = JSON.parse(dataStr);
  } catch (e) {
    console.log("Error parse data obj:", e.message);
    throw new Error("Error parse data obj:", e.message);
  }

  data["grammarAndCtoAddress"] = GRAMMAR_N_CTO_ADDR;
  try {
    fs.writeFileSync(path.resolve(OUTPUT_NAME), `${JSON.stringify(data, "", "  ")}\n`);

    return OUTPUT_NAME;
  } catch (error) {
    console.log("Error writing file:", error.message);
    throw new Error("Error writing file:", error.message);
  }
}
