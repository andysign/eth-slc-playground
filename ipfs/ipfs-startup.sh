#!/bin/sh
set -ex

WEBUI="/data/ipfs/webui.car";

ipfs config Routing.Type dht;
ipfs bootstrap rm --all;

if [ ! -f $WEBUI ]; then echo WebUIFileNotFound; exit 1; fi;
ipfs dag import $WEBUI;
# sleep 2s;
# rm /data/ipfs/webui.car;