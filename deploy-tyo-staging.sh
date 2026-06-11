VERSION=v1.0.634-tyo-staging
PLATFORM=linux/amd64
REASON="fix: #TYO-1862 - bug highlighted keyword on seatframe"
echo "Building version $VERSION $PLATFORM $REASON"
git add .
git commit -a -m "$VERSION - $REASON"
git tag $VERSION
git push && git push --tags
