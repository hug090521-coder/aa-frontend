VERSION=v1.0.59-vtb-uat
PLATFORM=linux/amd64
REASON="Update Uat"
echo "Building version $VERSION $PLATFORM $REASON"
git add .
git commit -a -m "$VERSION - $REASON"
git tag $VERSION
git push && git push --tags
