export function copyToClipboard(textToCopy: string): Promise<void> {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(textToCopy);
  }

  return new Promise((resolve, reject) => {
    const textArea = document.createElement('textarea');
    textArea.value = textToCopy;

    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';

    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    const isCopied = document.execCommand('copy');
    textArea.remove();
    if (isCopied) {
      resolve();
    } else {
      reject(new Error("The browser didn't copy the text"));
    }
  });
}
