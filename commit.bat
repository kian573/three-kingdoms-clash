@echo off
cd /d C:\Users\Administrator\.qclaw\workspace-uafru5gofdt644lm\three-kingdoms-clash
git config user.email "kian573@users.noreply.github.com"
git config user.name "kian573"
git add -A
git commit -m "feat: initial project structure - Phaser scenes, troops, buildings, game state"
git branch -M main
git push -u origin main
