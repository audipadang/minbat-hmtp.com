const DB_NAME = 'hmtp_dokumentasi_db';
const DB_VERSION = 1;
const STORE_NAME = 'dokumentasi';

function openDatabase() {
  return new Promise(function (resolve, reject) {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = function () {
      reject('Gagal membuka database.');
    };
    request.onupgradeneeded = function (event) {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id', autoIncrement: true });
      }
    };
    request.onsuccess = function (event) {
      resolve(event.target.result);
    };
  });
}

function getAllItems() {
  return new Promise(function (resolve, reject) {
    openDatabase().then(function (db) {
      const transaction = db.transaction(STORE_NAME, 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.getAll();
      request.onsuccess = function () {
        resolve(request.result || []);
      };
      request.onerror = function () {
        reject('Gagal mengambil data.');
      };
    }).catch(function (err) {
      reject(err);
    });
  });
}

function addItem(item) {
  return new Promise(function (resolve, reject) {
    openDatabase().then(function (db) {
      const transaction = db.transaction(STORE_NAME, 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.add(item);
      request.onsuccess = function () {
        resolve(request.result);
      };
      request.onerror = function () {
        reject('Gagal menyimpan data.');
      };
    }).catch(function (err) {
      reject(err);
    });
  });
}

function deleteItemById(id) {
  return new Promise(function (resolve, reject) {
    openDatabase().then(function (db) {
      const transaction = db.transaction(STORE_NAME, 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.delete(id);
      request.onsuccess = function () {
        resolve();
      };
      request.onerror = function () {
        reject('Gagal menghapus data.');
      };
    }).catch(function (err) {
      reject(err);
    });
  });
}
