#!/bin/bash

echo "🚀 Setting up Business Assistant App..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js v20.19.4 or higher."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2)
REQUIRED_VERSION="20.19.4"

if [ "$(printf '%s\n' "$REQUIRED_VERSION" "$NODE_VERSION" | sort -V | head -n1)" != "$REQUIRED_VERSION" ]; then
    echo "❌ Node.js version $NODE_VERSION is too old. Please install Node.js v20.19.4 or higher."
    exit 1
fi

echo "✅ Node.js version: $NODE_VERSION"

# Install npm dependencies
echo "📦 Installing npm dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install npm dependencies"
    exit 1
fi

# Check if we're on macOS for iOS setup
if [[ "$OSTYPE" == "darwin"* ]]; then
    echo "🍎 macOS detected - Setting up iOS dependencies..."
    
    # Check if CocoaPods is installed
    if ! command -v pod &> /dev/null; then
        echo "📱 Installing CocoaPods..."
        sudo gem install cocoapods
    fi
    
    # Install iOS dependencies
    cd ios
    bundle install
    bundle exec pod install
    cd ..
    
    if [ $? -ne 0 ]; then
        echo "❌ Failed to install iOS dependencies"
        exit 1
    fi
    
    echo "✅ iOS setup completed"
else
    echo "🤖 Non-macOS system detected - Skipping iOS setup"
fi

# Check if Android SDK is available
if command -v adb &> /dev/null; then
    echo "✅ Android SDK detected"
else
    echo "⚠️  Android SDK not found. Please install Android Studio and Android SDK for Android development."
fi

echo ""
echo "🎉 Setup completed successfully!"
echo ""
echo "📱 To run the app:"
echo "   iOS:     npm run ios"
echo "   Android: npm run android"
echo ""
echo "🔧 Other commands:"
echo "   Start Metro: npm start"
echo "   Clean:      npm run clean"
echo "   Lint:       npm run lint"
echo "   Test:       npm test"
echo ""
echo "📚 For more information, check the README.md file"
