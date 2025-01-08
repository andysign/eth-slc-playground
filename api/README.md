<!-- START doctoc generated TOC please keep comment here to allow auto update -->
<!-- DON'T EDIT THIS SECTION, INSTEAD RE-RUN doctoc TO UPDATE -->
**Table of Contents**  *generated with [DocToc](https://github.com/thlorenz/doctoc)*

- [Smart Legal Contracts Playground API Layer](#smart-legal-contracts-playground-api-layer)
  - [Description](#description)
  - [Preparation](#preparation)
  - [Run](#run)
  - [Endpoints](#endpoints)
    - [API Root](#api-root)
    - [API Health](#api-health)
    - [Initialise the System](#initialise-the-system)
    - [Reset Stored Addresses](#reset-stored-addresses)
    - [Get the Document Store Factory Address](#get-the-document-store-factory-address)
    - [Get the Deal Data Factory Address](#get-the-deal-data-factory-address)
    - [Getting Document Templates by ID](#getting-document-templates-by-id)
    - [Posting Deal Data](#posting-deal-data)
    - [Getting Deal Data by ID](#getting-deal-data-by-id)
    - [Getting a formatted SLC by the ID of the Deal Data](#getting-a-formatted-slc-by-the-id-of-the-deal-data)

<!-- END doctoc generated TOC please keep comment here to allow auto update -->

# Smart Legal Contracts Playground API Layer

## Description

This documentation is meant to act as a manual that explains how to run the API layer of this project as well as providing development notes.

Using this API layer, one can save and retrieve Smart Legal Contracts ( SLCs ) as described below.

<!-- Generator: Widdershins v4.0.1 -->

---

## Preparation

First and foremost, make sure you have all the dependencies installed.

```sh
npm install
```

After that you need to run the Distributed System (DS) infrastructure and this can be done in two ways:

* using the virtualised DS infrastructure (in Docker) or
* using the local Geth Node / HardHat Node plus IPFS

```sh
# Using the virtualised DS infra
docker compose up -d
```

OR

```sh
./scripts/geth-cleanup.sh && ./scripts/geth-start.sh # OR npm run hhnode
# Then in another terminal
IPFS_PATH=$PWD ipfs daemon
```

---

## Run

```bash
npm run start # OR npm run start:dev
```

<!--

Testing can be performed with

```sh
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```

-->

If all the previously described steps are followed correctly, the API will become available on port 3000:

**[http://localhost:3000](http://localhost:3000)**

**Note**: One can access the OpenApi JSON using **[http://localhost:3000/json](http://localhost:3000/json)** as well as the OpenApi YAML using **[http://localhost:3000/yaml](http://localhost:3000/yaml)**.

---

## Endpoints

The following are all of the available endpoints.

---

### API Root

This is the ROOT endpoint.

Code samples:

```shell
curl -X GET 'http://localhost:3000/'
```

```javascript
// OR
fetch('/',
{
  method: 'GET'
})
.then(function(res) { return res.json(); }).then(function(body) { console.log(body); });
```

**`GET /`**

Responses:

| Status 	| Meaning 	| Description 	| Schema 	|
|--------	|---------	|-------------	|--------	|
| 200    	| OK      	| none        	| None   	|

---

### API Health

This is a simple HEALTH endpoint to indicate the API is available.

Code samples:

```shell
curl -X GET /api/v0/health
```

```javascript
// OR
fetch('/api/v0/health',
{
  method: 'GET'
})
.then(function(res) { return res.json(); }).then(function(body) { console.log(body); });
```

**`GET http://localhost:3000/api/v0/health`**

Responses:

| Status 	| Meaning 	| Description 	| Schema 	|
|--------	|---------	|-------------	|--------	|
| 200    	| OK      	| none        	| None   	|

---

### Initialise the System

This endpoint is for Admin use. It is designed to initialise the two on-chain components (factories) for handling document templates and deal data, amd store the first document template. More exactly it deploys the factories and stores their addresses, if those addresses are not already stored, then uploads the Grammar-and-CTO item and saves the ID if that's not already saved. The endpoint returns an object with the 1st address, the 2nd and the new ID as an array.

Code samples:

```shell
curl -X 'POST' \
  'http://localhost:3000/api/v0/admin/init' \
  -H 'Content-Type: multipart/form-data' \
  -F 'files=@grammar.tem.md' \
  -F 'files=@model.cto' \
  -F 'params={}'
```

```javascript
// OR
fetch('/api/v0/admin/init',
{
  method: 'POST',
  body: '{
    "files": [ "string", "string" ],
    "params": {}
  }',
  headers: { 'Content-Type':'multipart/form-data' }
})
.then(function(res) { return res.json(); }).then(function(body) { console.log(body); });
```

**`POST /api/v0/admin/init`**

Parameters:

| Name     	| In   	| Type   	| Required 	| Description                               	|
|----------	|------	|--------	|----------	|-------------------------------------------	|
| body     	| body 	| object 	| true     	| none                                      	|
| » files  	| body 	| files  	| true     	| Files required: grammar.tem.md, model.cto 	|
| » params 	| body 	| object 	| false    	| AdditionalParams ( default {} )           	|

Example response ( 201 ):

```json
{ "addressDocumentStore": "0x5FbDB2315678afecb367f032d93F642f64180aa3",
  "addressDealData": "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512",
  "docsTokenId":0 }
```

Responses:

| Status 	| Meaning 	| Description     	| Schema 	|
|--------	|---------	|-----------------	|--------	|
| 201    	| Created 	| Init successful 	| Inline 	|

---

### Reset Stored Addresses

This endpoint is designed to be used first, before any other endpoint, and it is designed to be used only by the Admin. This resets internally stored addresses for DocumentStore and DealData.

Code samples:

```shell
curl -X 'POST' \
  'http://localhost:3000/api/v0/admin/reset-all' \
  -d '{}'
```

```javascript
// OR
fetch('/api/v0/admin/reset-all',
{
  method: 'POST',
  body: '{}',
})
.then(function(res) { return res.json(); }).then(function(body) { console.log(body); });
```

**`POST /api/v0/admin/reset-all`**

Body parameter:

```json
{}
```

Parameters:

| Name 	| In   	| Type   	| Required 	| Description 	|
|------	|------	|--------	|----------	|-------------	|
| body 	| body 	| Object 	| true     	| none        	|

Responses:

| Status 	| Meaning               	| Description             	| Schema 	|
|--------	|-----------------------	|-------------------------	|--------	|
| 200    	| OK                    	| Successfully reset data 	| None   	|
| 500    	| Internal Server Error 	| Unable to delete data   	| None   	|

---

### Get the Document Store Factory Address

This is designed to be used by Admin only. It returns the address of the DocumentStore factory (if deployed) else returns address zero. This can be a useful check.

Code samples:

```shell
curl -X 'GET' \
  'http://localhost:3000/api/v0/admin/address/docs'
```

```javascript
// OR
fetch('/api/v0/admin/address/docs',
{
  method: 'GET'
})
.then(function(res) { return res.json(); }).then(function(body) { console.log(body); });

```

**`GET /api/v0/admin/address/docs`**

Example response ( 200 ):

```json
{ "address": "0x5FbDB2315678afecb367f032d93F642f64180aa3" }
```

Responses:

| Status 	| Meaning 	| Description 	| Schema 	|
|--------	|---------	|-------------	|--------	|
| 200    	| OK      	| none        	| None   	|

---

### Get the Deal Data Factory Address

This is designed to be used by Admin only. It returns the address of the DealData factory (if deployed) else returns address zero. This can be a useful check.

Code samples:

```shell
curl -X 'GET' \
  'http://localhost:3000/api/v0/admin/address/data'
```

```javascript
// OR
fetch('/api/v0/admin/address/data',
{
  method: 'GET'
})
.then(function(res) { return res.json(); }).then(function(body) { console.log(body); });
```

**`GET /api/v0/admin/address/data`**

Example response ( 200 ):

```json
{ "address": "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512" }
```

Responses:

| Status 	| Meaning 	| Description 	| Schema 	|
|--------	|---------	|-------------	|--------	|
| 200    	| OK      	| none        	| None   	|

---

### Getting Document Templates by ID

This section, getDocsTokenIds, is created to be called both by Admin and Company and it will return an empty array or an array of consecutive numbers. In other words, it returns an array of contract template IDs if they have been stored, an empty array if nothing has been stored, or an error if unable to connect to the node.

Code samples:

```shell
curl -X 'GET' \
  'http://localhost:3000/api/v0/admin/templates'
```

```javascript
// OR
fetch('/api/v0/admin/templates',
{
  method: 'GET',
})
.then(function(res) { return res.json(); }).then(function(body) { console.log(body); });
```

**`GET /api/v0/admin/templates & GET /api/v0/company/templates`**

Returns an array of contract template IDs if they have been stored, an empty array if nothing has been stored, or an error if unable to connect to the node.

Example responses ( 200 ):

```json
[ 0 ]
```

Responses:

| Status 	| Meaning 	| Description                   	| Schema 	|
|--------	|---------	|-------------------------------	|--------	|
| 200    	| OK      	| Array retrieved successfully. 	| Inline 	|

---

### Posting Deal Data

This endpoint is for the Company and it is designed to return an integer number which is the data ID. In other words, this endpoint posts the user data JSON object as a file and also passes the docs address and doc id as the required payload and returns the newly stored ID of that data item or else returns an error.

Code samples:

```shell
curl -X 'POST' \
  'http://localhost:3000/api/v0/company/data' \
  -F 'file=@data.json' \
  -F 'params={"docAddress":"0x5FbDB2315678afecb367f032d93F642f64180aa3","docTokenId":0,"dataAddress":"0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512"}'
```

```javascript
// OR
fetch('/api/v0/company/data',
{
  method: 'POST',
  body: '{
  "params": {
    "docAddress": "0x5FbDB2315678afecb367f032d93F642f64180aa3",
    "docTokenId": 0,
    "dataAddress": "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512" }
  }',
  headers: { 'Content-Type':'multipart/form-data' }
})
.then(function(res) { return res.json(); }).then(function(body) { console.log(body); });
```

**`POST /api/v0/company/data`**

Body parameter:

```yaml
params: { "docAddress": "0x5FbDB2315678afecb367f032d93F642f64180aa3", "dataAddress": "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512", "docTokenId": 0 }
```

Parameters:

| Name     	| In   	| Type   	| Required 	| Description 	|
|----------	|------	|--------	|----------	|-------------	|
| body     	| body 	| object 	| true     	| none        	|
| » file   	| body 	| file   	| true     	| data.json   	|
| » params 	| body 	| object 	| true     	| Parameters  	|

Example responses ( 201 ): **`0`**

Responses:

| Status 	| Meaning               	| Description         	| Schema  	|
|--------	|-----------------------	|---------------------	|---------	|
| 201    	| Created               	| Stored              	| integer 	|
| 500    	| Internal Server Error 	| InternalServerError 	| None    	|

---

### Getting Deal Data by ID

This section, getDataTokenIds, is created to be called by the Company and will return an array of item IDs if data have been stored, an empty array if nothing has been stored, or an error if unable to connect to the node or other failures.

Code samples:

```shell
curl -X 'GET' \
  'http://localhost:3000/api/v0/company/data'
```

```javascript
fetch('/api/v0/company/data',
{
  method: 'GET',
})
.then(function(res) { return res.json(); }).then(function(body) { console.log(body); });
```

**`GET /api/v0/company/data`**

Example responses ( 200 ):

```json
[ 0 ]
```

Responses:

| Status 	| Meaning 	| Description                   	| Schema 	|
|--------	|---------	|-------------------------------	|--------	|
| 200    	| OK      	| Array retrieved successfully. 	| Inline 	|

---

### Getting a formatted SLC by the ID of the Deal Data

This endpoint is meant to be accessed and used both by Company and Client and returns an HTML-formatted SLC. It returns the generated HTML file based on the provided data ID and other linked files stored in the system, or an error if unable to do so.

Code samples:

```shell
curl -X 'GET' \
  'http://localhost:3000/api/v0/client/data/0'
```

```javascript
// OR
fetch('/api/v0/client/data/{id}',
{
  method: 'GET',
})
.then(function(res) { return res.json(); }).then(function(body) { console.log(body); });
```

**`GET /api/v0/company/data/{id}` & GET /api/v0/client/data/{id}**

Parameters:

| Name 	| In   	| Type    	| Required 	| Description 	|
|------	|------	|---------	|----------	|-------------	|
| id   	| path 	| integer 	| true     	| none        	|

Example responses ( 200 ): **`HTML_FILE_BLOB`**

Responses:

| Status 	| Meaning 	| Description   	| Schema 	|
|--------	|---------	|---------------	|--------	|
| 200    	| OK      	| File Download 	| Inline 	|

---

---
