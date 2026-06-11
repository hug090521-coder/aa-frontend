VERSION=v1.0.258-vtb-staging
PLATFORM=linux/amd64
REASON="Deploy to vtb staging"
echo "Building version $VERSION $PLATFORM $REASON"
git add .
git commit -a -m "$VERSION - $REASON"
git tag $VERSION
git push && git push --tags
