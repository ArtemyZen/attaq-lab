(() => {
  document.querySelectorAll('[data-email-contact]').forEach(button => {
    button.addEventListener('click',async () => {
      const address = String.fromCharCode(104,101,108,108,111,64,97,116,116,97,113,108,97,98,46,99,111,109);
      const status = document.querySelector('.email-status');
      try {
        await navigator.clipboard.writeText(address);
        status.textContent = 'Email copied';
      } catch {
        status.textContent = address;
      }
    });
  });
})();
