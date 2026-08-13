document.addEventListener('DOMContentLoaded', function () {
  const form = document.getElementById('input-form');
  const imageInput = document.getElementById('input-image');
  const preview = document.getElementById('image-preview');
  const previewImg = document.getElementById('preview-img');

  if (!form) return;

  if (imageInput && preview && previewImg) {
    imageInput.addEventListener('change', function (e) {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = function (event) {
          previewImg.src = event.target.result;
          preview.style.display = 'block';
        };
        reader.readAsDataURL(file);
      }
    });
  }

  window.resetForm = function () {
    form.reset();
    if (preview) preview.style.display = 'none';
  };

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    const title = document.getElementById('input-title').value.trim();
    const kegiatan = document.getElementById('input-kegiatan').value;
    const desc = document.getElementById('input-desc').value.trim();
    const date = document.getElementById('input-date').value;

    if (!title || !desc || !date) {
      alert('Mohon lengkapi semua field yang wajib diisi.');
      return;
    }

    function saveAndRedirect(imageData) {
      const newItem = {
        title: title,
        kegiatan: kegiatan,
        image: imageData || '',
        desc: desc,
        date: date,
        createdAt: new Date().toISOString()
      };

      addItem(newItem).then(function () {
        form.reset();
        if (preview) preview.style.display = 'none';

        alert('Data anda berhasil di simpan, lihat di data output');
        window.location.href = 'data-output.html';
      }).catch(function (err) {
        alert('Gagal menyimpan data: ' + err);
        console.error(err);
      });
    }

    if (imageInput && imageInput.files && imageInput.files[0]) {
      const file = imageInput.files[0];
      const reader = new FileReader();
      reader.onload = function (event) {
        saveAndRedirect(event.target.result);
      };
      reader.onerror = function () {
        alert('Gagal membaca file gambar.');
      };
      reader.readAsDataURL(file);
    } else {
      saveAndRedirect('');
    }
  });
});
