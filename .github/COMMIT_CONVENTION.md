# Commit Convention

This project uses [Conventional Commits](https://www.conventionalcommits.org/) with [Semantic Release](https://semantic-release.gitbook.io/) for automated versioning and changelog generation.

## Commit Message Format

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

## Types

| Type | Description | Release |
|------|-------------|---------|
| `feat` | New feature | Minor |
| `fix` | Bug fix | Patch |
| `perf` | Performance improvement | Patch |
| `docs` | Documentation changes | Patch |
| `style` | Code style changes (formatting, etc.) | Patch |
| `refactor` | Code refactoring | Patch |
| `test` | Adding or updating tests | Patch |
| `build` | Build system changes | Patch |
| `ci` | CI/CD changes | Patch |
| `chore` | Maintenance tasks | Patch |
| `revert` | Reverting changes | Patch |

## Breaking Changes

Add `BREAKING CHANGE:` in the footer to trigger a major release:

```
feat: change API signature

BREAKING CHANGE: The `processVideo` method now requires a callback parameter
```

## Examples

### Feature
```
feat: add support for custom audio volume control
```

### Bug Fix
```
fix: resolve memory leak in Android video processing
```

### Breaking Change
```
feat: redesign video processing API

BREAKING CHANGE: The `VideoProcessor` class constructor now requires configuration object
```

### With Scope
```
feat(ios): add support for HEVC video format
fix(android): resolve audio sync issues
docs(api): update method documentation
```

### With Body
```
feat: add video quality settings

Add support for custom video quality settings including:
- Resolution selection
- Bitrate control
- Frame rate adjustment

Closes #123
```

## Best Practices

1. **Use present tense**: "add feature" not "added feature"
2. **Use lowercase**: "fix bug" not "Fix Bug"
3. **No period at the end**: "add feature" not "add feature."
4. **Be descriptive**: "fix audio sync" not "fix bug"
5. **Reference issues**: "Closes #123" or "Fixes #456"

## Automated Release

- **Push to main**: Triggers release based on commit messages
- **feat**: Creates minor version (1.0.0 → 1.1.0)
- **fix**: Creates patch version (1.0.0 → 1.0.1)
- **BREAKING CHANGE**: Creates major version (1.0.0 → 2.0.0)
- **Changelog**: Automatically generated from commit messages
- **GitHub Release**: Automatically created with release notes
- **npm**: Automatically published to npm registry
