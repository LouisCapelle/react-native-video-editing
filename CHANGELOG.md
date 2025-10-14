# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.1] - 2025-10-14

### Added
- GitHub issue and PR templates for better community management
- Comprehensive CI/CD pipeline with GitHub Actions
- Security audit scripts and automated testing
- Contributing guidelines and documentation

### Changed
- Optimized package.json with proper files field and exports
- Enhanced build process with automated checks

## [1.0.0] - 2024-01-XX

### Added
- Initial release of react-native-video-editing
- iOS support with AVFoundation framework
- Android support with MediaCodec/MediaMuxer
- Audio mixing functionality preserving original video audio
- Remote audio download capability
- Automatic audio trimming to match video duration
- High-quality MP4 export
- Expo module integration with autolinking
- TypeScript support with full type definitions
- Comprehensive documentation and examples
- Cross-platform compatibility (iOS and Android)

### Features
- `mixVideoWithAudio()` method for combining video and audio
- Support for both local and remote audio URLs
- Automatic cleanup of temporary files
- Error handling with descriptive error messages
- Platform-specific optimizations

### Technical Details
- **iOS**: Uses AVFoundation, AVMutableComposition, and AVAssetExportSession
- **Android**: Uses MediaExtractor, MediaCodec, and MediaMuxer
- **Expo**: Built with Expo modules for seamless integration
- **TypeScript**: Full type safety and IntelliSense support

---

## Version Format

- **[Major.Minor.Patch]** - Release date
- **Added** - New features
- **Changed** - Changes to existing functionality
- **Deprecated** - Soon-to-be removed features
- **Removed** - Removed features
- **Fixed** - Bug fixes
- **Security** - Security improvements
