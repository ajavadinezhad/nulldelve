#!/bin/bash
# usage: bump.sh old new
cd /home/aj/Projects/game && grep -rl "$1" index.html puzzle-lab.html src styles | xargs sed -i "s/$1/$2/g"
