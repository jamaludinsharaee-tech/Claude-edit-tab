#!/bin/sh
# Lukis semua babak sebagai satu helaian: sh enjin/pratonton.sh <projek> <fail.png>
NODE_PATH=$(npm root -g) node "$(dirname "$0")/lapisan.js" "$1" && cd "$1/.cache" && rm -f t_*.png && i=1
while [ -f ${i}_bg.png ]; do ffmpeg -v error -y -i ${i}_bg.png -i ${i}_fg.png -i ${i}_teks.png -filter_complex "[0][1]overlay,crop=1080:1920[a];[a][2]overlay" t_$(printf %02d $i).png; i=$((i+1)); done
ffmpeg -v error -y -i t_%02d.png -vf "scale=400:-1,tile=6x2" -frames:v 1 "$2"
