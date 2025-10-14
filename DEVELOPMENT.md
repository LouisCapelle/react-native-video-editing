# Development Guide

This guide covers the development setup, testing, and release process for react-native-video-editing.

## Prerequisites

- Node.js 18 or higher
- npm or yarn
- React Native development environment
- iOS Simulator (for iOS development)
- Android Studio/Emulator (for Android development)
- Git

## Development Setup

### 1. Clone and Install

```bash
git clone https://github.com/LouisCapelle/react-native-video-editing.git
cd react-native-video-editing
npm install
```

### 2. Build the Package

```bash
npm run build
```

### 3. Test the Example App

```bash
cd example
npm install

# For iOS
npm run ios

# For Android
npm run android
```

## Available Scripts

### Package Scripts

- `npm run build` - Build the package
- `npm run clean` - Clean build artifacts
- `npm run lint` - Run ESLint
- `npm run test` - Run tests
- `npm run check` - Run lint, test, and build
- `npm run audit` - Run security audit
- `npm run audit:fix` - Fix security vulnerabilities

### Release Scripts

- `npm run release:patch` - Release patch version (1.0.0 → 1.0.1)
- `npm run release:minor` - Release minor version (1.0.0 → 1.1.0)
- `npm run release:major` - Release major version (1.0.0 → 2.0.0)
- `npm run release:prerelease` - Release prerelease version

### Example App Scripts

- `npm run ios` - Run iOS example app
- `npm run android` - Run Android example app
- `npm run open:ios` - Open iOS project in Xcode
- `npm run open:android` - Open Android project in Android Studio

## Testing

### Local Testing

1. **Unit Tests:**
   ```bash
   npm run test
   ```

2. **Linting:**
   ```bash
   npm run lint
   ```

3. **Security Audit:**
   ```bash
   npm run audit
   ```

4. **Full Check:**
   ```bash
   npm run check
   ```

### Device Testing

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

### Testing Checklist

Before submitting a PR, ensure:

- [ ] All tests pass (`npm run check`)
- [ ] No linting errors
- [ ] No security vulnerabilities
- [ ] Example app works on both iOS and Android
- [ ] New features are tested
- [ ] Error cases are handled
- [ ] Documentation is updated

## Release Process

### Automated Release (Recommended)

1. **Prepare Release:**
   ```bash
   # Update CHANGELOG.md with new features/fixes
   # Commit changes
   git add .
   git commit -m "docs: update changelog for v1.1.0"
   ```

2. **Release:**
   ```bash
   # For patch release (bug fixes)
   npm run release:patch
   
   # For minor release (new features)
   npm run release:minor
   
   # For major release (breaking changes)
   npm run release:major
   ```

3. **The release script will:**
   - Run all tests
   - Update version in package.json
   - Update CHANGELOG.md
   - Build the package
   - Commit changes
   - Create git tag
   - Push to GitHub
   - Trigger GitHub Actions to publish to npm

### Manual Release

1. **Update Version:**
   ```bash
   npm version patch  # or minor, major
   ```

2. **Update CHANGELOG.md:**
   - Move unreleased changes to new version section
   - Add release date

3. **Build and Test:**
   ```bash
   npm run check
   ```

4. **Publish:**
   ```bash
   npm publish
   ```

5. **Create Release:**
   ```bash
   git push && git push --tags
   ```

## CI/CD Pipeline

### GitHub Actions Workflows

1. **CI Workflow** (`.github/workflows/ci.yml`):
   - Runs on every PR and push
   - Tests on multiple Node.js versions
   - Runs linting and security checks
   - Builds the package
   - Tests example app

2. **Release Workflow** (`.github/workflows/release.yml`):
   - Triggers on version tags
   - Publishes to npm automatically
   - Creates GitHub releases

3. **Example App Testing** (`.github/workflows/test-example.yml`):
   - Tests example app on iOS and Android
   - Runs on PRs to main branch

### Required Secrets

Set up these secrets in your GitHub repository:

- `NPM_TOKEN`: npm access token for publishing
- `GITHUB_TOKEN`: Automatically provided by GitHub

## Code Quality

### Linting

We use ESLint with the following configuration:
- TypeScript support
- React Native specific rules
- Expo module rules

### Code Style

- Use TypeScript for all new code
- Follow existing patterns
- Add proper error handling
- Include JSDoc comments for public APIs
- Use meaningful variable names

### Testing Strategy

- Unit tests for core functionality
- Integration tests for platform-specific code
- Example app for manual testing
- Error case testing
- Performance testing for video processing

## Troubleshooting

### Common Issues

1. **Build Failures:**
   ```bash
   npm run clean
   npm install
   npm run build
   ```

2. **Example App Issues:**
   ```bash
   cd example
   rm -rf node_modules
   npm install
   npx expo install --fix
   ```

3. **iOS Build Issues:**
   ```bash
   cd example/ios
   pod install
   ```

4. **Android Build Issues:**
   ```bash
   cd example/android
   ./gradlew clean
   ```

### Getting Help

- Check existing issues on GitHub
- Review the troubleshooting section in README
- Contact maintainers: [louis@digitaledge.studio](mailto:louis@digitaledge.studio)

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for detailed contribution guidelines.

## Security

See [SECURITY.md](./.github/SECURITY.md) for security policies and reporting procedures.
