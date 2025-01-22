/**
 * Creates links between the data and the documents
 * Remove links between the data and the documents
 *
 * usageJS: import { linkData, unlinkData } from "./binding-utils"; // ...
 */

import * as fs from "fs";
import * as path from "path";

export async function linkData(GRAMMAR_N_CTO_ADDR, DATA) {
  if (!GRAMMAR_N_CTO_ADDR || !DATA) throw new Error(`InvalidArgs`);

  if (!fs.existsSync(path.resolve(DATA))) {
    console.log("ERROR:InputFileDoesNotExist");
    throw new Error("ERROR:InputFileDoesNotExist");
  }
  let dataStr;
  try {
    dataStr = fs.readFileSync(path.resolve(DATA), "utf8");
  } catch (e) {
    console.log("Error reading file: " + e);
    throw new Error("Error reading file: " + e);
  }

  let data;
  try {
    data = JSON.parse(dataStr);
  } catch (e) {
    console.log("Error parse data obj: " + e);
    throw new Error("Error parse data obj: " + e);
  }

  data["grammarAndCtoAddress"] = GRAMMAR_N_CTO_ADDR;

  const output = `${JSON.stringify(data, "", "  ")}\n`;

  return output;
}

export async function unlinkData(INPUT, SLC_FOLDER_PATH) {
  const getPath = (n) => {
    return n.indexOf("/") > -1 ? n : path.join(process.cwd(), "template/", n);
  }

  if (!INPUT || !SLC_FOLDER_PATH) throw new Error(`InvalidArgs`);

  let data, cid;
  try {
    data = JSON.parse(INPUT);
    cid = data.grammarAndCtoAddress;
    delete data.grammarAndCtoAddress;
  } catch (e) {
    console.log("ErrorParseDataObj");
    throw new Error("ErrorParseDataObj");
  }

  const dataStr = `${JSON.stringify(data, null, "  ")}\n`;
  
  fs.writeFileSync(getPath(SLC_FOLDER_PATH), dataStr);

  return cid;
}
