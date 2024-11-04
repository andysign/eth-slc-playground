CTO_DEFAULT="./template/model/model.cto";
TEMPLATE_IN_DEFAULT="./template/text/grammar.tem.md.txt";
TEMPLATE_OUT_DEFAULT="./template/text/grammar.tem.md";
DATA_IN_DEFAULT="./template/data.json";
DATA_OUT_DEFAULT="./template/data-addressed.json";

CTO=${1:-$CTO_DEFAULT};
TEMPLATE_IN=${2:-$TEMPLATE_IN_DEFAULT};
TEMPLATE_OUT=${3:-$TEMPLATE_OUT_DEFAULT};
DATA_IN=${4:-$DATA_IN_DEFAULT};
DATA_OUT=${5:-$DATA_OUT_DEFAULT};

LOGIC_ADDRESS=$(./scripts/logic-integrator.js);
echo LOGIC: ${LOGIC_ADDRESS};

if [ ! -f $CTO ]; then echo CtoNotFound; exit 1; fi;
CTO_ADDRESS=$(./scripts/file-saver.js $CTO);
echo CTO_DATA_TYPES: ${CTO_ADDRESS};

./scripts/template-to-logic-n-cto-linker.js $LOGIC_ADDRESS $CTO_ADDRESS \
$TEMPLATE_IN \
$TEMPLATE_OUT > /dev/null;

if [ ! -f $TEMPLATE_OUT ]; then echo TemplateNotFound; exit 1; fi;
TEMPLATE_ADDRESS=$(./scripts/file-saver.js $TEMPLATE_OUT);
echo TEMPLATE: $TEMPLATE_ADDRESS;

if [ ! -f $DATA_IN ]; then echo DataJsonNotFound; exit 1; fi;
./scripts/data-to-template-linker.js $TEMPLATE_ADDRESS \
$DATA_IN \
$DATA_OUT > /dev/null;

if [ ! -f $DATA_OUT ]; then echo DataAddressedNotFound; exit 1; fi;
DEAL_DATA_ADDRESS=$(./scripts/file-saver.js $DATA_OUT);
echo DATA: $DEAL_DATA_ADDRESS;
