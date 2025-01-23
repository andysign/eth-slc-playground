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

export async function getSlcByDataId(ADDRESS, ID, OUTPUT_PATH) {
  if (!ADDRESS || ID == undefined || !OUTPUT_PATH) throw new Error(`InvalidArgs`);
  
  const dataPath = `${OUTPUT_PATH}/data.json`;
  const grammarPath = `${OUTPUT_PATH}/text/grammar.tem.md`;
  const modelPath = `${OUTPUT_PATH}/model/model.cto`;

  if (!fs.existsSync(OUTPUT_PATH)) {
    fs.mkdirSync(`${OUTPUT_PATH}/`, { recursive: true });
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

  let dataProcessed, link, dealData;
  try {
    dataProcessed = JSON.parse(dataWithAddress);
    link = dataProcessed.grammarAndCtoAddress;
    delete dataProcessed.grammarAndCtoAddress;
    dealData = `${JSON.stringify(dataProcessed, null, "  ")}\n`;
    fs.writeFileSync(dataPath, dealData);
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
    await createDeps(OUTPUT_PATH);
  } catch (error) {
    console.log("Error executing getDocuments:", JSON.stringify(error));
    throw new Error("Error executing getDocuments: " + JSON.stringify(error));
  }

  try {
    await getPackageJson(OUTPUT_PATH);
  } catch (error) {
    console.log("Error executing getPackageJson:", JSON.stringify(error));
    throw new Error("Error executing getPackageJson: " + JSON.stringify(error));
  }

  return true;
}
