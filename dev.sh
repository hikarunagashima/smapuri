#!/bin/bash
export PATH="/Users/nagashimahikaru/.nvm/versions/node/v22.2.0/bin:/opt/homebrew/bin:$PATH"
export NODE="/Users/nagashimahikaru/.nvm/versions/node/v22.2.0/bin/node"
cd "$(dirname "$0")"
exec "$NODE" node_modules/.bin/next dev -p 3001 --webpack
