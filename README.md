# React + TypeScript + Vite


git config --local user.name "Xiaoling Peng"
git config --local user.email "xiaoling.peng@students.ffhs.ch"

git clone https://git.ffhs.ch/xiaoling.peng/xiaoling_peng.git
cd xiaoling_peng
git switch --create main
touch README.md
git add README.md
git commit -m "add README"
git push --set-upstream origin main


git init --initial-branch=main --object-format=sha1
git remote add origin https://git.ffhs.ch/xiaoling.peng/xiaoling_peng.git
git add .
git commit -m "Initial commit"
git push --set-upstream origin main


git remote rename origin old-origin
git remote add origin https://git.ffhs.ch/xiaoling.peng/xiaoling_peng.git
git push --set-upstream origin --all
git push --set-upstream origin --tags
