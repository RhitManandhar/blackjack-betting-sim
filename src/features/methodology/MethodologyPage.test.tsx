import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { STRATEGIES, STRATEGY_IDS } from '../../shared/strategies';
import { MethodologyPage } from './MethodologyPage';

// Spec 10.11: the page renders, puts the disclaimer first and names every strategy and version.

describe('MethodologyPage', () => {
  const html = renderToStaticMarkup(<MethodologyPage onBack={() => undefined} />);

  it('shows the house-edge disclaimer before any other section', () => {
    const disclaimer = html.indexOf('No betting system changes the house edge');
    expect(disclaimer).toBeGreaterThan(0);
    expect(disclaimer).toBeLessThan(html.indexOf('What a run does'));
  });

  it('names every strategy with its version identifier', () => {
    for (const id of STRATEGY_IDS) {
      expect(html).toContain(STRATEGIES[id].version);
    }
  });

  it('gives every section a heading and every table a caption', () => {
    expect(html.match(/<h3 /g)).toHaveLength(7);
    expect(html.match(/<table/g)?.length).toBe(html.match(/<caption/g)?.length);
  });
});
