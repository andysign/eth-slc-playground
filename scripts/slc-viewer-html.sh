FOLDER_PATH_DEFAULT="./template";
FOLDER_PATH=${1:-$FOLDER_PATH_DEFAULT};

if [ ! -d ${FOLDER_PATH} ]; then echo Error404FileOrFolder; exit 1; fi;
if [ ! -f ${FOLDER_PATH}/package.json ]; then echo Error404FileOrFolder; exit 1; fi;
if [ ! -f ${FOLDER_PATH}/data.json ]; then echo Error404FileOrFolder; exit 1; fi;
if [ ! -f ${FOLDER_PATH}/model/model.cto ]; then echo Error404FileOrFolder; exit 1; fi;
if [ ! -f ${FOLDER_PATH}/text/grammar.tem.md ]; then echo Error404FileOrFolder; exit 1; fi;

./node_modules/.bin/cicero draft --template ${FOLDER_PATH} --data ${FOLDER_PATH}/data.json --output ${FOLDER_PATH}/text/sample.md > /dev/null;

./node_modules/.bin/markus transform --model ${FOLDER_PATH}/model/model.cto --input ${FOLDER_PATH}/text/sample.md --from markdown --output ${FOLDER_PATH}/text/sample.html --to html;
