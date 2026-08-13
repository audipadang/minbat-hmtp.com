document.addEventListener('DOMContentLoaded', function () {
  const hamburger = document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links');
  const navbar = document.querySelector('.navbar');
  const fadeElements = document.querySelectorAll('.fade-in');

  // Mobile menu toggle
  if (hamburger) {
    hamburger.addEventListener('click', function () {
      navLinks.classList.toggle('active');
    });
  }

  // Close mobile menu when clicking a link
  document.querySelectorAll('.nav-links a').forEach(function (link) {
    link.addEventListener('click', function () {
      navLinks.classList.remove('active');
    });
  });

  // Navbar shadow on scroll
  window.addEventListener('scroll', function () {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  // Fade in elements on scroll
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, observerOptions);

  fadeElements.forEach(function (el) {
    observer.observe(el);
  });

  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        targetElement.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });

  // Sport voting functionality
  const votingContainer = document.getElementById('sport-voting');
  if (votingContainer) {
    const defaultVotes = {
      'Catur': 5,
      'Basket': 12,
      'Futsal': 18,
      'Renang': 7,
      'Kasti': 3,
      'Badminton': 10,
      'Voli': 6,
      'Sepak Bola': 15,
      'Tenis': 4,
      'Bulutangkis': 8
    };

    function getVotes() {
      const stored = localStorage.getItem('himtp_sport_votes');
      if (stored) {
        return JSON.parse(stored);
      }
      localStorage.setItem('hmtp_sport_votes', JSON.stringify(defaultVotes));
      return defaultVotes;
    }

    function saveVotes(votes) {
      localStorage.setItem('hmtp_sport_votes', JSON.stringify(votes));
    }

    function hasVoted() {
      return localStorage.getItem('hmtp_has_voted') === 'true';
    }

    function markVoted() {
      localStorage.setItem('himtp_has_voted', 'true');
    }

    function renderResults() {
      const votes = getVotes();
      const total = Object.values(votes).reduce((a, b) => a + b, 0);
      const resultDiv = document.getElementById('vote-result');
      
      if (!resultDiv) return;

      let html = '';
      const maxVotes = Math.max(...Object.values(votes));

      Object.keys(votes).sort((a, b) => votes[b] - votes[a]).forEach(function (sport) {
        const count = votes[sport];
        const percentage = total > 0 ? ((count / total) * 100).toFixed(1) : 0;
        const barWidth = maxVotes > 0 ? ((count / maxVotes) * 100) : 0;
        
        html += '<div class="vote-result-item">' +
          '<div class="vote-result-label">' + sport + '</div>' +
          '<div class="vote-result-bar-bg">' +
            '<div class="vote-result-bar" style="width: ' + barWidth + '%;">' +
              '<span class="vote-result-count">' + count + '</span>' +
            '</div>' +
          '</div>' +
          '<div style="min-width: 50px; text-align: right; font-weight: 600; color: var(--text-light);">' + percentage + '%</div>' +
        '</div>';
      });

      html += '<div class="vote-total">Total: ' + total + ' pemilih</div>';
      resultDiv.innerHTML = html;
    }

    window.submitVote = function () {
      const selected = document.querySelector('input[name="sport"]:checked');
      const resultDiv = document.getElementById('vote-result');

      if (!selected) {
        if (resultDiv) {
          resultDiv.innerHTML = '<div class="vote-warning">Silakan pilih olahraga terlebih dahulu.</div>';
        }
        return;
      }

      if (hasVoted()) {
        if (resultDiv) {
          resultDiv.innerHTML = '<div class="vote-warning">Anda sudah memberikan suara. Terima kasih!</div>' + resultDiv.innerHTML;
        }
        return;
      }

      const sport = selected.value;
      const votes = getVotes();
      votes[sport] = (votes[sport] || 0) + 1;
      saveVotes(votes);
      markVoted();

      if (resultDiv) {
        resultDiv.innerHTML = '<div class="vote-success">Terima kasih, suara Anda telah tercatat!</div>' + resultDiv.innerHTML;
      }

      renderResults();
    };

    // Initial render
    renderResults();
  }
});
