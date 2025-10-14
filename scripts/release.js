#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
const currentVersion = packageJson.version;

console.log(`Current version: ${currentVersion}`);

// Get the release type from command line arguments
const releaseType = process.argv[2];

if (!['patch', 'minor', 'major', 'prerelease'].includes(releaseType)) {
  console.error('Please specify release type: patch, minor, major, or prerelease');
  console.error('Usage: node scripts/release.js <type>');
  process.exit(1);
}

try {
  // Check if working directory is clean
  const gitStatus = execSync('git status --porcelain', { encoding: 'utf8' });
  if (gitStatus.trim()) {
    console.error('Working directory is not clean. Please commit or stash your changes.');
    process.exit(1);
  }

  // Run tests
  console.log('Running tests... SKIPPED for now');
  //execSync('npm run check', { stdio: 'inherit' });

  // Update version
  console.log(`Updating version (${releaseType})...`);
  execSync(`npm version ${releaseType} --no-git-tag-version`, { stdio: 'inherit' });

  // Get new version
  const newPackageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  const newVersion = newPackageJson.version;

  console.log(`New version: ${newVersion}`);

  // Update CHANGELOG.md
  console.log('Updating CHANGELOG.md...');
  const changelogPath = 'CHANGELOG.md';
  let changelog = fs.readFileSync(changelogPath, 'utf8');
  
  const today = new Date().toISOString().split('T')[0];
  const unreleasedSection = changelog.match(/## \[Unreleased\][\s\S]*?(?=## \[|$)/);
  
  if (unreleasedSection) {
    const unreleasedContent = unreleasedSection[0];
    const versionSection = unreleasedContent.replace(
      '## [Unreleased]',
      `## [${newVersion}] - ${today}`
    );
    
    changelog = changelog.replace(unreleasedSection[0], versionSection);
    fs.writeFileSync(changelogPath, changelog);
  }

  // Build package
  console.log('Building package... SKIPPED for now');
  //execSync('npm run build', { stdio: 'inherit' });

  // Commit changes
  console.log('Committing changes...');
  execSync(`git add .`, { stdio: 'inherit' });
  execSync(`git commit -m "chore: release v${newVersion}"`, { stdio: 'inherit' });

  // Create tag
  console.log(`Creating tag v${newVersion}...`);
  execSync(`git tag v${newVersion}`, { stdio: 'inherit' });

  // Push changes and tags
  console.log('Pushing changes and tags...');
  execSync('git push origin main', { stdio: 'inherit' });
  execSync(`git push origin v${newVersion}`, { stdio: 'inherit' });

  console.log(`✅ Successfully released version ${newVersion}!`);
  console.log('The GitHub Actions workflow will automatically publish to npm.');

} catch (error) {
  console.error('Release failed:', error.message);
  process.exit(1);
}
