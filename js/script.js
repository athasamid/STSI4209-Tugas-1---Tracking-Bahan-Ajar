
function redirect(path) {
    console.log(`${window.location.origin}/${path}`)
    window.location.href = `${window.location.origin}/${path}`
}

function login(e) {
    if (e) e.preventDefault()
    const email = document.getElementById("email").value
    const password = document.getElementById("password").value

    if (!email || !password) {
        showPopup("Email dan password wajib diisi")
        return;
    }

    const user = dataPengguna.find(user => user.email == email && user.password == password)

    if (!user) {
        showPopup("Email atau password yang anda masukkan salah")
        return;
    }

    localStorage.setItem("userInfo", JSON.stringify(user))
    console.log(localStorage.getItem("userInfo"))
    redirect("dashboard.html")
}

function checkLogin() {
    const userInfo = localStorage.getItem("userInfo")
    const currentPage = window.location.pathname

    const isLoginPage = ["/", "/index.html"].includes(currentPage)
    const isDashboardPage = currentPage.includes("dashboard.html")

    if (!userInfo && !isLoginPage) {
        redirect("index.html")
        return
    }

    if (userInfo && isLoginPage) {
        redirect("dashboard.html")
        return
    }
}

function showPopup(message = "", type = "error") {
    const popup = document.getElementById("popup")

    if (!popup) return

    popup.style.display = "block"
    popup.querySelector("p").textContent = message
    popup.classList.remove(type)

    popup.classList.add(type)

    setTimeout(() => {
        popup.style.display = "none"
    }, 3000)

}

function openModal(modalId) {

    document.getElementById(modalId).classList.add("show")
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove("show")
}

function prepareEditStock(kodeBarang) {

    const stockEditForm = document.getElementById("stock-edit-form")
    if (!stockEditForm) return

    const item = dataBahanAjar.find(item => item.kodeBarang == kodeBarang)
    console.log(item)
    if (!item) {
        showPopup("Bahan ajar tidak ditemukan")
        return
    }

    stockEditForm.reset()
    stockEditForm.querySelector("select").value = item.jenisBarang
    stockEditForm.querySelector("#stock-edit-kode-lokasi").value = item.kodeLokasi
    stockEditForm.querySelector("#stock-edit-kode-barang").value = item.kodeBarang
    stockEditForm.querySelector("#stock-edit-edisi-ke").value = item.edisi
    stockEditForm.querySelector("#stock-edit-name").value = item.namaBarang
    stockEditForm.querySelector("#stock-edit-quantity").value = item.stok
    stockEditForm.querySelector("#stock-edit-img-preview").src = `./assets/${item.cover}`
    stockEditForm.querySelector("#stock-edit-img-preview").style.display = "block"
    openModal('modal-edit-stock');
}

function saveEditStock(e) {
    e.preventDefault()
    const stockEditForm = document.getElementById("stock-edit-form")
    if (!stockEditForm) return

    const kodeBarang = stockEditForm.querySelector("#stock-edit-kode-barang").value
    const item = dataBahanAjar.find(item => item.kodeBarang == kodeBarang)
    if (!item) {
        showPopup("Bahan ajar tidak ditemukan")
        return
    }

    item.namaBarang = stockEditForm.querySelector("#stock-edit-name").value
    item.kodeLokasi = stockEditForm.querySelector("#stock-edit-kode-lokasi").value
    item.jenisBarang = stockEditForm.querySelector("select").value
    item.edisi = stockEditForm.querySelector("#stock-edit-edisi-ke").value
    item.stok = stockEditForm.querySelector("#stock-edit-quantity").value

    if (!stockEditForm.querySelector("#stock-edit-img-preview").src.includes("img/")) {
        item.cover = stockEditForm.querySelector("#stock-edit-img-preview").src
    }
    closeModal('modal-edit-stock')
    loadStock()
    showPopup("Perubahan berhasil disimpan", 'success')

}

function saveAddStock(e) {
    e.preventDefault()
    const stockAddForm = document.getElementById("modal-add-stock")
    if (!stockAddForm) return

    const kodeBarang = stockAddForm.querySelector("#stock-add-kode-barang").value
    const kodeLokasi = stockAddForm.querySelector("#stock-add-kode-lokasi").value
    const namaBarang = stockAddForm.querySelector("#stock-add-name").value
    const jenisBarang = stockAddForm.querySelector("select").value
    const edisi = stockAddForm.querySelector("#stock-add-edisi-ke").value
    const stok = stockAddForm.querySelector("#stock-add-quantity").value
    const cover = stockAddForm.querySelector("#stock-add-img-preview").src

    if (!kodeBarang || !namaBarang || !jenisBarang || !edisi || !stok || !cover) {
        showPopup("Semua field wajib diisi", 'warning')
        return
    }

    dataBahanAjar = [{
        kodeLokasi: kodeLokasi,
        kodeBarang: kodeBarang,
        namaBarang: namaBarang,
        jenisBarang: jenisBarang,
        edisi: edisi,
        stok: stok,
        cover: cover
    }, ...dataBahanAjar]

    closeModal('modal-add-stock')
    loadStock()
    showPopup("Bahan ajar berhasil ditambahkan", 'success')

}

function loadStock() {
    const container = document.getElementById("card-container");
    if (!container) return;

    let html = "";

    dataBahanAjar.forEach(item => {
        html += `
      <div class="item-card" onclick="prepareEditStock('${item.kodeBarang}')">
        <img src="${!item.cover.includes("img/") ? item.cover : `./assets/${item.cover}`}" alt="${item.cover}" alt="${item.namaBarang}">
        
        <div class="item-content">
          <div class="item-code">${item.kodeBarang}</div>
          <div class="item-name">${item.namaBarang}</div>
          <div class="item-stock">Stok: ${item.stok}</div>
        </div>
      </div>
    `;
    });

    container.innerHTML = html;
}

function loadSidebar() {
    const sidebarContainer = document.getElementById("sidebar-container")
    if (!sidebarContainer) return

    const currentPage = window.location.pathname

    const router = [
        { href: "dashboard.html", name: "Dashboard" },
        { href: "stock.html", name: "Informasi Bahan Ajar" },
        { href: "tracking.html", name: "Tracking Pengiriman" },
    ]

    const navItems = router.map(item => {
        return `
        <a href="${item.href}" ${currentPage == `/${item.href}` ? "class='active'" : ""}>${item.name}</a>
        `
    })
    sidebarContainer.innerHTML = `<!-- SIDEBAR -->
        <aside class="sidebar">
            <h2>SITTA</h2>

            ${navItems.join("")}

            <button onclick="logout()" class="logout">Logout</button>
        </aside>`
}

function logout() {
    localStorage.removeItem("userInfo")
    redirect("index.html")
}

function loadGreeting() {
    const user = localStorage.getItem("userInfo") ? JSON.parse(localStorage.getItem("userInfo")).nama || "Guest" : "Guest";

    const hour = new Date().getHours();

    console.log(hour)

    let greeting = ""

    if (hour < 12) greeting = "Selamat Pagi";
    else if (hour < 18) greeting = "Selamat Siang";
    else greeting = `Selamat Malam`;

    const greetingContainer = document.getElementById("greeting")
    if (!greetingContainer) return
    greetingContainer.innerHTML = `${greeting}, ${user}`
}

function goToTracking() {
    const searchDODashboard = document.getElementById("searchDODashboard").value
    if (!searchDODashboard) {
        showPopup("Masukkan nomor Delivery Order")
        return
    }

    redirect(`tracking.html?nomorDO=${searchDODashboard}`)
}



function checkTrackingPage() {
    const search = window.location.search
    const urlParams = new URLSearchParams(search)

    const nomorDO = urlParams.get("nomorDO")

    if (nomorDO) {
        const dashboardSearch = document.getElementById("searchDODashboard")

        if (dashboardSearch) {
            dashboardSearch.value = nomorDO
        }

        // Searching Tracking Data

        const trackingData = dataTracking[nomorDO]

        if (!trackingData) {
            showPopup("Nomor Delivery Order tidak ditemukan")
            return
        }

        document.getElementById("tracking-result").classList.remove("hidden");

        document.getElementById("nama").innerText = trackingData.nama;
        document.getElementById("status").innerText = trackingData.status;
        document.getElementById("ekspedisi").innerText = trackingData.ekspedisi;

        let html = "";
        trackingData.perjalanan.forEach((p, index) => {
            const isLast = index === trackingData.perjalanan.length - 1;
            html += `
    <div class="timeline-item ${isLast ? 'active' : ''}">
      <div class="timeline-dot"></div>
      <div class="timeline-content">
        <div class="timeline-time">${p.waktu}</div>
        <div class="timeline-text">${p.keterangan}</div>
      </div>
    </div>
  `;
        });

        document.getElementById("perjalanan").innerHTML = html;
    }


}


function bootstrap() {
    const dashboardSearch = document.getElementById("searchDODashboard")

    if (dashboardSearch) {
        dashboardSearch.addEventListener("keypress", (e) => {
            if (e.key == "Enter") {
                goToTracking()
            }
        })
    }

    const stockAddCover = document.getElementById("stock-add-cover")

    if (stockAddCover) {
        const previewAddStock = document.getElementById("stock-add-img-preview")
        if (!previewAddStock) return
        stockAddCover.addEventListener("change", (e) => {
            const file = e.target.files[0]
            if (!file) return

            const reader = new FileReader();
            reader.onload = function (e) {
                previewAddStock.src = e.target.result;
                previewAddStock.style.display = 'block'; // Show the image
            };
            reader.readAsDataURL(file);
        })
    }

    const stockEditCover = document.getElementById("stock-edit-cover")

    if (stockEditCover) {
        const previewEditStock = document.getElementById("stock-edit-img-preview")
        if (!previewEditStock) return
        stockEditCover.addEventListener("change", (e) => {
            const file = e.target.files[0]
            if (!file) return

            const reader = new FileReader();
            reader.onload = function (e) {
                previewEditStock.src = e.target.result;
                previewEditStock.style.display = 'block'; // Show the image
            };
            reader.readAsDataURL(file);
        })
    }

    checkLogin()
    loadSidebar()
    loadGreeting()
    loadStock()
    checkTrackingPage()
}

bootstrap()