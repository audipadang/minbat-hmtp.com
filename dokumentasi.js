document.addEventListener('DOMContentLoaded', function () {
  const container = document.getElementById('dokumentasi-container');

  if (!container) return;

  function formatDate(dateStr) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateStr).toLocaleDateString('id-ID', options);
  }

  window.handleUpload = function (input) {
    const file = input.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (event) {
      const newItem = {
        title: file.name,
        desc: 'Foto diunggah pada ' + new Date().toLocaleDateString('id-ID'),
        image: event.target.result,
        date: new Date().toISOString().split('T')[0],
        createdAt: new Date().toISOString()
      };

      addItem(newItem).then(function () {
        alert('Foto berhasil ditambahkan!');
        renderGallery();
      }).catch(function (err) {
        alert('Gagal menambahkan foto: ' + err);
        console.error(err);
      });
    };
    reader.readAsDataURL(file);
  };

  function renderGallery() {
    getAllItems().then(function (data) {
      container.innerHTML = '';

      if (data.length === 0) {
        container.innerHTML = '<div class="daftar-arsip-empty">' +
          '<div class="daftar-arsip-empty-icon">📁</div>' +
          '<h3>Belum ada dokumentasi</h3>' +
          '<p>Klik tombol Unggah Foto di atas untuk menambahkan foto pertama.</p>' +
        '</div>';
        return;
      }

      const grid = document.createElement('div');
      grid.className = 'gallery-grid';

      data.forEach(function (item) {
        const card = document.createElement('div');
        card.className = 'gallery-item visible';

        const imgWrapper = item.image ? '<div class="gallery-img-wrapper"><img src="' + item.image + '" alt="' + item.title + '" loading="lazy" onerror="this.style.display=\'none\'"><button class="delete-x" onclick="deletePhoto(' + item.id + ')">✕</button></div>' : '<div class="gallery-img-placeholder">📄</div>';

        card.innerHTML = imgWrapper +
          '<div class="gallery-info">' +
            '<h4>' + item.title + '</h4>' +
            '<p>' + item.desc + '</p>' +
            '<p style="font-size:0.8rem;color:var(--text-light);margin-top:0.5rem;">' + formatDate(item.date) + '</p>' +
          '</div>';

        grid.appendChild(card);
      });

      container.appendChild(grid);
    }).catch(function (err) {
      console.error('Gagal memuat dokumentasi:', err);
      container.innerHTML = '<div class="daftar-arsip-empty">' +
        '<div class="daftar-arsip-empty-icon">⚠️</div>' +
        '<h3>Gagal memuat data</h3>' +
        '<p>Terjadi kesalahan saat memuat dokumentasi.</p>' +
      '</div>';
    });
  }

  window.deletePhoto = function (id) {
    if (confirm('Yakin ingin menghapus foto ini?')) {
      deleteItemById(id).then(function () {
        alert('Foto berhasil dihapus!');
        renderGallery();
      }).catch(function (err) {
        alert('Gagal menghapus foto: ' + err);
        console.error(err);
      });
    }
  };

  renderGallery();
});
