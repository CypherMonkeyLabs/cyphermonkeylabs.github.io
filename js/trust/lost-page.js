// Keep the 404 independent of cached boot modules that clear the static list.
import { mountSnapshotDirectory } from './lost.js?recovery=3';
import { mountFooter } from './footer.js?recovery=2';
import { strings } from './copy.js';

mountSnapshotDirectory(document.getElementById('lost-root'));
const footer = document.getElementById('footer-root');
if (strings('en').licenseBrand && !footer.contains(document.activeElement)) {
  mountFooter(footer);
}
