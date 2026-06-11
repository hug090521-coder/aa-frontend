VERSION=v1.0.97-cba-staging
PLATFORM=linux/amd64
REASON="Update new"
echo "Building version $VERSION $PLATFORM $REASON"
git add .
git commit -a -m "$VERSION - $REASON"
git tag $VERSION
git push && git push --tags
