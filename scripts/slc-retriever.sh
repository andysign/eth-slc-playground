# USE: ./slc-retriever.sh [ADDR] [OUTPUT_FOLDER_PATH]
DEAL_DATA_ADDRESS_DEFAULT="0x0000000000000000000000000000000000000000";
OUT_FOLDER_PATH_DEFAULT="/tmp/template-${RANDOM}-${RANDOM}";

DEAL_DATA_ADDRESS=${1:-$DEAL_DATA_ADDRESS_DEFAULT};
OUT_FOLDER_PATH=${2:-$OUT_FOLDER_PATH_DEFAULT};

mkdir -p $OUT_FOLDER_PATH;
mkdir -p $OUT_FOLDER_PATH/text;
mkdir -p $OUT_FOLDER_PATH/model;

echo PATH: $OUT_FOLDER_PATH;

./scripts/file-viewer.js $DEAL_DATA_ADDRESS ${OUT_FOLDER_PATH}/data-addressed.json  > /dev/null && \
TEMPLATE_ADDRESS=$(cat ${OUT_FOLDER_PATH}/data-addressed.json | jq -r .templateAddress);

./scripts/data-link-remover.js ${OUT_FOLDER_PATH}/data-addressed.json ${OUT_FOLDER_PATH}/data.json;
rm ${OUT_FOLDER_PATH}/data-addressed.json;
echo Saved to: ${OUT_FOLDER_PATH}/data.json;

./scripts/file-viewer.js $TEMPLATE_ADDRESS ${OUT_FOLDER_PATH}/text/grammar.tem.md;

ADDRESSES=$(./scripts/template-links-extractor.js ${OUT_FOLDER_PATH}/text/grammar.tem.md);

CTO_ADDRESS=$(echo $ADDRESSES | tr "," "\n" | tail -1);
./scripts/file-viewer.js $CTO_ADDRESS ${OUT_FOLDER_PATH}/model/model.cto;

LOGIC_ADDRESS=$(echo $ADDRESSES | tr "," "\n" | head -1);

cat > ${OUT_FOLDER_PATH}/package.json <<EOF
{
  "name": "wayleave",
  "displayName": "Wayleave",
  "version": "0.1.0",
  "description": "This is the structure of an example wayleave agreement with a single and currently non-funcitonal termination clause.",
  "author": "Digital Catapult",
  "license": "Apache-2.0",
  "accordproject": {
    "template": "clause",
    "cicero": "^0.24.0"
  },
  "devDependencies": {
  },
  "scripts": {
    "test": "echo \"Error: no test specified\" && exit 1"
  },
  "keywords": [ "clause", "period", "acceptance", "notice", "rejecting" ]
}
EOF

echo Saved to: ${OUT_FOLDER_PATH}/package.json

echo LOGIC: $LOGIC_ADDRESS;

echo DONE;
