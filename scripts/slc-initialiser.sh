CTO_DEFAULT="./template/model/model.cto";
GRAMMAR_IN_DEFAULT="./template/text/grammar.tem.md.txt";
GRAMMAR_OUT_DEFAULT="./template/text/grammar.tem.md";
DATA_IN_DEFAULT="./template/data.json";
DATA_OUT_DEFAULT="./template/data-addressed.json";

CTO=${1:-$CTO_DEFAULT};
GRAMMAR_IN=${2:-$GRAMMAR_IN_DEFAULT};
GRAMMAR_OUT=${3:-$GRAMMAR_OUT_DEFAULT};
DATA_IN=${4:-$DATA_IN_DEFAULT};
DATA_OUT=${5:-$DATA_OUT_DEFAULT};

LOGIC_ADDRESS=$(./scripts/logic-integrator.js);
echo LOGIC: ${LOGIC_ADDRESS};

if [ ! -f $CTO ]; then echo CtoNotFound; exit 1; fi;
CTO_ADDRESS=$(./scripts/file-saver.js $CTO);
echo CTO_DATA_TYPES: ${CTO_ADDRESS};

./scripts/grammar-to-logic-n-cto-linker.js $LOGIC_ADDRESS $CTO_ADDRESS \
$GRAMMAR_IN \
$GRAMMAR_OUT > /dev/null;

if [ ! -f $GRAMMAR_OUT ]; then echo GrammarNotFound; exit 1; fi;
TEMPLATE_ADDRESS=$(./scripts/file-saver.js $GRAMMAR_OUT);
echo TEMPLATE: $TEMPLATE_ADDRESS;

if [ ! -f $DATA_IN ]; then echo DataJsonNotFound; exit 1; fi;
./scripts/data-to-grammar-linker.js $TEMPLATE_ADDRESS \
$DATA_IN \
$DATA_OUT > /dev/null;

if [ ! -f $DATA_OUT ]; then echo DataAddressedNotFound; exit 1; fi;
DEAL_DATA_ADDRESS=$(./scripts/file-saver.js $DATA_OUT);
echo DATA: $DEAL_DATA_ADDRESS;
