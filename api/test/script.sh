#!/bin/bash

curl -X POST localhost:3000/api/v0/admin/reset-all -d '{}' && \
echo && \
sleep .001 && \
curl -X POST localhost:3000/api/v0/admin/init -s -F 'files=@../template/text/grammar.tem.md' \
  -F 'files=@../template/model/model.cto' -F 'params={}' > /tmp/o.json && \
sleep .001 && \
ADDR_DOCS=$( cat /tmp/o.json | jq -r .addressDocumentStore ) && \
ADDR_DATA=$( cat /tmp/o.json | jq -r .addressDealData ) && \
echo "Docs NFT Factory:" $ADDR_DOCS && \
echo "Data NFT Factory:" $ADDR_DATA && \
curl -X POST localhost:3000/api/v0/company/data -F 'file=@../template/data.json' \
  -F 'params={"docAddress":"'${ADDR_DOCS}'","docTokenId":0,"dataAddress":"'${ADDR_DATA}'"}' && \
curl -X GET localhost:3000/api/v0/client/data/0 && \
echo
rm /tmp/o.json
