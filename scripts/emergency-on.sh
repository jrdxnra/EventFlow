#!/bin/bash

# ✅ EventFlow Emergency On Switch ✅
# This script turns EventFlow back on after being turned off

echo "✅ Turning EventFlow back on..."

# Put the deploy workflows back. The push below then deploys the app.
for f in firebase-deploy firebase-hosting-merge; do
  git mv .github/workflows/$f.yml.disabled .github/workflows/$f.yml
done

# Deploy a "back on" page to Firebase
mkdir -p temp-on
echo '<html><body><h1>✅ EventFlow</h1><p>Back online and ready for development!</p></body></html>' > temp-on/index.html

# Deploy the on page
firebase deploy --only hosting --public temp-on

# Clean up
rm -rf temp-on

# Commit and push the changes
git commit -m "✅ Turn EventFlow back on"
git push origin main

echo "✅ EventFlow is now BACK ON!"
echo "🚀 Ready for development and manual deployments." 