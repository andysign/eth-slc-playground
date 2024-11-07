#!/bin/sh
set -ex

ipfs config Routing.Type dht
ipfs bootstrap rm --all

ipfs dag import /data/ipfs/webui.car
rm /data/ipfs/webui.car