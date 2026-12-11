import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { validateRepository, REPO_ROOT } from '../scripts/validate-skill.mjs';

describe('Repository Integrity, Schema, Line Budget & Adapter Parity', () => {
  it('passes all repository validation checks without errors', () => {
    const res = validateRepository(REPO_ROOT);
    assert.equal(res.valid, true, `Validation errors:\n${res.errors.join('\n')}`);
  });
});
