scene('a', () => {
  pop(title('用一句话<em>抓住人</em>'), at('a1'));
});
scene('b', () => {
  const f = flow(['原因', { t: '过程', color: 'warm' }, { t: '结果', color: 'cool' }]);
  pop(f.boxes, at('b1'), { gap: .4 });
  draw(f.links, at('b1') + .3, { gap: .4 });
});
