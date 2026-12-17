import test from 'node:test';
import assert from 'node:assert/strict';
import { navigationCommand, matchesNextSlide } from './navigation.js';

test('navigation vocale respecte les bornes', () => {
  assert.equal(navigationCommand('slide suivante', 2, 5), 3);
  assert.equal(navigationCommand('diapositive précédente', 1, 5), 1);
  assert.equal(navigationCommand('page 5', 2, 5), 5);
  assert.equal(navigationCommand('page 8', 2, 5), null);
  assert.equal(navigationCommand('on passe ensuite au sujet suivant', 2, 5), null);
});

test('suivi des mots distinctifs de la slide suivante', () => {
  assert.equal(matchesNextSlide('parlons financement bancaire', 'Financement bancaire', 'Introduction'), true);
  assert.equal(matchesNextSlide('parlons financement bancaire', 'Financement bancaire', 'Financement bancaire'), false);
});
