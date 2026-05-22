const imageInput = document.getElementById('imageInput');
const preview = document.getElementById('preview');
const convertBtn = document.getElementById('convertBtn');
const statusEl = document.getElementById('status');

let selectedFiles = [];

function renderPreview(files) {
  preview.innerHTML = '';
  files.forEach((file, index) => {
    const card = document.createElement('article');
    card.className = 'card';

    const img = document.createElement('img');
    img.src = URL.createObjectURL(file);
    img.alt = `Selected image ${index + 1}`;

    const caption = document.createElement('p');
    caption.textContent = file.name;

    card.appendChild(img);
    card.appendChild(caption);
    preview.appendChild(card);
  });
}

imageInput.addEventListener('change', () => {
  selectedFiles = [...imageInput.files];
  renderPreview(selectedFiles);
  convertBtn.disabled = selectedFiles.length === 0;
  statusEl.textContent = selectedFiles.length
    ? `${selectedFiles.length} image(s) ready.`
    : 'No images selected.';
});

async function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

convertBtn.addEventListener('click', async () => {
  if (!selectedFiles.length) return;

  statusEl.textContent = 'Generating PDF...';
  convertBtn.disabled = true;

  try {
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ unit: 'pt', format: 'a4' });

    for (let i = 0; i < selectedFiles.length; i += 1) {
      const dataUrl = await fileToDataUrl(selectedFiles[i]);
      const img = new Image();

      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = dataUrl;
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const ratio = Math.min(pageWidth / img.width, pageHeight / img.height);
      const width = img.width * ratio;
      const height = img.height * ratio;
      const x = (pageWidth - width) / 2;
      const y = (pageHeight - height) / 2;

      if (i > 0) pdf.addPage();
      pdf.addImage(dataUrl, 'JPEG', x, y, width, height);
    }

    pdf.save('converted-images.pdf');
    statusEl.textContent = 'Done! Your PDF has been downloaded.';
  } catch (error) {
    console.error(error);
    statusEl.textContent = 'Could not generate PDF. Please try different images.';
  } finally {
    convertBtn.disabled = false;
  }
});
