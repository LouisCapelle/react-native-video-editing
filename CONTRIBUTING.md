# Contributing to react-native-video-editing

Thank you for your interest in contributing to react-native-video-editing! This document provides guidelines and information for contributors.

## Code of Conduct

This project adheres to a code of conduct. By participating, you are expected to uphold this code. Please report unacceptable behavior to [louis@digitaledge.studio](mailto:louis@digitaledge.studio).

## Getting Started

### Prerequisites

- Node.js 18 or higher
- npm or yarn
- React Native development environment
- iOS Simulator (for iOS development)
- Android Studio/Emulator (for Android development)

### Development Setup

1. Fork the repository
2. Clone your fork:
   ```bash
   git clone https://github.com/your-username/react-native-video-editing.git
   cd react-native-video-editing
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Build the package:
   ```bash
   npm run build
   ```

5. Test the example app:
   ```bash
   cd example
   npm install
   npm run ios    # or npm run android
   ```

## Development Workflow

### Branch Naming

- `feature/description` - for new features
- `fix/description` - for bug fixes
- `docs/description` - for documentation updates
- `refactor/description` - for code refactoring

### Making Changes

1. Create a new branch from `main`
2. Make your changes
3. Add tests if applicable
4. Run the test suite:
   ```bash
   npm run check
   ```
5. Commit your changes with a clear message
6. Push to your fork
7. Create a Pull Request

### Commit Message Format

We follow conventional commits:

```
type(scope): description

[optional body]

[optional footer]
```

Types:
- `feat`: new feature
- `fix`: bug fix
- `docs`: documentation changes
- `style`: formatting changes
- `refactor`: code refactoring
- `test`: adding tests
- `chore`: maintenance tasks

Examples:
```
feat(ios): add support for custom audio volume
fix(android): resolve memory leak in video processing
docs: update installation instructions
```

## Testing

### Running Tests

```bash
# Run all tests
npm run test

# Run linting
npm run lint

# Run security audit
npm run audit

# Run everything
npm run check
```

### Testing on Devices

1. **iOS Testing:**
   ```bash
   cd example
   npm run ios
   ```

2. **Android Testing:**
   ```bash
   cd example
   npm run android
   ```

### Writing Tests

- Add unit tests for new functionality
- Test both iOS and Android platforms
- Include error cases and edge cases
- Update example app to demonstrate new features

## Code Style

### TypeScript

- Use TypeScript for all new code
- Follow existing code patterns
- Add proper type definitions
- Use meaningful variable and function names

### React Native

- Follow React Native best practices
- Use functional components with hooks
- Implement proper error handling
- Add loading states where appropriate

### Native Code

- Follow platform-specific conventions
- Add proper error handling
- Include comments for complex logic
- Test on both iOS and Android

## Pull Request Process

### Before Submitting

- [ ] Code follows the project's style guidelines
- [ ] Self-review of code has been performed
- [ ] Code has been commented, particularly in hard-to-understand areas
- [ ] Corresponding changes to documentation have been made
- [ ] Changes generate no new warnings
- [ ] Tests have been added that prove the fix is effective or feature works
- [ ] New and existing unit tests pass locally
- [ ] Any dependent changes have been merged and published

### PR Description

Include:
- Description of changes
- Related issues
- Testing instructions
- Screenshots/videos if applicable
- Breaking changes (if any)

## Release Process

### Versioning

We follow [Semantic Versioning](https://semver.org/):
- `MAJOR`: Breaking changes
- `MINOR`: New features (backward compatible)
- `PATCH`: Bug fixes (backward compatible)

### Release Steps

1. Update version in `package.json`
2. Update `CHANGELOG.md`
3. Create a git tag: `git tag v1.0.0`
4. Push changes and tags: `git push && git push --tags`
5. GitHub Actions will automatically publish to npm

## Reporting Issues

### Bug Reports

Use the bug report template and include:
- Clear description of the issue
- Steps to reproduce
- Expected vs actual behavior
- Environment details
- Code samples
- Error logs

### Feature Requests

Use the feature request template and include:
- Clear description of the feature
- Use case and benefits
- Code examples if applicable
- Platform support requirements

## Getting Help

- Check existing issues and discussions
- Ask questions in GitHub Discussions
- Contact maintainers: [louis@digitaledge.studio](mailto:louis@digitaledge.studio)

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

## Recognition

Contributors will be recognized in:
- README.md contributors section
- Release notes
- GitHub contributors page

Thank you for contributing! 🎉
