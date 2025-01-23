#!/bin/bash

for i in {1..200} 
do curl -s -S -X GET localhost:3000/api/v0/client/data/0 > /dev/null && echo $i && sleep 0.01
done

