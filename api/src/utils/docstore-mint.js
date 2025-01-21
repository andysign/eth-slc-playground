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

  cid = await ipfsAddCopyPin(PATH_GRAMMAR);
  metadata.custom_fields.grammar_tem_md = cid;

  cid = await ipfsAddCopyPin(PATH_CTO);
  metadata.custom_fields.model_cto = cid;

  fs.writeFileSync(PATH_TMP, JSON.stringify(metadata, "", "  "));
  cid = await ipfsAddCopyPin(PATH_TMP);
  fs.unlinkSync(PATH_TMP);

  return await mintToken(NAME, ADDRESS, cid);
}
