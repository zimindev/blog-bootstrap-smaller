module.exports = {
  content: ['dist/**/*.html', 'src/**/*.js'],
  css: ['dist/styles.css'],
  output: 'dist/styles.min.css',
  variables: false,
  safelist: {
    standard: ['show', 'showing', 'hiding', 'fade', 'collapse', 'collapsing', 'collapsed', 'active'],
    greedy: [/^modal/, /^offcanvas/, /^tooltip/, /^popover/, /^bs-/, /^carousel/],
  },
};
