import { LINKS } from './copy.js';

// Keep the public destination independent of all draft fields.
export function buildPublicIssueUrl() {
  return LINKS.issueNew;
}
