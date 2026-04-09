#!/bin/bash

echo "🚀 Forex Bot V2 - Complete Setup"
echo "================================"

# Check if we're in Termux
if [ -n "$TERMUX_VERSION" ]; then
    echo "✓ Termux environment detected"
    
    # Update packages
    echo "📦 Updating packages..."
    pkg update -y
    
    # Install Node.js if not present
    if ! command -v node &> /dev/null; then
        echo "📦 Installing Node.js..."
        pkg install nodejs-lts -y
    fi
    
    # Install MongoDB if not present (optional, for local dev)
    if ! command -v mongod &> /dev/null; then
        echo "ℹ️  Note: For MongoDB Atlas, you don't need local MongoDB"
        echo "ℹ️  To install local MongoDB: pkg install mongodb -y"
    fi
fi

# Check Node version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "⚠️  Node.js 18+ required. Current: $(node -v)"
    exit 1
fi

echo "✓ Node.js $(node -v) detected"

# Install backend dependencies
echo ""
echo "📦 Installing Backend Dependencies..."
cd backend
npm install

# Install frontend dependencies
echo ""
echo "📦 Installing Frontend Dependencies..."
cd ../frontend
npm install

echo ""
echo "✅ Setup Complete!"
echo ""
echo "Next steps:"
echo "1. Edit backend/.env with your API keys:"
echo "   - TWELVE_DATA_API_KEY (from twelvedata.com)"
echo "   - DEEPSEEK_API_KEY (from deepseek.com)"
echo "   - MONGODB_URI (from mongodb.com/atlas)"
echo ""
echo "2. Start the backend:"
echo "   cd backend && npm start"
echo ""
echo "3. Start the frontend (new terminal):"
echo "   cd frontend && npm run dev"
echo ""
echo "4. Open http://localhost:3000 in your browser"
