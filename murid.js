
const dataAwalMurid = [
    {id: 1, name: "Alya Putri", className: "B1", parent: "Ibu Siti", username: "ortu", password: "1234"},
    {id: 2, name: "Bima Pratama", className: "B1", parent: "Bapak Andi", username: "ortu2", password: "1234"},
    {id: 3, name: "Citra Lestari", className: "B2", parent: "Ibu Rina", username: "ortu3", password: "1234"},
    {id: 4, name: "Dafa Ramadhan", className: "B2", parent: "Bapak Rudi", username: "ortu4", password: "1234"}
];

function ambilDataMurid(kunci, nilaiAwal) {
    const data = localStorage.getItem(kunci);
    return data ? JSON.parse(data) : nilaiAwal;
}

let dataSiswa = ambilDataMurid("tk_siswa", dataAwalMurid);

if (!localStorage.getItem("tk_siswa")) {
    localStorage.setItem("tk_siswa", JSON.stringify(dataAwalMurid));
}

let dataAbsensi = ambilDataMurid("tk_absensi", {});
let dataPembayaran = ambilDataMurid("tk_pembayaran", []);

let anakLogin = null;

function amanMurid(teks) {
    return String(teks).replace(/[&<>"']/g, c => ({
        "&":"&amp;",
        "<":"&lt;",
        ">":"&gt;",
        '"':"&quot;",
        "'":"&#39;"
    })[c]);
}

function rupiahMurid(angka) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(Number(angka) || 0);
}

// LOGIN ORANG TUA
document.getElementById("formLoginMurid").addEventListener("submit", function(e) {
    e.preventDefault();

    const username = document.getElementById("usernameMurid").value.trim();
    const password = document.getElementById("passwordMurid").value;

    dataSiswa = ambilDataMurid("tk_siswa", dataAwalMurid);

    anakLogin = dataSiswa.find(item =>
        item.username === username && item.password === password
    );

    if (!anakLogin) {
        alert("Username atau password salah. Silakan hubungi Guru.");
        return;
    }

    document.getElementById("loginMurid").classList.add("hidden");
    document.getElementById("websiteMurid").classList.remove("hidden");

    document.getElementById("namaLoginMurid").textContent =
        "👤 " + anakLogin.parent;

    tampilkanDashboardMurid();
    bukaHalamanMurid("dashboardMurid");
});

// LOGOUT
function logoutMurid() {
    anakLogin = null;

    document.getElementById("websiteMurid").classList.add("hidden");
    document.getElementById("loginMurid").classList.remove("hidden");
    document.getElementById("formLoginMurid").reset();
}

// NAVIGASI
function bukaHalamanMurid(id) {
    document.querySelectorAll("#websiteMurid .halaman").forEach(el => {
        el.classList.add("hidden");
    });

    document.getElementById(id).classList.remove("hidden");

    document.querySelectorAll("#websiteMurid .menu button").forEach(el => {
        el.classList.remove("active");
    });

    const tombol = document.querySelector(
        `#websiteMurid .menu button[onclick="bukaHalamanMurid('${id}')"]`
    );

    if (tombol) tombol.classList.add("active");

    const judul = {
        dashboardMurid: "Dashboard",
        dataAnak: "Data Anak",
        absensiAnak: "Riwayat Absensi",
        pembayaranAnak: "Riwayat Pembayaran"
    };

    document.getElementById("judulMurid").textContent = judul[id];

    if (id === "dashboardMurid") tampilkanDashboardMurid();
    if (id === "dataAnak") tampilkanDataAnak();
    if (id === "absensiAnak") tampilkanRiwayatAbsensi();
    if (id === "pembayaranAnak") tampilkanRiwayatPembayaran();
}

// AMBIL DATA TERBARU
function perbaruiDataMurid() {
    dataSiswa = ambilDataMurid("tk_siswa", dataAwalMurid);
    dataAbsensi = ambilDataMurid("tk_absensi", {});
    dataPembayaran = ambilDataMurid("tk_pembayaran", []);

    if (anakLogin) {
        anakLogin = dataSiswa.find(item => item.id === anakLogin.id) || null;

        if (!anakLogin) {
            alert("Data anak sudah tidak tersedia. Silakan login kembali.");
            logoutMurid();
        }
    }
}

// DASHBOARD
function tampilkanDashboardMurid() {
    perbaruiDataMurid();

    if (!anakLogin) return;

    const semuaAbsensi = [];

    Object.keys(dataAbsensi).sort().reverse().forEach(tanggal => {
        const status = dataAbsensi[tanggal][anakLogin.id];

        if (status) {
            semuaAbsensi.push({tanggal, status});
        }
    });

    const pembayaranAnak = dataPembayaran.filter(
        item => item.siswaId === anakLogin.id
    );

    const totalBayar = pembayaranAnak.reduce(
        (sum, item) => sum + Number(item.jumlah), 0
    );

    document.getElementById("ringkasanAnak").innerHTML = `
        <h3>Halo, ${amanMurid(anakLogin.parent)}!</h3>
        <p>Selamat datang di portal informasi orang tua.</p>
        <br>
        <p><b>Nama Anak:</b> ${amanMurid(anakLogin.name)}</p>
        <p><b>Kelas:</b> ${amanMurid(anakLogin.className)}</p>
        <p><b>Total Catatan Absensi:</b> ${semuaAbsensi.length}</p>
        <p><b>Total Pembayaran:</b> ${rupiahMurid(totalBayar)}</p>
    `;
}

// DATA ANAK
function tampilkanDataAnak() {
    perbaruiDataMurid();

    if (!anakLogin) return;

    document.getElementById("detailAnak").innerHTML = `
        <p><b>Nama Siswa:</b> ${amanMurid(anakLogin.name)}</p>
        <p><b>Kelas:</b> ${amanMurid(anakLogin.className)}</p>
        <p><b>Nama Orang Tua:</b> ${amanMurid(anakLogin.parent)}</p>
    `;
}

// RIWAYAT ABSENSI
function tampilkanRiwayatAbsensi() {
    perbaruiDataMurid();

    if (!anakLogin) return;

    const baris = [];

    Object.keys(dataAbsensi).sort().reverse().forEach(tanggal => {
        const status = dataAbsensi[tanggal][anakLogin.id];

        if (status) {
            baris.push(`
                <tr>
                    <td>${amanMurid(tanggal)}</td>
                    <td>${amanMurid(status)}</td>
                </tr>
            `);
        }
    });

    document.getElementById("riwayatAbsensi").innerHTML =
        baris.length
            ? baris.join("")
            : `<tr><td colspan="2">Belum ada catatan absensi.</td></tr>`;
}

// RIWAYAT PEMBAYARAN
function tampilkanRiwayatPembayaran() {
    perbaruiDataMurid();

    if (!anakLogin) return;

    const milikAnak = dataPembayaran.filter(
        item => item.siswaId === anakLogin.id
    );

    document.getElementById("riwayatPembayaran").innerHTML =
        milikAnak.length
            ? milikAnak.map(item => `
                <tr>
                    <td>${amanMurid(item.keterangan)}</td>
                    <td>${rupiahMurid(item.jumlah)}</td>
                    <td>${amanMurid(item.tanggal)}</td>
                </tr>
            `).join("")
            : `<tr><td colspan="3">Belum ada catatan pembayaran.</td></tr>`;
}

// PERBARUI DATA SAAT DATA GURU BERUBAH
window.addEventListener("storage", function(event) {
    if (event.key && event.key.startsWith("tk_") && anakLogin) {
        perbaruiDataMurid();

        if (!anakLogin) return;

        tampilkanDashboardMurid();
        tampilkanDataAnak();
        tampilkanRiwayatAbsensi();
        tampilkanRiwayatPembayaran();
    }
});
