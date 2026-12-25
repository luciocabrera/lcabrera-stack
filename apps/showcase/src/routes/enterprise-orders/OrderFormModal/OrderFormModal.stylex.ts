import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  // A constant-size dialog rather than Modal's content-hugging default, so the
  // footer sits at the same place on every tab. `maxHeight` has to be restated:
  // Modal's own `min(85vh, 600px)` cap would otherwise clamp this `height`.
  dialog: {
    height: 'min(95vh, 860px)',
    maxHeight: 'min(95vh, 860px)',
    width: 'min(90vw, 900px)',
  },
  // `scrollbarGutter: auto`: the Form takes the body's full height and scrolls
  // inside its tab panel, so the body can never scroll and its reserved gutter
  // is inline space nothing will ever use. The inline padding stays, because the
  // tab strip, the fields and the footer all start on the body's content edge.
  //
  // The block-end padding goes, so the Form's own bordered footer meets the
  // dialog edge like SidePanelFooter does. The block-start padding stays — it
  // is what keeps the tab strip off the title rule.
  flushBody: {
    scrollbarGutter: 'auto',
    paddingBlockEnd: 0,
  },
});
