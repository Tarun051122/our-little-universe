/* ==========================================================================
   TARUN CHETTI — CINEMATIC PORTFOLIO INTERACTIONS
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Page Loader Dismissal
  const loader = document.getElementById('page-loader');
  if (loader) {
    setTimeout(() => {
      loader.classList.add('is-hidden');
    }, 950);
  }

  // 2. Ambient Spotlight Tracking
  const spotlight = document.getElementById('ambient-spotlight');
  if (spotlight && window.matchMedia('(pointer: fine)').matches) {
    window.addEventListener('mousemove', (e) => {
      spotlight.style.left = `${e.clientX}px`;
      spotlight.style.top = `${e.clientY}px`;
    }, { passive: true });
  }

  // 3. Subtle Hero Parallax
  const parallaxLayers = document.querySelectorAll('[data-parallax]');
  if (parallaxLayers.length > 0) {
    window.addEventListener('scroll', () => {
      const scrollY = window.scrollY;
      if (scrollY > window.innerHeight * 1.2) return;
      parallaxLayers.forEach((layer) => {
        const speed = parseFloat(layer.getAttribute('data-parallax')) || 0.2;
        layer.style.transform = `translate3d(0, ${scrollY * speed}px, 0)`;
      });
    }, { passive: true });
  }

  // 4. Scroll-Triggered Reveals
  const revealElements = document.querySelectorAll('.reveal-up');
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const delay = entry.target.getAttribute('data-delay') || 0;
          setTimeout(() => {
            entry.target.classList.add('is-visible');
          }, Number(delay));
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  revealElements.forEach((el) => revealObserver.observe(el));

  // 5. 3D Perspective Card Tilt
  const tiltCards = document.querySelectorAll('[data-tilt]');
  if (window.matchMedia('(pointer: fine)').matches) {
    tiltCards.forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-4px)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  // 6. Mobile Navigation Toggle
  const navToggle = document.getElementById('nav-toggle');
  const navLinks = document.getElementById('nav-links');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 7. Download Resume Action (Generates clean downloadable resume document)
  const downloadBtn = document.getElementById('download-resume-btn');
  if (downloadBtn) {
    downloadBtn.addEventListener('click', () => {
      const resumeText = [
        'TARUN CHETTI',
        'Kakinada, Andhra Pradesh, India',
        'chettitarun@gmail.com | +91-8522036054 | LinkedIn | GitHub',
        '',
        'PROFESSIONAL SUMMARY',
        'B.Tech Computer Science graduate with knowledge of software development, AI tools, and computer applications.',
        'Strong communication, problem-solving, teamwork, and time-management skills. Quick learner who adapts to new',
        'technologies and work environments, seeking an entry-level opportunity to apply technical skills and contribute',
        'to organizational goals.',
        '',
        'EDUCATION',
        '- Godavari Institute of Engineering and Technology (Aug 2022 - Jun 2026)',
        '  B.Tech in Computer Science and Engineering | CGPA: 7.69/10',
        '- Pragathi Junior College (Jun 2020 - May 2022)',
        '  Intermediate (MPC) | CGPA: 5.3/10',
        '',
        'TECHNICAL SKILLS',
        'Programming: Java, JavaScript',
        'Web Technologies: HTML, CSS',
        'Database: MySQL',
        'Tools: Git, GitHub, VS Code',
        'Soft Skills: Problem-Solving, Teamwork, Communication, Adaptability, Time Management',
        '',
        'INTERNSHIP EXPERIENCE',
        'AI & Machine Learning Intern - AIMERS',
        '- Developed a Telegram chatbot using the Telegram Bot API to automate user queries and reduce manual effort.',
        '- Created interactive Power BI dashboards for data visualization and data-driven decision-making.',
        '- Trained and tested a YOLOv5 object detection model using labeled data for real-time detection.',
        '',
        'Cloud Computing Intern (AWS) - APSSDC',
        '- Completed AWS training covering EC2, S3, IAM, cloud architecture, security, and deployment fundamentals.',
        '',
        'PROJECTS',
        '1. Fake Product Identification System (GitHub)',
        '   Developed an Ethereum-based DApp using Solidity and Web3.js for secure product authentication and immutable',
        '   supply chain tracking, enabling product verification in under 3 seconds.',
        '2. Spotify Clone - Music Streaming Interface (GitHub)',
        '   Developed a responsive music streaming UI with dynamic playlists and audio controls, ensuring cross-browser',
        '   compatibility across Chrome, Firefox, and Edge using HTML, CSS, and JavaScript.',
        '3. Velocity Motors - Automotive Landing Page (GitHub)',
        '   Developed a mobile-first automotive landing page using HTML, CSS, and JavaScript, featuring smooth-scroll',
        '   animations, interactive UI components, responsive design, and optimized loading performance.',
        '',
        'CERTIFICATIONS',
        '- Artificial Intelligence and Machine Learning Internship Certificate - AIMER Society.',
        '- AWS Cloud Computing Internship Certificate - APSSDC.',
        '',
        'ACTIVITIES & STRENGTHS',
        '- Sports & Leadership: Participated in inter-collegiate Kabaddi competitions, developing teamwork, discipline,',
        '  strategic thinking, and leadership skills.',
        '- Professional Strengths: Effective communication, collaboration, problem-solving, and self-directed learning,',
        '  with the ability to adapt to new technologies and work effectively with technical and non-technical teams.'
      ].join('\n');

      const blob = new Blob([resumeText], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Tarun_Chetti_Resume.txt';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
  }
});
