// ==UserScript==
// @name         Pepperland Mods — Test Badge
// @namespace    pepperland-mods
// @version      1.0.0
// @description  Mod de prueba: confirma que el flujo push -> Tampermonkey -> panel funciona. No modifica nada del panel.
// @author       Fede Hartman
// @match        https://radio.hartman.works/*
// @updateURL    https://raw.githubusercontent.com/fedehartman1981/pepperland-radio/main/mods/00-test-badge/pepperland-test-badge.user.js
// @downloadURL  https://raw.githubusercontent.com/fedehartman1981/pepperland-radio/main/mods/00-test-badge/pepperland-test-badge.user.js
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  const badge = document.createElement('div');
  badge.textContent = 'Pepperland Mods ✓ v1.0.0';
  badge.style.position = 'fixed';
  badge.style.bottom = '12px';
  badge.style.right = '12px';
  badge.style.zIndex = '999999';
  badge.style.padding = '6px 12px';
  badge.style.borderRadius = '6px';
  badge.style.background = '#1b1b1b';
  badge.style.color = '#f5f5f5';
  badge.style.fontFamily = 'system-ui, sans-serif';
  badge.style.fontSize = '12px';
  badge.style.boxShadow = '0 2px 6px rgba(0,0,0,0.3)';
  badge.style.pointerEvents = 'none';
  badge.style.opacity = '0.85';

  document.addEventListener('DOMContentLoaded', () => {
    document.body.appendChild(badge);
  });

  if (document.body) {
    document.body.appendChild(badge);
  }
})();
