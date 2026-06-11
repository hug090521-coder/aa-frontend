VERSION=v1.0.372-tyo
PLATFORM=linux/amd64
REASON="Deploy UAT - Prod"
echo "Building version $VERSION $PLATFORM $REASON"
git add .
git commit -a -m "$VERSION - $REASON"
git tag $VERSION
git push && git push --tags
