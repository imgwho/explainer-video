// 深色底条字幕，画面复杂时更清楚
defineCaptions({ size: p => p ? 42 : 40, style: { fontWeight: 500, color: '#F9F6EF' }, inner: { background: 'var(--dark)', borderRadius: '12px', padding: '.18em .7em' } });
