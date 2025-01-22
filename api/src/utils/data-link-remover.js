/**
 * Deal data templateAddress link remover.
 *
 * usageJS: import { linkRemover } from "./data-link-remover"; // ...
 */

import * as fs from "fs";
import * as path from "path";

export async function linkRemover(INPUT, SLC_FOLDER_PATH) {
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
