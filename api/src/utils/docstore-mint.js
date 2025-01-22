/**
 * Mints a brand new non-transferable NFT to represent the document store.
 *
 * usageJS: import { mintDocStore } from "./docstore-mint"; // ...
 */

import * as fs from "fs";
import * as crypto from "crypto";
import { ipfsAddCopyPin } from "./ipfs-utils";
import { mintToken } from "./factory-utils";

export async function mintDocStore(ADDRESS, PATH_GRAMMAR, PATH_CTO) {
  if (!ADDRESS || !PATH_GRAMMAR || !PATH_CTO) throw new Error(`InvalidArgs`);

  const NAME = "DocumentStore";
  const PATH_TMP = `/tmp/meta-${crypto.randomUUID().substring(0, 13)}.json`;

  const metadata = {
    custom_fields: { grammar_tem_md: null, model_cto: null },
    name: "Docs",
    description: "NFT containing links to two SLC files, grammar.tem.md and model.cto",
    file_url: "javascript:undefined",
  }

  let cid = null;

  const grammar = await fs.readFileSync(PATH_GRAMMAR, "utf8");
  cid = await ipfsAddCopyPin(grammar);
  metadata.custom_fields.grammar_tem_md = cid;

  const cto = await fs.readFileSync(PATH_CTO, "utf8");
  cid = await ipfsAddCopyPin(cto);
  metadata.custom_fields.model_cto = cid;

  const tmp = JSON.stringify(metadata, "", "  ");
  cid = await ipfsAddCopyPin(tmp);
  // fs.unlinkSync(PATH_TMP);

  const token = await mintToken(NAME, ADDRESS, cid);

  return token;
}
