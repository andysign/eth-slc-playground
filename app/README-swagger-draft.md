This README contains detailed information pertaining to how the endpoints will look like in this Nest.JS application.

The following is a more detailed Swagger YAML file. This can be view by heading over to:

**[https://editor.swagger.io](https://editor.swagger.io)**

OR

**[http://editor-next.swagger.io](http://editor-next.swagger.io)**

and pasting the following YAML into the editor.

This highlights how the endpoints will look like in this Nest.JS application, how the request bodies will look like, how the error messages will look like or the success replies will look like as well. The final API layer will virtually look like this.

```yaml
openapi: 3.0.3
info:
  title: NestJs Draft YAML based on OpenAPI 3.0
  description: |-
    This is a simple open api draft YAML

    Swagger at [https://swagger.io](https://swagger.io).

    Open the editor editor . swagger . io

    Or editor-next . swagger . io

  version: 0.0.0

servers:
  - url: /v0
  - url: http://localhost:3000

paths:

  /:
    get:
      summary: Root GET
      operationId: root
      responses:
        '200':
          description: Root end-point.
          content:
            text/plain:
              schema:
                default: OK

  /api/v0/health:
    get:
      summary: Checks if the service is healthy
      description: |-
        Returns OK if the service is up and running.
      operationId: health
      responses:
        '200':
          description: Service is healthy.
          content:
            text/plain:
              schema:
                type: string
                default: OK

  /api/v0/admin/initialise:
    post:
      summary: Initialise the two factories and mint 1st doc
      description: |-
        Deploys the NFT factories and stores their addresses, if those 
        addresses are not already stored, then mints the Grammar-and-CTO 
        NFT and stores the ID if that's not already stored.
      operationId: deployFactoriesAndMintDoc
      requestBody:
        required: true
        content:
          multipart/form-data:
            schema:
              type: object
              properties:
                grammar:
                  type: string
                  format: binary
                  description: The grammar file
                cto:
                  type: string
                  format: binary
                  description: The cto file
                params:
                  type: object
                  description: Additional parameters
                  example: { "port": 8545, "ipfsPort": 5001 }
              required:
                - grammar
                - cto
      responses:
        '200':
          description: Initialisation successful
          content:
            application/json:
              schema:
                type: object
                properties:
                  message:
                    type: string
                    example: Success
                  addressDocumentStore:
                    type: string
                    example: "0x5FbDB2315678afecb367f032d93F642f64180aa3"
                  addressDealData:
                    type: string
                    example: "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512"
                  docsTokenId:
                    type: integer
                    example: 0
        '400':
          description: Error occurred during initialisation
          content:
            application/json:
              schema:
                type: object
                properties:
                  error:
                    example: Initialisation failed
        '409':
          description: NFT factory(ies) initialised or NFT minted already
          content:
            application/json:
              schema:
                type: object
                properties:
                  error:
                    example: Initialisation not required, already done

  /api/v0/admin/address/docs:
    get:
      summary: Get the address of DocumentStore
      description: |-
        Returns the address of the newly deployed DocumentStore factory
        if deployed else returns address zero.
      operationId: getAddressDocs
      responses:
        '200':
          description: Address
          content:
            application/json:
              schema:
                type: object
                example: { "address": null }

  /api/v0/admin/address/data:
    get:
      summary: Get the address of DealData
      description: |-
        Returns the address of the newly deployed DealData factory
        if deployed else returns address zero.
      operationId: getAddressData
      responses:
        '200':
          description: Address
          content:
            application/json:
              schema:
                type: object
                example: { "address": null }

  /api/v0/admin/reset-all:
    post:
      summary: Resets stored addresses
      description: |-
        Resets internally stored addressDocumentStore and addressDealData
      operationId: resetAdminData
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
            examples: {}
      responses:
        '200':
          description: Successfully reset data
        '500':
          description: Unable to delete data
          content:
            application/json:
              schema:
                type: object # $ref: '#/components/schemas/Error'
                properties:
                  error:
                    example: CannotReset

  /api/v0/admin/docs:
    get:
      summary: Retrieves an array of all docs token IDs
      description: |-
        Returns an array of token IDs if documents have been minted, 
          an empty array if nothing has been minted, or an error if 
          unable to connect to the node.
      operationId: getDocsTokenIds
      responses:
        '200':
          description: Array of docs NFT token IDs.
          content:
            application/json:
              schema:
                type: array
                items:
                  type: integer
        '500':
          description: Internal error.
          content:
            application/json:
              schema:
                type: object
                properties:
                  error:
                    type: string

#################################

  /api/v0/company/data:
    post:
      summary: Post company data, link it and mint it
      description: |-
        Posts the user data JSON object as a file and 
          returns and also pass the docs address and 
          doc id as payload. Returns the newly minted
          tokenID if OK else return error.
      operationId: postCompanyData
      requestBody:
        required: true
        content:
          multipart/form-data:
            schema:
              type: object
              properties:
                data:
                  type: string
                  format: binary
                  description: The data addressed file
                params:
                  type: object
                  description: Additional parameters
                  example: { "docAddressAndId": "", "dataAddress": "", "port": 8545, "ipfsPort": 5001 }
              required:
                - data
      responses:
        '200':
          description: Data posted successfully
          content:
            application/json:
              schema:
                properties:
                  dataTokenID:
                    type: integer
                    example: 0
        '400':
          description: Error occurred during posting data
          content:
            application/json:
              schema:
                properties:
                  error:
                    example: Data posting failed
        '422':
          description: Invalid request payload
          content:
            application/json:
              schema:
                properties:
                  error:
                    example: Invalid file or parameters
    get:
      summary: Retrieves an array of all data token IDs
      description: |-
        Returns an array of token IDs if data have been minted, 
          an empty array if nothing has been minted, or an error if 
          unable to connect to the node.
      operationId: getCompanyDataTokenIds
      responses:
        '200':
          description: Array of data NFT token IDs.
          content:
            application/json:
              schema:
                type: array
                items:
                  type: integer
        '500':
          description: Internal error.
          content:
            application/json:
              schema:
                type: object
                properties:
                  error:
                    type: string

  /api/v0/company/data/html/{id}:
    get:
      summary: Retrieves an HTML file for a given data token ID
      description: |-
        Returns the generated HTML file based on the provided data token ID.
      operationId: getCompanyDataHtmlById
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: integer
            example: 0
      responses:
        '200':
          description: HTML file retrieved successfully
          content:
            text/html:
              schema:
                type: string
        '404':
          description: Data token ID not found
          content:
            application/json:
              schema:
                properties:
                  error:
                    example: Data token ID not found
        '500':
          description: Internal error.
          content:
            application/json:
              schema:
                type: object
                properties:
                  error:
                    type: string

#################################

  /api/v0/client/data:
    post:
      summary: Post company data, link it and mint it
      description: |-
        Posts the user data JSON object as a file and 
          returns and also pass the docs address and 
          doc id as payload. Returns the newly minted
          tokenID if OK else return error.
      operationId: postClientData
      requestBody:
        required: true
        content:
          multipart/form-data:
            schema:
              type: object
              properties:
                data:
                  type: string
                  format: binary
                  description: The data addressed file
                params:
                  type: object
                  description: Additional parameters
                  example:
                    {"docAddressAndId":"", "dataAddress":"", "port": 8545, "ipfsPort": 5001}
              required:
                - data
      responses:
        '200':
          description: Data posted successfully
          content:
            application/json:
              schema:
                properties:
                  dataTokenID:
                    type: integer
                    example: 0
        '400':
          description: Error occurred during posting data
          content:
            application/json:
              schema:
                properties:
                  error:
                    example: Data posting failed
        '422':
          description: Invalid request payload
          content:
            application/json:
              schema:
                properties:
                  error:
                    example: Invalid file or parameters
    get:
      summary: Retrieves an array of all data token IDs
      description: |-
        Returns an array of token IDs if data have been minted, 
          an empty array if nothing has been minted, or an error if 
          unable to connect to the node.
      operationId: getClientDataTokenIds
      responses:
        '200':
          description: Array of data NFT token IDs.
          content:
            application/json:
              schema:
                type: array
                items:
                  type: integer
        '500':
          description: Internal error.
          content:
            application/json:
              schema:
                type: object
                properties:
                  error:
                    type: string

  /api/v0/client/data/html/{id}:
    get:
      summary: Retrieves an HTML file for a given data token ID
      description: |-
        Returns the generated HTML file based on the provided data token ID.
      operationId: getClientDataHtmlById
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: integer
            example: 0
      responses:
        '200':
          description: HTML file retrieved successfully
          content:
            text/html:
              schema:
                type: string
        '404':
          description: Data token ID not found
          content:
            application/json:
              schema:
                properties:
                  error:
                    example: Data token ID not found
        '500':
          description: Internal error.
          content:
            application/json:
              schema:
                type: object
                properties:
                  error:
                    type: string

#################################
```

---

---
