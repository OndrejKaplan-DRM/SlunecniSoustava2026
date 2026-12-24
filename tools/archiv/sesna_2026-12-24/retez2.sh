#!/bin/bash
# řetěz zkoušek ve zmrazené kopii /tmp/zk: /tmp/retez.sh <jméno> <příkaz> [<jméno> <příkaz>…]; výpisy /tmp/zkl/<jméno>.log
mkdir -p /tmp/zkl; cd /tmp/zk2 || exit 1
while [ $# -ge 2 ]; do
  t0=$(date +%s); timeout 2400 bash -c "$2" > /tmp/zkl/$1.log 2>&1; r=$?
  echo "$(date +%H:%M:%S) $1 rc=$r $(( $(date +%s) - t0 )) s" >> /tmp/zkl/stav2.txt
  shift 2
done
echo "$(date +%H:%M:%S) KONEC" >> /tmp/zkl/stav2.txt
