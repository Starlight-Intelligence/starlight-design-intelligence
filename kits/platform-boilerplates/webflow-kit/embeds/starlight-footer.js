(function () {
  function initStarlightBrandSwitchers() {
    var buttons = document.querySelectorAll('[data-sl-switch]');
    var root = document.querySelector('[data-sl-brand]');
    if (!root || !buttons.length) return;

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var nextBrand = btn.getAttribute('data-sl-switch');
        if (!nextBrand) return;
        root.setAttribute('data-sl-brand', nextBrand);
        buttons.forEach(function (other) {
          other.setAttribute('aria-pressed', other === btn ? 'true' : 'false');
        });
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initStarlightBrandSwitchers);
  } else {
    initStarlightBrandSwitchers();
  }
})();
