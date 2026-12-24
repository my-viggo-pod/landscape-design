#!/bin/sh
set -eu

for scene in red-hill bondi mosman;do
 for w in 864 1672;do
 ffmpeg -loglevel error -y -i "assets/gardens/$scene/$scene.webp" -vf "scale=$w:-1:flags=lanczos,format=yuv420p" -frames:v 1 -c:v libaom-av1 -still-picture 1 -cpu-used 5 -threads 3 -row-mt 1 -crf 30 "assets/gardens/$scene/$scene-$w.avif"
 done
done
