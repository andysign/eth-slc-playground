<!-- START doctoc generated TOC please keep comment here to allow auto update -->
<!-- DON'T EDIT THIS SECTION, INSTEAD RE-RUN doctoc TO UPDATE -->
**Table of Contents**  *generated with [DocToc](https://github.com/thlorenz/doctoc)*

- [Ethereum Smart Legal Contracts Playground](#ethereum-smart-legal-contracts-playground)
  - [Preparation](#preparation)
    - [Dependencies](#dependencies)
    - [Development Tooling](#development-tooling)
    - [Install Packages](#install-packages)
    - [Compile the on-chain smart contracts](#compile-the-on-chain-smart-contracts)
    - [Starting the local Cluster](#starting-the-local-cluster)
  - [Running Tests](#running-tests)
    - [Running Tests with a local Geth Node](#running-tests-with-a-local-geth-node)
    - [Running Tests with the HardHat Node](#running-tests-with-the-hardhat-node)
    - [Running Tests with the Dockerised Cluster](#running-tests-with-the-dockerised-cluster)
  - [The Underlying AccordProject Component](#the-underlying-accordproject-component)
    - [Directory Structure](#directory-structure)
    - [Converting SLC files into PDFs](#converting-slc-files-into-pdfs)
  - [Designing the Document Storage and Deal Data Storage Contracts as NFTs](#designing-the-document-storage-and-deal-data-storage-contracts-as-nfts)
  - [Interacting With IPFS Manually](#interacting-with-ipfs-manually)
  - [Initialising and Interacting With the Two NFT Factories Manually](#initialising-and-interacting-with-the-two-nft-factories-manually)
  - [Initialising the SLC NFT System Automatically](#initialising-the-slc-nft-system-automatically)
  - [Link and Mint a Deal Data Object](#link-and-mint-a-deal-data-object)
  - [Retrieve a Particular SLC Automatically](#retrieve-a-particular-slc-automatically)
  - [Converting and Viewing a Particular SLC](#converting-and-viewing-a-particular-slc)

<!-- END doctoc generated TOC please keep comment here to allow auto update -->

# Ethereum Smart Legal Contracts Playground

This repository is meant to be a place where things like integration code related to **Smart Legal Contracts** ( **SLCs** ) can be placed. To start with, this will include a simple solo node based on **[Go Ethereum](https://geth.ethereum.org/downloads)** ( **`geth`** ), with a couple of **[HardHat](https://hardhat.org/)** deployment scripts and some **[AccordProject](https://accordproject.org/)** scripts as well.

There is also an option to run a containerised infrastructure in Docker which has 5 Geth nodes and 5 IPFS nodes, with an Ethereum network browser.

## Preparation

### Dependencies
This project has been tested on a MacBook with **Sonoma OS 14.7**, using:

* Node **`v20.15.0`**
* NPM **`10.7.0`**

For virtualisation, this has been tested using:

* Docker **`version 25.0.2`**
* Docker Compose version **`v2.24.3-desktop.1`**

### Development Tooling

Since the maintainers of the well-known [Remix IDE](https://remix.ethereum.org/) are focused on providing Remix features that are build for the _Public Ethereum_ network ( _Ethereum 2.0_ ), using the on-line version of _Remix_ in conjunction with the _Legacy Geth_ ( in this case v1.10.14 ) seems to work in a sub-optimal way. This is why it is recommended to use the Legacy Remix.

The Legacy Remix IDE ( forked from **[github.com/ethereum/remix-live](https://github.com/ethereum/remix-live)**, branch **0.10.10** ) can be found here: **[github.com/CDECatapult/remix](https://github.com/CDECatapult/remix)**

### Install Packages

After cloning the repo, install the required NPMs just run the usual:

```sh
npm install
```

### Compile the on-chain smart contracts

Then compile the smart contracts with:

```sh
npm run compile
```

### Starting the local Cluster

This project repository contains a **Docker Compose** file that will create and start a private network composed of:

- 5 Geth nodes (v1.13.4)
- 5 IPFS nodes (v0.31.0)
- Ethstats (for network monitoring at `localhost:4000`)

The Geth nodes expose ports `8541-8545` and the IPFS nodes expose ports `5001-5005`.

The contents of the IPFS network are visible through their dWeb browser at **[http://localhost:5001/webui](http://localhost:5001/webui)**. You can change the port to refer to the node you want to use (they should be identical).

The cluster can be started with:

```sh
docker compose up -d --build
```

---

## Running Tests

### Running Tests with a local Geth Node

First clean the data folder ( or skip this if you want to continue using an existing chain ):

```sh
./scripts/geth-cleanup.sh
```

Then start the dev node:

```sh
./scripts/geth-start.sh
```

**Note**: Alternatively you can run **`./scripts/geth-console.sh`** for live console output.

To run the tests, use the following in a second terminal:
```sh
npm run test:dev
```

### Running Tests with the HardHat Node

Alternatively, to run with the HH built-in node, use the following:

```sh
npm run hhnode
```

To run the tests, use the following in a separate terminal:

```sh
npm run compile && npm run test:hardhat
```

Alternatively, there is an all-in-one run command for doing all of the above:

```sh
npm run test
```

### Running Tests with the Dockerised Cluster

After starting the cluster you can run the tests with:

```sh
npm run test:cluster
```

---

## The Underlying AccordProject Component

All the details about how the AccordProject works are presented in:

* The first Accord write-up - Cicero: **[digicatapult.atlassian.net/wiki/spaces/DS1/pages/2722856978/Wayl-Ease+Initial+Research](https://digicatapult.atlassian.net/wiki/spaces/DS1/pages/2722856978/Wayl-Ease+Initial+Research)**

* The second Accord write-up - Markus: **[digicatapult.atlassian.net/wiki/spaces/DS1/pages/2725019662/Wayl-Ease+Smart+Legal+Contract+Markdown+Research](https://digicatapult.atlassian.net/wiki/spaces/DS1/pages/2725019662/Wayl-Ease+Smart+Legal+Contract+Markdown+Research)**

* The third Accord write-up - DesignOptions ( possible NPM combinations ): **[digicatapult.atlassian.net/wiki/spaces/DS1/pages/2778169350/Design+Options](https://digicatapult.atlassian.net/wiki/spaces/DS1/pages/2778169350/Design+Options)**

### Directory Structure

According to the **[official AccordProject documentation](https://docs.accordproject.org/)**, the usual composition of a SLC is as follows:

```
./template.
|
|- text/
|- text/grammar.tem.md ( the contract template )
|- text/sample.md ( the human readable MD contract using the data types CTO file and data )
|- model/
|- model/model.cto ( AND other optional CTOs - the data model or types )
|- logic/
|- logic/logic.ergo ( OR logic/logic.js - the actual SLC logic )
|- data.json ( Deal Data/Points JSON - all specific entities defined in using double quotes in the contract )
```

The idea in here is to strip out the LOGIC which is normally written in Ergo or JS ( because Ergo is not well documented while JS is not fully deterministic ) and add in its place a simple Solidity contract ( or _AssemblyScript / Rust / Ink_ ).

In addition this prototype should include some cryptographic guarantees as in the **Deal Data JSON** will be cryptographically co-signed by both **Alice** and **Bob**. The Deal Data JSON should be modified to include a pointer to the place on the chain where the **template** ( **grammar.tem.md** ) is stored, and that's not enough, the the place where the data model ( **`CTO`** ) is located needs to be stored, as well.

The composition of our SLC implementation is as follows:

```
./template.
|
|- text/
|- text/grammar.tem.md ( the contract template with content-based addressing of the logic and data types CTO file )
|- text/sample.md ( could be derived by combining data, cto and tem.md )
|- model/
|  │- model.cto ( just one data types CTO file for now )
│  │- @models.accordproject.org.accordproject.contract.cto ( external dependency )
│  │- @models.accordproject.org.accordproject.runtime.cto ( external dependency )
│  │- @models.accordproject.org.money@0.2.0.cto ( external dependency )
│  │- @models.accordproject.org.time@0.2.0.cto ( external dependency )
|- ~~logic~~ ( removed in favour of ../contracts )
|- ~~logic/...~~ ( removed in favour of ../contracts/Logic.sol )
|- data.json ( Deal Data/Points JSON - all specific entities in the contract )
|- data-addressed.json ( Deal Data/Points JSON - all data plus the address and ID where the grammar and CTO is located )
```

### Converting SLC files into PDFs

How can AccordProject files be laid out in a manner that closely mimics the traditional presentation of legal contracts ( in a lawyer and also user friendly way )? The generally agreed solution is to present them as **PDFs** and the _AccordProject_ comes with a few solutions for this.

Looking at what the _AccordProject_ has to offer, the most evident solution ( as described in our _Atlassian Write-up_ under **DS > Projects > Wayl-ease** ) involves three steps:

1. **_DRAFT_** the desired SLC into a human-readable **MarkDown** file ( w/ Accord's **Cicero** NPM )
2. Generate an intermediate human-readable **HTML** file ( with Accord's **Markus** NPM this time )
3. Generate the final human-readable **PDF** file ( with Accord's **Markus** again )

Since there are some issues with converting _HTML_ to _PDF_ with _Markus_, namely the inability to parse certain HTML tags correctly ( **[CommentTags](https://www.w3schools.com/tags/tag_comment.asp)** ), a preferred solution involves the same 1st and 2nd step w/ a slightly different 3rd one, namely:

1. **_DRAFT_** the **MarkDown** file with **Cicero**
2. Generate the intermediate **HTML** file with **Cicero**
3. Generate the final **PDF** with a **Third Party NPM** ( we will use **`html-to-pdfmake`** which is much smaller and reliable than **`html-export-pdf-cli`** ).

To test the original three steps with only AccordProject tooling ( Cicero + Markus ) try the following:

<details>

```sh
# Install Cicero and Markus:
npm i -g @accordproject/cicero-core@0.24.0 @accordproject/markdown-cli@0.16.25

# Firstly, draft the human-readable MD file:
cicero draft --template ${FOLDER_PATH} --data ${FOLDER_PATH}/data.json --output ${FOLDER_PATH}/text/sample.md

# Secondly, generate the human-readable HTML file:
markus transform --model ${FOLDER_PATH}/model/model.cto --input ${FOLDER_PATH}/text/sample.md --from markdown --output ${FOLDER_PATH}/text/sample.html --to html

# Thirdly, generate the final human-readable PDF file:
markus transform --model ${FOLDER_PATH}/model/model.cto --input ${FOLDER_PATH}/text/sample.html --from html --output ${FOLDER_PATH}/text/sample.pdf --to pdf
```

</details>
<br>

To test the alternative three steps ( Cicero + Markus + html-export-pdf-cli ) use the following:

<details>

```sh
# Install Cicero and Markus and HtmlExportPdf:
npm i -g @accordproject/cicero-core@0.24.0 @accordproject/markdown-cli@0.16.25 html-export-pdf-cli@1.2.0

# Firstly, draft the human-readable MD file:
cicero draft --template ${FOLDER_PATH} --data ${FOLDER_PATH}/data.json --output ${FOLDER_PATH}/text/sample.md

# Secondly, generate the human-readable HTML file:
markus transform --model ${FOLDER_PATH}/model/model.cto --input ${FOLDER_PATH}/text/sample.md --from markdown --output ${FOLDER_PATH}/text/sample.html --to html

# Thirdly, generate the final human-readable PDF file:
html-export-pdf-cli -i ${FOLDER_PATH}/text/sample.html -o ${FOLDER_PATH}/text/sample.pdf
```

</details>
<br>

In order to use the provided all-in-one script ( the one that uses the **`Cicero + Markus + html-to-pdf-make`** pipeline ) use:

```sh
./scripts/slc-viewer.js $FOLDER_PATH
```

---

## Designing the Document Storage and Deal Data Storage Contracts as NFTs

In order to properly manage the various static elements that are related to our SLCs ( the .CTO/data types file and the template/grammar file ) it is important to use an **[ERC721](https://erc721.org/)** plus **[IPFS](https://docs.ipfs.tech/how-to/best-practices-for-nft-data/)** system.

In order make manage the information efficiently, the chain logic needs to be split into two parts: the **1st part** needs to contain the deploying logic as an NFT factory contract that will create only one NFT representing the static document store. To keep things simple, this NFT will contain the _CTO_ blob of data ( aka _Concerto Modeling Language_ ) and the _template_ blob of data ( aka the _grammar_ ); the **2nd part** needs to contain a deal data NFT factory that will create the multiple contract-specific data NFTs where every single NFT will contain the _deal data_ blob.

See the diagram below ( the 1st part ):

```
┌────────┐
│        │
│ mint   │
│        │
└────────┘

   │
   └──────────────────────────────────────┐
                                          │
                                          ▼

 ┌──────────────────────────────────────────────────────┐
 │                                                      │
 │ DocumentStore                ┌────────────────────┐  │
 │                              │                    │  │
 │ name: "DocumentStore",       │ safeMint onlyOwner │  │
 │ symbol: "Docs",              │                    │  │
 │ baseUri: "ipfs://",          └────────────────────┘  │
 │ enumerable: true,                                    │
 │ mintable: true,              ┌────────────────────┐  │
 │ uriStorage: true,            │                    │  │
 │ incremental: true            │ tokenURI( ID )     │  │
 │                              │                    │  │
 │ noTransferOrBurn: true       └────────────────────┘  │
 │                                                      │
 └──────────────────────────────────────────────────────┘

                                            │
    ┌───────────────────────────────────────┘
    │
    ▼

 ┌─────────────┐
 │             │
 │ viewNftById │
 │             │
 └─────────────┘
```

For the first iteration, we will use the following, which is crafter according the the **[docs.nftport.xyz](https://docs.nftport.xyz/reference/upload-metadata-to-ipfs)** for GrammarAndCTO non-transferable NFT **METADATA** ( the 1st part ):

```json
{ "custom_fields": { "grammar_tem_md": "Q456...", "model_cto": "Q123..." },
  "name": "GrammarAndCto",
  "description": "NFT containing links two SLC files, grammar.tem.md and model.cto",
  "file_url": "javascript:undefined"
}
```

See the diagram below ( the 2st part ):

```
┌────────┐
│        │
│ mint   │
│        │
└────────┘

   │
   └──────────────────────────────────────┐
                                          │
                                          ▼

 ┌──────────────────────────────────────────────────────┐
 │                                                      │
 │ Nft                          ┌────────────────────┐  │
 │                              │                    │  │
 │ name: "DealData",            │ safeMint onlyOwner │  │
 │ symbol: "Data",              │                    │  │
 │ baseUri: "ipfs://",          └────────────────────┘  │
 │ enumerable: true,                                    │
 │ mintable: true,              ┌────────────────────┐  │
 │ uriStorage: true,            │                    │  │
 │ incremental: true            │ tokenURI( ID )     │  │
 │                              │                    │  │
 │ noBurn: true                 └────────────────────┘  │
 │                                                      │
 └──────────────────────────────────────────────────────┘

                                            │
    ┌───────────────────────────────────────┘
    │
    ▼

 ┌─────────────┐
 │             │
 │ viewNftById │
 │             │
 └─────────────┘
```

Similarly, for the first iteration, we will use the following, which is, again, crafter according the **[docs.nftport.xyz](https://docs.nftport.xyz/reference/upload-metadata-to-ipfs)** for the deal data NFT **METADATA** ( the 2st part ):

```json
{ "name": "Data","description": "SLC Deal Data data.json file","file_url": "Q0123abcd" }
```

To craft the first contract, one can simply program the Solidity code from scratch in _Remix_ ( either the **[Latest Remix](https://remix.ethereum.org/)** or the **[Legacy Remix](https://github.com/CDECatapult/remix)** ) or, to keep the code as standardised as possible, we will use the **[ContractsWizard by OpenZeppelin](https://github.com/OpenZeppelin/contracts-wizard)**, more exactly the older version **[wizard@v0.3.0](https://www.npmjs.com/package/@openzeppelin/wizard/v/0.3.0)**. The pragma could be changed to **`0.8.19`**. And last, but not least, one can convert the _normal_ Solidity NFT contract into a _non-transferable_ NFT contract just by adding the **`require(from == address(0))`** restriction into the **`_beforeTokenTransfer`** function.

To craft the second contract, in a similar way with what has been described above, one can simply craft the everything in _Remix_ or, to keep is standardised, one can use **[ContractsWizard](https://github.com/OpenZeppelin/contracts-wizard)** ( ver **[0.3.0](https://www.npmjs.com/package/@openzeppelin/wizard/v/0.3.0)** ). This requires the pragma to be changed to **`0.8.19`**. Note that the contract made using the standard Wizard should already be non-burnable.

Note that when debugging editing the NFT code in Remix, the import needs section at the top needs to be updated to include the version ( e.g.: **`@openzeppelin/contracts@4.9.5`** ).

One can then use _IPFS_ programmatically using _fetch_ ( aka _node-fetch_ ) or other NPMs to collect the data blob and _add_ it to the IPFS network obtaining the _CID_ ( either the IPFS Content ID hash **`v0`** or **`v1`** ) and using the it to then mint the NFT with _EtherJs_ or any other similar NPMs.

---

## Interacting With IPFS Manually

In order to interact with IPFS, one can interact with the four stand-alone / module-based scripts provided: **`scripts/ipfs-add.js`**, **`scripts/ipfs-cp.js`**, **`scripts/ipfs-get.js`** and **`scripts/ipfs-pin.js`**. These scripts are designed to be used in conjunction with the two existing token contracts, namely, the _non-transferable_ document storage NFT factory and the regular _transferable_ deal data NFT factory.

<details>

You must first run IPFS, either in a separate terminal as a solo node, or using the provided **Docker Cluster**.

To manage **IPFS** _assets_ manually one can use the following:

Create a test file:

```sh
echo 'Hello World!' > hello-world.txt # MD5 8ddd8be4b179a529afa5f2ffae4b9858
```

Add the file to IPFS and grab the CID and make sure to copy the CID into your clipboard ( if no arg an empty file will added ):

```sh
./scripts/ipfs-add.js hello-world.txt
# Added QmfM2r8seH2GiRaC4esTjeraXEachRt8ZsSeGaWTPLyMoG
# ./scripts/ipfs-add.js <[FILE_NAME]> [<CID_VER>] [<PORT>] [<HOST>]
```

Check if the CID hash is in IPFS:

```sh
./scripts/ipfs-get.js QmfM2r8seH2GiRaC4esTjeraXEachRt8ZsSeGaWTPLyMoG ./output.txt
# Output ./output.txt
# ./scripts/ipfs-get.js [<CID>] [<OUT>] [<PORT>] [<HOST>]
```

Make sure you use copy to make the IPFS cid visible in your IPFS GUI ( **[http://localhost:5001/webui](http://localhost:5001/webui)** ) which is similar to creating a shortcut for the cid that is basically the CID itself with a slash in front of it.

```sh
./scripts/ipfs-cp.js QmfM2r8seH2GiRaC4esTjeraXEachRt8ZsSeGaWTPLyMoG /QmfM2r8seH2GiRaC4esTjeraXEachRt8ZsSeGaWTPLyMoG
# /QmfM2r8seH2GiRaC4esTjeraXEachRt8ZsSeGaWTPLyMoG
# ./scripts/ipfs-cp.js [<CID>] [<PATH_WITH_SLASH_PREFIX>] [<PORT>] [<HOST>]
```

Finally, pin the newly uploaded IPFS object:

```sh
./scripts/ipfs-pin.js QmfM2r8seH2GiRaC4esTjeraXEachRt8ZsSeGaWTPLyMoG QmfM2r8seH2GiRaC4esTjeraXEachRt8ZsSeGaWTPLyMoG
# QmfM2r8seH2GiRaC4esTjeraXEachRt8ZsSeGaWTPLyMoG
# ./scripts/ipfs-cp.js [<CID>] [<ALIAS>] [<PORT>] [<HOST>]
```

</details>
<br>

**Note 1**: If everything goes well, this should appear in the IPFS GUI itself ( **[http://localhost:5001/webui](http://localhost:5001/webui)** ) under **FILES**, already pinned and with exactly **13B** as in the **Size** column ( aka file-size ).

**Note 2**: A way for pinning automatically detecting what has been uploaded inside the IPFS network and telling all the nodes to pin those new pieces of data for increase availability, should be crafted later.

---

## Initialising and Interacting With the Two NFT Factories Manually

**Note**: Before starting, make sure you have, in two separate terminals, either **`HardHat`** + **`IPFS`** open, **`Geth (dev)`** + **`IPFS`** or just the **`Docker Cluster`**.

As mentioned before, there are two NFT Factory contracts, namely **`DocumentStorage`** aka _Docs_ and **`DealData`** aka _Data_.

To manage NFTs trough this two-factory systems manually, one can go trough the following steps:

<details>

Start by deploying the first NFT Factory, as in, **`DocumentStorage`** ( copy the address because you'll need this later ):

```sh
./scripts/docstore-deployer.js
# Document Storage NFT factory contract deployed at 0x5FbDB2315678afecb367f032d93F642f64180aa3

A=0x5FbDB2315678afecb367f032d93F642f64180aa3
```

Then the second NFT Factory, as in, **`DealData`** ( copy the address because you'll need this later ):

```sh
./scripts/dealdata-deployer.js
# Deal data NFT factory deployed at 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512

B=0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
```

Mint the first (and only) _non-transferrable_ NFT ( **`Docs`** ) and make sure you remember the tokenId which should be zero in the minting is done right after deployment.

```sh
./scripts/docstore-mint.js $A
# Docs NFT tokenId 0
```

</details>
<br />

To view all the information saved on the chain manually one can use the following steps:

<details>

```sh
./scripts/get-docs-by-id.js $A 0 ./template-test/text/grammar.tem.md ./template-test/model/model.cto
# ( views the contents of a particular DocumentStore - the two files, grammar and CTO )
./scripts/get-data-by-id.js $B 0 ./template-test/data-addressed.json
# ( views DealData, meaning, deal data file stored withing the given NFT )
./scripts/get-package-json.js ./template-test/package.json
# ( gets the package.json that's required when trying to build the PDF )
./scripts/get-cto-external-deps.js "./template-test/model/@models.accordproject.org.accordproject.contract.cto" "./template-test/model/@models.accordproject.org.accordproject.runtime.cto" "./template-test/model/@models.accordproject.org.money@0.2.0.cto" "./template-test/model/@models.accordproject.org.time@0.2.0.cto"
# ( gets four cto external dependencies )
./scripts/data-link-remover.js ./template-test/data-addressed.json ./template-test/data.json
# ( gets the final data.json, as in data-addressed w/o the key-value pair that points to its DocumentStore )
```

</details>
<br />

---

## Initialising the SLC NFT System Automatically

To initialise the SLC system automatically you can run ( the script expects as the last two optional arguments the full/partial path for the Grammar file and the full/partial path for the CTO file ):

```sh
./scripts/slc-initialiser.js
# Result arr 0x5FbDB2315678afecb367f032d93F642f64180aa3,0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512,0
# CREATE ENV VARIABLE:
# A=0x5FbDB2315678afecb367f032d93F642f64180aa3; B=0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
# OR: ./scripts/slc-initialiser.js <PATH_GRAMMAR> <PATH_CTO>
```

This means deploy the _DocumentStore_ NFT factory, aka _Grammar+CTO_, deploy the _DealData_ NFT factory, aka _Data_ AND mint the first _Docs NFT_ which will result, of course, in ID **`0`** ).

---

## Link and Mint a Deal Data Object

Link the data json to the grammar and cto Doc NFT, meaning create the full liked object also known as **`data-addressed.json`**.

```sh
./scripts/data-to-docs-linker.js ${A}/0 # <OPTIONAL_INPUT_PATH> <OPTIONAL_OUTPUT_PATH>
# Outputted to template/data-addressed.json
```

Mint the first deal data NFT ( **`Data`** ) and, again, like before, remember the tokenId for this new _deal data_ NFT which should be zero if done right after deployment.

```sh
./scripts/dealdata-mint.js $B # <OPTIONAL_DATA_ADDRESSED_PATH>
# Data NFT tokenId 0
# COPY ID IN CLIPBOARD
```

---

## Retrieve a Particular SLC Automatically

To view all the information stored on the chain which is relevant for a particular deal data object in a simple way, use the _all-in-one_ built in script:

```sh
./scripts/get-slc-by-data-id.js $B 0 ./template-test/
# Path ./template-test/
# COPY THE PATH IN CLIPBOARD
```

The deal data NFT factory address is the only element that is required as the ID will default to zero and the path will default to a random temporary path.

---

## Converting and Viewing a Particular SLC

As described above, to put everything together use the usual **`slc-viewer.js`** script, meaning, with it you can convert a particular previously retrieved SLC into PDF and view it. **NOTE**: This has been crafted to avoid connecting to the Accord Models server, meaning it should work completely off-line without any problems.

```sh
./scripts/slc-viewer.js ./template-test/
# Done. Saved in: template-test/text/sample.pdf
# COPY THE PATH IN CLIPBOARD
```

View with: **`open template-test/text/sample.pdf`**

<!--

**All-In-One Full Test**

```sh
./scripts/slc-initialiser.js ; \
./scripts/data-to-docs-linker.js ${A}/0 ; \
./scripts/dealdata-mint.js $B ; \
./scripts/get-slc-by-data-id.js $B 0 ./template-test/ ; \
./scripts/slc-viewer.js ./template-test/
```

-->

---
