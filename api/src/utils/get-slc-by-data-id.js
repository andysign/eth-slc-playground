/**
 * Get the data, read it, get docs link (grammar and CTO), get the actual docs and create the package json
 *
 * usageJS: import { getSlcByDataId } from "./get-slc-by-data-id"; // ...
 */

import * as fs from "fs";
import * as path from "path";
import { getData } from "./get-data-by-id";
import { getDocuments } from "./get-docs-by-id";
import { getPackageJson } from './get-package-json';
import { createDeps } from './get-cto-external-deps';

export async function getSlcByDataId(ADDRESS, ID) {
  if (!ADDRESS || ID == undefined) throw new Error(`InvalidArgs`);

  const pathSlcOut = `/tmp/template-${crypto.randomUUID().substring(0, 13)}`;
  
  const dataPath = `${pathSlcOut}/data.json`;
  const grammarPath = `${pathSlcOut}/text/grammar.tem.md`;
  const modelPath = `${pathSlcOut}/model/model.cto`;

  if (!fs.existsSync(pathSlcOut)) {
    fs.mkdirSync(`${pathSlcOut}/`, { recursive: true });
    fs.mkdirSync(path.dirname(grammarPath), { recursive: true });
    fs.mkdirSync(path.dirname(modelPath), { recursive: true });
  }
  
  let dataWithAddress;
  try {
    dataWithAddress = await getData(ADDRESS, ID);
  } catch (error) {
    console.log("Error executing getData:", JSON.stringify(error));
    throw new Error("Error executing getData: " + JSON.stringify(error));
  }

  let data, link, dataStr;
  try {
    data = JSON.parse(dataWithAddress);
    link = data.grammarAndCtoAddress;
    delete data.grammarAndCtoAddress;
    dataStr = `${JSON.stringify(data, null, "  ")}\n`;
    fs.writeFileSync(dataPath, dataStr);
  } catch (error) {
    console.log("Error executing unlinkData:", JSON.stringify(error));
    throw new Error("Error executing unlinkData: " + JSON.stringify(error));
  }

  let grammar, model;
  try {
    const [ addr, id ] = link.split("/");
    [ grammar, model ] = await getDocuments(addr, id);
    fs.writeFileSync(grammarPath, grammar);
    fs.writeFileSync(modelPath, model);
  } catch (error) {
    console.log("Error executing getDocuments:", JSON.stringify(error));
    throw new Error("Error executing getDocuments: " + JSON.stringify(error));
  }

  try {
    await createDeps(pathSlcOut);
  } catch (error) {
    console.log("Error executing getDocuments:", JSON.stringify(error));
    throw new Error("Error executing getDocuments: " + JSON.stringify(error));
  }

  try {
    await getPackageJson(pathSlcOut);
  } catch (error) {
    console.log("Error executing getPackageJson:", JSON.stringify(error));
    throw new Error("Error executing getPackageJson: " + JSON.stringify(error));
  }

  return pathSlcOut;
}
