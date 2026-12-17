export const RELEASE_VERSION = '1.0.0';

export const RELEASES_REPO_URL = 'https://github.com/xevesklabs/FlowState-Releases';
export const RELEASE_TAG_URL = `${RELEASES_REPO_URL}/releases/tag/v${RELEASE_VERSION}`;
export const NSIS_DOWNLOAD_URL = `${RELEASES_REPO_URL}/releases/download/v${RELEASE_VERSION}/FlowState_${RELEASE_VERSION}_x64-setup.exe`;
export const MSI_DOWNLOAD_URL = `${RELEASES_REPO_URL}/releases/download/v${RELEASE_VERSION}/FlowState_${RELEASE_VERSION}_x64_en-US.msi`;

export const ISSUES_URL = `${RELEASES_REPO_URL}/issues`;

export const BUG_REPORT_URL =
  `${RELEASES_REPO_URL}/issues/new?` +
  new URLSearchParams({
    title: '[Bug] ',
    body: [
      '### Environment',
      `- FlowState version: v${RELEASE_VERSION}`,
      '- Windows version (10 / 11): ',
      '- Installer used (.exe NSIS / .msi): ',
      '',
      '### What happened?',
      '',
      '',
      '### Steps to reproduce',
      '1. ',
      '2. ',
      '',
      '### Expected behavior',
      '',
    ].join('\n'),
  }).toString();

export const FEATURE_SUGGESTION_URL =
  `${RELEASES_REPO_URL}/issues/new?` +
  new URLSearchParams({
    title: '[Suggestion] ',
    body: [
      '### Workflow or problem',
      'Describe the workflow friction or usability improvement you would find helpful in FlowState.',
      '',
      '### Suggested improvement',
      '',
    ].join('\n'),
  }).toString();

export const GENERAL_FEEDBACK_URL =
  `${RELEASES_REPO_URL}/issues/new?` +
  new URLSearchParams({
    title: '[Feedback] ',
    body: [
      '### FlowState Version',
      `v${RELEASE_VERSION}`,
      '',
      '### Feedback',
      '',
    ].join('\n'),
  }).toString();
