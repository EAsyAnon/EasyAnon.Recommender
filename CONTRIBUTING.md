# Contributing to EasyAnon Recommender

Thank you for your interest in contributing to EasyAnon Recommender! This document provides guidelines and instructions for contributing.

## Code of Conduct

By participating in this project, you agree to maintain a respectful and inclusive environment for all contributors.

## How to Contribute

### Reporting Bugs

1. Check if the bug has already been reported in [Issues](https://github.com/yourusername/easyanon-recommender/issues)
2. If not, create a new issue with:
   - Clear, descriptive title
   - Steps to reproduce
   - Expected vs. actual behavior
   - Environment details (OS, Node.js version, browser)
   - Screenshots if applicable

### Suggesting Features

1. Check existing issues and discussions
2. Create a feature request issue with:
   - Clear description of the feature
   - Use case and benefits
   - Possible implementation approach (if you have ideas)

### Submitting Pull Requests

1. **Fork the repository** and create a new branch:
   ```bash
   git checkout -b feature/your-feature-name
   # or
   git checkout -b fix/your-bug-fix
   ```

2. **Make your changes**:
   - Follow the existing code style
   - Write clear, descriptive commit messages
   - Add tests if applicable
   - Update documentation as needed

3. **Test your changes**:
   ```bash
   npm run dev    # Test in development
   npm run build  # Ensure build succeeds
   ```

4. **Submit the pull request**:
   - Provide a clear description of changes
   - Reference any related issues
   - Ensure all checks pass

## Development Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/easyanon-recommender.git
   cd easyanon-recommender
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create environment file:
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your configuration
   ```

4. Start development server:
   ```bash
   npm run dev
   ```

## Code Style

- Use TypeScript for all new code
- Follow Vue 3 Composition API patterns
- Use meaningful variable and function names
- Add comments for complex logic
- Keep functions focused and small
- Follow existing code formatting

## Project Structure

```
src/
├── assets/          # Static assets (CSS, images, fonts)
├── components/      # Vue components
├── config/         # Configuration files
├── services/       # Business logic and API services
├── stores/         # Vuex state management
├── types/          # TypeScript interfaces
├── utils/          # Utility functions
└── views/          # Vue views/pages
```

## Commit Message Guidelines

Use clear, descriptive commit messages:

- `feat: Add CSV export functionality`
- `fix: Resolve memory leak in DICOM processor`
- `docs: Update API documentation`
- `refactor: Simplify recommendation service`
- `test: Add unit tests for attribute service`

## Testing

- Test your changes thoroughly before submitting
- Test with different file types and sizes
- Test error scenarios
- Ensure the application builds successfully

## Questions?

Feel free to:
- Open an issue for questions
- Start a discussion
- Contact maintainers

Thank you for contributing! 🎉

