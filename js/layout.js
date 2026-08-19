document.addEventListener('DOMContentLoaded', function () {
    const navContainer = document.getElementById('site-nav');
    const footerContainer = document.getElementById('site-footer');

    if (navContainer) {
        navContainer.innerHTML = `
        <nav class="navbar navbar-expand-lg navbar-dark bg-dark sticky-top navbar-shadow">
            <div class="container-fluid">
                <a class="navbar-brand fw-bold fs-5 text-warning" href="index.html">
                    <i class="fas fa-store me-2"></i>SS Material
                </a>
                <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
                    <span class="navbar-toggler-icon"></span>
                </button>
                <div class="collapse navbar-collapse" id="navbarNav">
                    <ul class="navbar-nav ms-auto">
                        <li class="nav-item"><a class="nav-link text-white" href="index.html">হোম</a></li>
                        <li class="nav-item"><a class="nav-link text-white" href="products.html">পণ্যসমূহ</a></li>
                        <li class="nav-item"><a class="nav-link text-white" href="about.html">আমাদের সম্পর্কে</a></li>
                        <li class="nav-item"><a class="nav-link text-white" href="track-order.html">অর্ডার ট্র্যাক</a></li>
                    </ul>
                </div>
            </div>
        </nav>
        `;

        const currentPage = window.location.pathname.split('/').pop() || 'index.html';
        document.querySelectorAll('#site-nav .nav-link').forEach(function (link) {
            const linkPage = link.getAttribute('href').split('/').pop();
            if (linkPage === currentPage || (currentPage === '' && linkPage === 'index.html')) {
                link.classList.remove('text-white');
                link.classList.add('active', 'text-warning');
                link.setAttribute('aria-current', 'page');
            } else {
                link.classList.remove('active', 'text-warning');
                link.classList.add('text-white');
                link.removeAttribute('aria-current');
            }
        });
    }

    if (footerContainer) {
        footerContainer.innerHTML = `
        <footer class="footer bg-dark text-white py-5">
            <div class="container">
                <div class="row mb-5">
                    <div class="col-md-3 mb-4">
                        <h5 class="mb-4 text-warning">
                            <i class="fas fa-store me-2"></i>SS Material
                        </h5>
                        <p class="text-secondary">Premium materials for your projects. Quality assured at great prices.</p>
                        <div class="social-links mt-3">
                            <a href="https://www.facebook.com/profile.php?id=61590306087437" class="text-secondary me-3"><i class="fab fa-facebook-f"></i></a>
                            <a href="#" class="text-secondary me-3"><i class="fab fa-twitter"></i></a>
                            <a href="#" class="text-secondary me-3"><i class="fab fa-instagram"></i></a>
                            <a href="https://wa.me/01761293854" class="text-secondary"><i class="fab fa-whatsapp"></i></a>
                        </div>
                    </div>
                    <div class="col-md-3 mb-4">
                        <p class="mb-4 fs-5 text-warning">দ্রুত লিংক</p>
                        <ul class="list-unstyled">
                            <li><a href="index.html" class="text-decoration-none text-secondary">হোম</a></li>
                            <li><a href="products.html" class="text-decoration-none text-secondary">পণ্যসমূহ</a></li>
                            <li><a href="about.html" class="text-decoration-none text-secondary">আমাদের সম্পর্কে</a></li>
                            <li><a href="track-order.html" class="text-decoration-none text-secondary">অর্ডার ট্র্যাক</a></li>
                        </ul>
                    </div>
                    <div class="col-md-3 mb-4">
                        <p class="mb-4 fs-5 text-warning">তথ্য</p>
                        <ul class="list-unstyled">
                            <li><a href="#" class="text-decoration-none text-secondary">প্রাইভেসি পলিসি</a></li>
                            <li><a href="#" class="text-decoration-none text-secondary">শর্তাবলী</a></li>
                            <li><a href="#" class="text-decoration-none text-secondary">রিটার্ন পলিসি</a></li>
                            <li><a href="#" class="text-decoration-none text-secondary">শিপিং তথ্য</a></li>
                        </ul>
                    </div>
                    <div class="col-md-3 mb-4">
                        <p class="mb-4 fs-5 text-warning">যোগাযোগ</p>
                        <p class="text-secondary mb-2">
                            <i class="fas fa-map-marker-alt me-2"></i>রাণীনগর, নওগাঁ-৬৫০০, বাংলাদেশ.
                        </p>
                        <p class="text-secondary mb-2">
                            <i class="fas fa-phone me-2"></i>+880 1761 293 854
                        </p>
                        <p class="text-secondary mb-0">
                            <i class="fas fa-envelope me-2"></i>sagorhossin@gmail.com
                        </p>
                    </div>
                </div>
                <hr class="bg-secondary">
                <div class="row align-items-center">
                    <div class="col-md-6">
                        <p class="text-secondary mb-0">&copy; ২০২৬ SS Material. সব অধিকার সংরক্ষিত।</p>
                    </div>
                    <div class="col-md-6 text-md-end">
                        <p class="text-secondary mb-0">উন্নততার জন্য <i class="fas fa-heart text-danger"></i> সহ ডিজাইন করা</p>
                    </div>
                </div>
            </div>
        </footer>
        `;
    }
});
