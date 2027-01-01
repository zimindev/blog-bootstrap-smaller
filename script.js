// The page is built from your code and shown in a frame with the sandbox attribute
const cdn = 'https://cdn.jsdelivr.net/npm/';
const codeField = document.querySelector('#code');
const frame = document.querySelector('#frame');
const output = document.querySelector('#output');
const status = document.querySelector('#status');
const sizes = document.querySelectorAll('[data-width]');

// ---- the width of the screen: a big page is made smaller to fit in the frame ----
let width = 0;

function resize() {
  const place = frame.clientWidth;
  const real = width || place;
  const scale = Math.min(1, place / real);
  output.style.width = real + 'px';
  output.style.height = frame.clientHeight / scale + 'px';
  output.style.transform = scale < 1 ? `scale(${scale})` : '';
  for (const button of sizes) button.setAttribute('aria-pressed', Number(button.dataset.width) === width);
}

for (const button of sizes) {
  button.addEventListener('click', () => {
    width = Number(button.dataset.width);
    resize();
  });
}
if (frame.clientWidth < 500) width = 0;
addEventListener('resize', resize);
resize();

// ---- the page ----
function show(styles, body) {
  output.srcdoc = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  ${styles}
  <script src="${cdn}bootstrap@5.3.9/dist/js/bootstrap.bundle.min.js"><\/script>
</head>
<body>
${body}
</body>
</html>`;
}

const page = document.querySelector('#page').innerHTML;
show('<link rel="stylesheet" href="theme.css">', page);   // the saved result, Sass is not loaded yet

// real Sass works in a separate worker, so a long build cannot hang the page
const workerCode = `
  const cdn = '${cdn}';
  let compile, files;

  async function load(address) {
    const response = await fetch(address);
    if (!response.ok) throw new Error('Did not load: ' + address);
    files = await response.json();
    importScripts(cdn + 'immutable@5.1.5/dist/immutable.min.js', cdn + 'sass@1.109.0/sass.dart.js');
    const sass = {};
    self._cliPkgExports.pop().load({ immutable: self.Immutable }, sass);
    compile = (code) => sass.compileString(code, {
      style: 'compressed',
      logger: { warn() {}, debug() {} },
      importers: [{
        canonicalize(name) {
          const path = name.replace(/^(file:\\/\\/|scss:)?\\/?/, '').replace(/^bootstrap\\/scss\\//, '');
          const last = path.lastIndexOf('/') + 1;
          const found = [path.slice(0, last) + '_' + path.slice(last) + '.scss', path + '.scss'].find((file) => file in files);
          return found ? new URL('scss:/' + found) : null;
        },
        load: (url) => ({ contents: files[url.pathname.replace(/^\\//, '')], syntax: 'scss' }),
      }],
    }).css.replace(/^\\uFEFF/, ''); // a mark for files, it breaks the first rule inside <style>
  }

  onmessage = async ({ data }) => {
    try {
      if (!compile) await load(data.files);
      postMessage({ started: true });
      postMessage({ css: compile(data.code) });
    } catch (error) {
      postMessage({ error: String(error.sassMessage || error.message || error), line: error.span?.start.line + 1 });
    }
  };
`;
const workerUrl = URL.createObjectURL(new Blob([workerCode], { type: 'text/javascript' }));
let worker, limit;

function stop(message) {
  worker?.terminate();
  worker = null;
  status.textContent = message;
}

const gzip = async (text) => (await new Response(
  new Blob([text]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()).byteLength;

function run() {
  clearTimeout(limit);
  if (!worker) {
    worker = new Worker(workerUrl);
    worker.onerror = () => stop('⛔ Sass did not load. Check the connection');
    worker.onmessage = async ({ data }) => {
      if (data.started) {
        status.textContent = 'Building…';
        limit = setTimeout(() => stop('⛔ Stopped: it took longer than 20 seconds'), 20000);
        return;
      }
      clearTimeout(limit);
      if (data.error) {
        status.textContent = `⛔ ${data.line ? `Line ${data.line}: ` : ''}${data.error}`;
        return;
      }
      show(`<style>${data.css.replaceAll('</', '<\\/')}</style>`, page);
      const kb = (bytes) => (bytes / 1024).toFixed(1) + ' KB';
      status.textContent = `Done: ${kb(new Blob([data.css]).size)}, with gzip ${kb(await gzip(data.css))}`;
    };
  }
  status.textContent = 'Loading Sass…';
  worker.postMessage({ code: codeField.value, files: new URL('bootstrap-scss.json', location.href).href });
}

document.querySelector('#run').addEventListener('click', run);
codeField.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
    event.preventDefault();
    run();
  }
});

