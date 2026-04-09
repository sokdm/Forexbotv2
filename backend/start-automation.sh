#!/bin/bash

echo "🚀 Forex Signal Automation Launcher"
echo "===================================="

# Check for required environment variables
if [ -z "$TELEGRAM_BOT_TOKEN" ]; then
    echo "❌ ERROR: TELEGRAM_BOT_TOKEN not set"
    echo "   Get it from @BotFather on Telegram"
    echo "   export TELEGRAM_BOT_TOKEN=your_token_here"
    exit 1
fi

if [ -z "$TELEGRAM_CHANNEL_ID" ]; then
    echo "❌ ERROR: TELEGRAM_CHANNEL_ID not set"
    echo "   Use @username_of_channel or chat ID"
    echo "   export TELEGRAM_CHANNEL_ID=@yourchannel"
    exit 1
fi

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Check/install telegram bot dependency
if ! npm list node-telegram-bot-api >/dev/null 2>&1; then
    echo "📦 Installing node-telegram-bot-api..."
    npm install node-telegram-bot-api
fi

echo ""
echo "✅ Configuration check passed"
echo "📊 Monitoring pairs: EURUSD, GBPUSD, USDJPY, AUDUSD, USDCAD, USDCHF, NZDUSD, XAUUSD"
echo "📡 Telegram channel: $TELEGRAM_CHANNEL_ID"
echo ""

# Start the automation
echo "🤖 Starting automation..."
node src/scanner/autoRunner.js

