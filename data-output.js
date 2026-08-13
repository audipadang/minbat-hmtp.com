document.addEventListener('DOMContentLoaded', function () {
  const container = document.getElementById('output-container');
  const btnSemua = document.getElementById('btn-semua');

  if (!container) return;

  function formatDate(dateStr) {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateStr).toLocaleDateString('id-ID', options);
  }

  function formatShortDate(dateStr) {
    const options = { day: 'numeric', month: 'short', year: 'numeric' };
    return new Date(dateStr).toLocaleDateString('id-ID', options);
  }

  function isToday(dateStr) {
    const date = new Date(dateStr);
    const now = new Date();
    return date.toDateString() === now.toDateString();
  }

  function groupByDate(data) {
    const groups = {};
    data.forEach(function (item) {
      const groupKey = item.date;
      if (!groups[groupKey]) {
        groups[groupKey] = [];
      }
      groups[groupKey].push(item);
    });
    return groups;
  }

  function renderFiles(filterDate) {
    getAllItems().then(function (data) {
      const groups = groupByDate(data);

      container.innerHTML = '';

      if (data.length === 0) {
        container.innerHTML = '<div class="daftar-arsip-empty">' +
          '<div class="daftar-arsip-empty-icon">📁</div>' +
          '<h3>Belum ada data</h3>' +
          '<p>Tambahkan data terlebih dahulu di halaman Input Data.</p>' +
          '<a href="input-data.html" class="btn" style="margin-top: 1rem;">Tambah Data</a>' +
        '</div>';
        return;
      }

      let keys = Object.keys(groups).sort(function (a, b) { return new Date(b) - new Date(a); });

      if (filterDate) {
        keys = keys.filter(function (key) { return key === filterDate; });
      }

      if (keys.length === 0) {
        container.innerHTML = '<div class="daftar-arsip-empty">' +
          '<div class="daftar-arsip-empty-icon">🔍</div>' +
          '<h3>Tidak ada data</h3>' +
          '<p>Tidak ada data untuk tanggal yang dipilih.</p>' +
        '</div>';
        return;
      }

      keys.forEach(function (dateKey) {
        const items = groups[dateKey];
        const groupLabel = isToday(dateKey) ? 'Hari Ini' : formatDate(dateKey);

        const groupDiv = document.createElement('div');
        groupDiv.className = 'daftar-arsip-group visible';

        const headerDiv = document.createElement('div');
        headerDiv.className = 'daftar-arsip-date-header';
        headerDiv.innerHTML = '<span class="daftar-arsip-date-badge">' + formatShortDate(dateKey) + '</span>' +
          '<span class="daftar-arsip-date-text">' + groupLabel + '</span>' +
          '<span class="daftar-arsip-count">' + items.length + ' file</span>';
        groupDiv.appendChild(headerDiv);

        const listDiv = document.createElement('div');
        listDiv.className = 'daftar-arsip-list';

        items.forEach(function (item) {
          const itemDiv = document.createElement('div');
          itemDiv.className = 'daftar-arsip-item visible';
          itemDiv.style.cursor = 'pointer';
          itemDiv.onclick = function () {
            showDetail(item);
          };

          const imgHtml = item.image ? '<img src="' + item.image + '" alt="' + item.title + '" class="daftar-arsip-item-img" loading="lazy" onerror="this.style.display=\'none\'">' : '<div class="daftar-arsip-item-img" style="display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#f3f4f6,#e5e7eb);color:#9ca3af;font-size:3rem;">📄</div>';

          itemDiv.innerHTML = '<button class="daftar-arsip-item-delete" onclick="deleteKegiatan(event, ' + item.id + ')">✕</button>' +
            imgHtml +
            '<div class="daftar-arsip-item-body">' +
              '<div class="daftar-arsip-item-meta">' +
                '<span class="daftar-arsip-item-category">' + item.kegiatan + '</span>' +
              '</div>' +
              '<h3 class="daftar-arsip-item-title">' + item.title + '</h3>' +
              '<p class="daftar-arsip-item-desc">' + item.desc + '</p>' +
            '</div>';

          listDiv.appendChild(itemDiv);
        });

        groupDiv.appendChild(listDiv);
        container.appendChild(groupDiv);
      });
    }).catch(function (err) {
      console.error('Gagal memuat daftar arsip:', err);
      container.innerHTML = '<div class="daftar-arsip-empty">' +
        '<div class="daftar-arsip-empty-icon">⚠️</div>' +
        '<h3>Gagal memuat data</h3>' +
        '<p>Terjadi kesalahan saat memuat arsip.</p>' +
      '</div>';
    });
  }

  window.deleteKegiatan = function (event, id) {
    event.stopPropagation();
    if (confirm('Yakin ingin menghapus data kegiatan ini?')) {
      deleteItemById(id).then(function () {
        alert('Data berhasil dihapus!');
        renderFiles(null);
      }).catch(function (err) {
        alert('Gagal menghapus data: ' + err);
        console.error(err);
      });
    }
  };

  window.showDetail = function (item) {
    const modal = document.createElement('div');
    modal.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.7);display:flex;align-items:center;justify-content:center;z-index:9999;padding:2rem;';
    modal.onclick = function (e) {
      if (e.target === modal) modal.remove();
    };

    const content = document.createElement('div');
    content.style.cssText = 'background:#fff;border-radius:16px;max-width:700px;width:100%;max-height:90vh;overflow-y:auto;padding:2rem;position:relative;';

    const closeBtn = document.createElement('button');
    closeBtn.innerHTML = '✕';
    closeBtn.style.cssText = 'position:absolute;top:1rem;right:1rem;background:none;border:none;font-size:1.5rem;cursor:pointer;color:#6b7280;';
    closeBtn.onclick = function () { modal.remove(); };
    content.appendChild(closeBtn);

    const imgHtml = item.image ? '<img src="' + item.image + '" alt="' + item.title + '" style="width:100%;max-height:300px;object-fit:cover;border-radius:12px;margin-bottom:1.5rem;">' : '';

    content.innerHTML += imgHtml +
      '<h2 style="color:var(--primary);margin-bottom:0.5rem;">' + item.title + '</h2>' +
      '<p style="color:var(--accent);font-weight:600;margin-bottom:1rem;">' + item.kegiatan + '</p>' +
      '<p style="color:var(--text-light);margin-bottom:0.5rem;"><strong>Tanggal:</strong> ' + formatDate(item.date) + '</p>' +
      '<p style="color:var(--text-light);line-height:1.8;margin-top:1rem;">' + item.desc + '</p>';

    modal.appendChild(content);
    document.body.appendChild(modal);
  };

  if (btnSemua) {
    btnSemua.classList.add('active');
    btnSemua.addEventListener('click', function () {
      renderFiles(null);
    });
  }

  renderFiles(null);
});
