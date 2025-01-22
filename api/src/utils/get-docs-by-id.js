/**
 * Get token URI and, based on that, get the grammar and the cto.
 *
 * usageJS: import { getDocuments } from "./get-docs-by-id"; // ...
 */

import * as fs from "fs";
import * as path from "path";
import * as crypto from "crypto";
import { ipfsGet } from "./ipfs-utils";
import { getTokenURI } from "./factory-utils";

export async function getDocuments(ADDRESS, ID, OUT_GRAMMAR, OUT_CTO) {
  if (!ADDRESS || ID == undefined || !OUT_GRAMMAR || !OUT_CTO) throw new Error(`InvalidArgs`);

  const PATH_TMP = `/tmp/meta-${crypto.randomUUID().substring(0, 13)}.json`;
  const NAME = "DocumentStore";

  let tokenURI, cid;
  try {
    tokenURI = await getTokenURI(NAME, ADDRESS, ID);
    cid = tokenURI.replace("ipfs://", "");
  } catch (error) {
    console.log("ErrorCid:", error);
    throw new Error("ErrorCid: " + error);
  }

  let pathMeta = null;
  try {
    pathMeta = await ipfsGet(cid, PATH_TMP);
  } catch (error) {
    console.log("ErrorIpfsGetMetadata:", JSON.stringify(error));
    throw new Error("ErrorIpfsGetMetadata: " + JSON.stringify(error));
  }

  let metaRaw = null, meta = null;
  try {
    metaRaw = fs.readFileSync(path.resolve(pathMeta), "utf8");
    meta = await JSON.parse(metaRaw);
    // await fs.promises.unlink(path.resolve(pathMeta), { force: true });
  } catch (error) {
    console.log("ErrorRead:", JSON.stringify(error));
    throw new Error("ErrorRead: " + JSON.stringify(error));
  }

  const grammar_tem_md = meta?.custom_fields?.grammar_tem_md;
  const model_cto = meta?.custom_fields?.model_cto;

  if (!grammar_tem_md || !model_cto) {
    console.log("ErrGrammarOrCtoNotFound");
    throw new Error("ErrGrammarOrCtoNotFound");
  }

  let pathGrammar, pathCto;
  try {
    cid = grammar_tem_md;
    await fs.promises.mkdir(path.dirname(OUT_GRAMMAR), { recursive: true });
    pathGrammar = await ipfsGet(cid, OUT_GRAMMAR);
    cid  = model_cto;
    await fs.promises.mkdir(path.dirname(OUT_CTO), { recursive: true });
    pathCto  = await ipfsGet(cid, OUT_CTO);
  } catch (error) {
    console.log("ErrorIpfsGetDoc:", JSON.stringify(error));
    throw new Error("ErrorIpfsGetDoc:" + JSON.stringify(error));
  }

  return [pathGrammar, pathCto];
}
