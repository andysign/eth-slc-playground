/**
 * Get token URI and, based on that, get the grammar and the cto.
 *
 * usageJS: import { getDocuments } from "./get-docs-by-id"; // ...
 */

import { ethers } from "ethers";
import * as fs from "fs";
import * as path from "path";
import * as crypto from "crypto";
import { ipfsGet } from "./ipfs-utils";

export async function getDocuments(ADDRESS, ID, OUT_GRAMMAR, OUT_CTO) {
  if (!ADDRESS || ID == undefined || !OUT_GRAMMAR || !OUT_CTO) throw new Error(`InvalidArgs`);

  const URL = `http://localhost:${process.env.NODE_PORT || 8545}`;
  const PATH_TMP = `/tmp/meta-${crypto.randomUUID().substring(0, 13)}.json`;
  const NAME = "DocumentStore";

  let artifact = null;
  try {
    artifact = await import(`../assets/${NAME}.json`);
  } catch (error) {
    console.error("Error reading contract artifact:", error.message);
    throw new Error("Error reading contract artifact: " + error.message);
  }

  const { abi, bytecode } = artifact;
  const provider = new ethers.JsonRpcProvider(URL);
  const signer = await provider.getSigner();
  const DocumentStore = new ethers.ContractFactory(abi, bytecode, signer);

  let documentStore, tokenURI, cid;
  try {
    documentStore = await DocumentStore.attach(ADDRESS);
    tokenURI = await documentStore.tokenURI(ID);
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
    await fs.promises.unlink(path.resolve(pathMeta), { force: true });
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
