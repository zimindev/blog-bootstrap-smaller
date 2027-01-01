npm install --save-dev purgecss
npx purgecss --css dist/styles.css --content "dist/**/*.html" "dist/**/*.js" --output dist/styles.min.css
