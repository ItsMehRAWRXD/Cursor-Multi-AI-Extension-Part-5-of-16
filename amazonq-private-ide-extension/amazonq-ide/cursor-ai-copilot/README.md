# Cursor AI Copilot

A powerful AI-powered copilot extension for Cursor IDE that provides intelligent code assistance, chat functionality, and advanced code analysis.

## Features

### 🤖 AI Chat
- Interactive chat with AI models
- Context-aware conversations
- Code explanation and analysis
- Real-time assistance

### 💡 Code Completion
- Intelligent code suggestions
- Context-aware completions
- Multi-language support
- Inline suggestions

### 🔍 Code Analysis
- Hover analysis for identifiers
- Bug detection and security scanning
- Performance optimization suggestions
- Code quality improvements

### 🛠️ Code Actions
- **Explain Code**: Get detailed explanations of selected code
- **Refactor Code**: AI-powered code refactoring suggestions
- **Generate Code**: Create code from natural language descriptions
- **Optimize Code**: Performance and quality improvements

### 🔐 Authentication
- Web-based authentication with ChatGPT
- No API key required
- Secure session management
- Easy login/logout

## Installation

### Prerequisites
- Cursor IDE
- Node.js (for development)
- TypeScript (for building)

### Build and Install

1. **Clone and navigate to the extension directory:**
   ```bash
   cd cursor-ai-copilot
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Build the extension:**
   ```bash
   npm run compile
   ```

4. **Package the extension:**
   ```bash
   npx vsce package
   ```

5. **Install in Cursor:**
   - Open Cursor
   - Go to Extensions (Ctrl+Shift+X)
   - Click "Install from VSIX..."
   - Select the generated `.vsix` file

## Usage

### Getting Started

1. **Activate the extension:**
   - Press `Ctrl+Shift+P` and run "Activate AI Copilot"
   - Or use the command palette to run "AI Chat"

2. **Authenticate with ChatGPT:**
   - Run the command "Authenticate with ChatGPT"
   - Complete the login process in the browser
   - The extension will automatically extract your session token

3. **Start using AI features:**
   - Press `Ctrl+Shift+A` to open the AI chat
   - Select code and right-click for AI actions
   - Use keyboard shortcuts for quick access

### Keyboard Shortcuts

- `Ctrl+Shift+A` - Open AI Chat
- `Ctrl+Shift+E` - Explain selected code
- `Ctrl+Shift+R` - Refactor selected code

### Commands

- **AI Chat** - Open the interactive chat panel
- **Explain Code** - Get explanations for selected code
- **Refactor Code** - Get refactoring suggestions
- **Generate Code** - Generate code from descriptions
- **Optimize Code** - Get optimization suggestions
- **Authenticate with ChatGPT** - Login to ChatGPT
- **Logout** - Clear authentication

## Configuration

The extension can be configured through VS Code settings:

```json
{
  "cursor-ai-copilot.provider": "chatgpt",
  "cursor-ai-copilot.useWebAuth": true,
  "cursor-ai-copilot.model": "gpt-4",
  "cursor-ai-copilot.maxTokens": 2000,
  "cursor-ai-copilot.temperature": 0.7,
  "cursor-ai-copilot.autoComplete": true,
  "cursor-ai-copilot.showInlineSuggestions": true
}
```

### Settings Explained

- **provider**: AI provider to use (chatgpt, claude, gemini, local)
- **useWebAuth**: Use web authentication instead of API keys
- **model**: AI model to use (gpt-4, gpt-3.5-turbo, etc.)
- **maxTokens**: Maximum tokens for AI responses
- **temperature**: AI creativity level (0-2)
- **autoComplete**: Enable automatic code completion
- **showInlineSuggestions**: Show inline AI suggestions

## Development

### Project Structure

```
src/
├── extension.ts              # Main extension entry point
├── ai/
│   └── AICopilotProvider.ts  # AI service integration
├── auth/
│   └── WebAuthManager.ts     # Web authentication
├── ui/
│   └── ChatPanel.ts          # Chat interface
├── completion/
│   └── CompletionProvider.ts # Code completion
└── analysis/
    └── CodeAnalyzer.ts       # Code analysis
```

### Building

```bash
# Install dependencies
npm install

# Compile TypeScript
npm run compile

# Watch for changes
npm run watch

# Run tests
npm test

# Lint code
npm run lint
```

### Testing

1. Open the project in Cursor
2. Press `F5` to run the extension in a new window
3. Test the features in the extension development host

## Troubleshooting

### Common Issues

1. **Authentication fails:**
   - Make sure you're logged into ChatGPT in your browser
   - Try logging out and logging back in
   - Check that the browser window completed the login process

2. **AI requests fail:**
   - Verify you're authenticated
   - Check your internet connection
   - Try re-authenticating

3. **Completion not working:**
   - Check that auto-complete is enabled in settings
   - Verify you're authenticated
   - Try restarting Cursor

### Debug Mode

Enable debug logging by setting:
```json
{
  "cursor-ai-copilot.debug": true
}
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For issues and questions:
- Open an issue on GitHub
- Check the troubleshooting section
- Review the configuration options

## Changelog

### v1.0.0
- Initial release
- AI chat functionality
- Code completion
- Code analysis
- Web authentication
- Multiple AI actions
