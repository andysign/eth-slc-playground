#!/bin/sh
set -ex

ipfs config Routing.Type dht

ipfs bootstrap rm --all
ipfs config Addresses.API /ip4/0.0.0.0/tcp/5001
ipfs config Addresses.Gateway /ip4/0.0.0.0/tcp/8080
ipfs config --json API.HTTPHeaders.Access-Control-Allow-Origin '["http://0.0.0.0:5001", "http://127.0.0.1:5001"]'
ipfs config --json API.HTTPHeaders.Access-Control-Allow-Methods '["PUT", "POST"]'

ipfs bootstrap add /ip4/172.29.0.11/tcp/4001/ipfs/12D3KooWAhdhjyNpVWFdhmj8P8tReYVQVBFVeLqLmxToPqXb4h1N
ipfs bootstrap add /ip4/172.29.0.12/tcp/4002/ipfs/12D3KooWBDqKzsyAG1KvD5v11aeUy8vg4mCfE5VAEeD8wi3s9r2D
ipfs bootstrap add /ip4/172.29.0.13/tcp/4003/ipfs/12D3KooWCkLM4ptcyFYXAAhcefftavYz34NdrAMUdNykowVkLBMz 
ipfs bootstrap add /ip4/172.29.0.14/tcp/4004/ipfs/12D3KooWD12P4aJ26emgTZz1x9KZCaCjWjV8vfDMorwU8zZKC5dR
ipfs bootstrap add /ip4/172.29.0.15/tcp/4005/ipfs/12D3KooWEzo7dPTbKWi9L1jhJZD9KGhdsDcHSaUMaoVcrL642Fwh

ipfs dag import /data/ipfs/webui.car
rm /data/ipfs/webui.car