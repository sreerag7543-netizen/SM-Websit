const STORAGE_KEY = "successMatesEnrollments";

const courseDetails = {
  bank: {
    title: "Bank Exams Coaching",
    icon: "fa-solid fa-building-columns",
    intro: "Achieve your dream of a secure banking career with our comprehensive preparation programs.",
    points: [
      "Expert coaching for IBPS PO/Clerk, SBI PO/Clerk, and RBI Assistant exams.",
      "Rigorous training covering NABARD and other prominent banking examinations.",
      "Focus on speed, accuracy, and foundational clarity to crack competitive banking rounds."
    ]
  },
  ssc: {
    title: "SSC (Staff Selection Commission)",
    icon: "fa-solid fa-landmark",
    intro: "Step into prestigious government services through our highly structured SSC coaching modules.",
    points: [
      "Dedicated batches for SSC CGL, CHSL, MTS, and GD Constable exams.",
      "Specialized guidance for Stenographer and Delhi Police recruitment tests.",
      "In-depth coverage of the complete syllabus with updated study materials and tricks."
    ]
  },
  railway: {
    title: "Railway Exams Coaching",
    icon: "fa-solid fa-train-subway",
    intro: "Secure your position in Indian Railways with our result-oriented learning strategies.",
    points: [
      "Focused training for RRB NTPC, Group D, RRB ALP, and RRB JE.",
      "Comprehensive coverage of technical and non-technical railway exam syllabi.",
      "Strategic mock tests designed strictly according to the latest RRB patterns."
    ]
  },
  insurance: {
    title: "Insurance Exams Coaching",
    icon: "fa-solid fa-shield-heart",
    intro: "Build a successful professional career in the booming insurance sector with our expert guidance.",
    points: [
      "Intensive coaching for LIC AAO, LIC ADO, and general LIC recruitment exams.",
      "Specialized preparation modules for NIACL AO and other top insurance tests.",
      "Thorough conceptual training on insurance awareness, analytical skills, and general aptitude."
    ]
  }
};

const qs = (selector, scope = document) => scope.querySelector(selector);
const qsa = (selector, scope = document) => [...scope.querySelectorAll(selector)];

function readEnrollments() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function writeEnrollments(enrollments) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(enrollments));
}

function initNavigation() {
  const header = qs("[data-header]");
  const toggle = qs(".nav-toggle");
  const links = qs("[data-nav-links]");

  const syncHeader = () => {
    header?.classList.toggle("scrolled", window.scrollY > 16);
  };

  syncHeader();
  window.addEventListener("scroll", syncHeader, { passive: true });

  toggle?.addEventListener("click", () => {
    const isOpen = links.classList.toggle("is-open");
    toggle.classList.toggle("is-open", isOpen);
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  qsa(".nav-links a").forEach((link) => {
    link.addEventListener("click", () => {
      links?.classList.remove("is-open");
      toggle?.classList.remove("is-open");
      toggle?.setAttribute("aria-expanded", "false");
    });
  });
}

function initRevealAnimations() {
  const elements = qsa(".reveal");
  if (!("IntersectionObserver" in window)) {
    elements.forEach((element) => element.classList.add("visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  elements.forEach((element) => observer.observe(element));
}

function initCounters() {
  const counters = qsa("[data-count]");
  let started = false;

  const runCounters = () => {
    if (started) return;
    started = true;

    counters.forEach((counter) => {
      const target = Number(counter.dataset.count || 0);
      const suffix = target === 100 ? "%+" : "+";
      const start = performance.now();
      const duration = 1200;

      const tick = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        counter.textContent = `${Math.round(target * eased)}${suffix}`;
        if (progress < 1) requestAnimationFrame(tick);
      };

      requestAnimationFrame(tick);
    });
  };

  const stats = qs(".hero-stats");
  if (!stats || !("IntersectionObserver" in window)) {
    runCounters();
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        runCounters();
        observer.disconnect();
      }
    },
    { threshold: 0.4 }
  );

  observer.observe(stats);
}

function initCourseModal() {
  const modal = qs("[data-modal]");
  if (!modal) return;

  const title = qs("#modalTitle", modal);
  const intro = qs("[data-modal-intro]", modal);
  const points = qs("[data-modal-points]", modal);
  const icon = qs("[data-modal-icon]", modal);
  const enroll = qs("[data-modal-enroll]", modal);

  const closeModal = () => {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
  };

  const openModal = (courseKey) => {
    const course = courseDetails[courseKey];
    if (!course) return;

    title.textContent = course.title;
    intro.textContent = course.intro;
    icon.innerHTML = `<i class="${course.icon}" aria-hidden="true"></i>`;
    points.innerHTML = course.points.map((point) => `<li>${point}</li>`).join("");
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
  };

  qsa(".course-open").forEach((button) => {
    button.addEventListener("click", () => openModal(button.dataset.course));
  });

  qsa("[data-modal-close]", modal).forEach((close) => close.addEventListener("click", closeModal));
  enroll?.addEventListener("click", closeModal);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal.classList.contains("is-open")) closeModal();
  });
}

function initEnrollmentForm() {
  const form = qs("#studentForm");
  const status = qs("#formStatus");
  if (!form) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const enrollment = {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      name: String(formData.get("name") || "").trim(),
      age: String(formData.get("age") || "").trim(),
      phone: String(formData.get("phone") || "").trim(),
      course: String(formData.get("course") || "").trim(),
      address: String(formData.get("address") || "").trim(),
      submittedAt: new Date().toISOString()
    };

    const phoneDigits = enrollment.phone.replace(/\D/g, "");
    const isComplete = Object.values(enrollment).every(Boolean);

    if (!isComplete || phoneDigits.length < 10) {
      status.textContent = "Please enter valid student details.";
      status.classList.add("error");
      return;
    }

    const enrollments = readEnrollments();
    enrollments.unshift(enrollment);
    writeEnrollments(enrollments);
    form.reset();
    status.textContent = "Enrollment submitted successfully.";
    status.classList.remove("error");
  });
}

function initBrochure() {
  const button = qs("[data-brochure]");
  button?.addEventListener("click", () => {
    const lines = [
      ["Success Mates", 26],
      ["YOUR SUCCESS, OUR MISSION", 14],
      ["From Basic to Selection, We Are With You, Every Step!", 12],
      ["", 12],
      ["Competitive Exam Coaching Center - Karunagappally, Kerala", 13],
      ["", 12],
      ["Courses Offered", 16],
      ["1. Bank Exams Coaching: IBPS PO/Clerk, SBI PO/Clerk, RBI Assistant, NABARD.", 11],
      ["2. SSC Coaching: SSC CGL, CHSL, MTS, GD Constable, Stenographer, Delhi Police.", 11],
      ["3. Railway Exams Coaching: RRB NTPC, Group D, ALP, and RRB JE.", 11],
      ["4. Insurance Exams Coaching: LIC AAO, LIC ADO, NIACL AO, insurance awareness.", 11],
      ["", 12],
      ["Why Choose Us", 16],
      ["Expert faculties, complete syllabus coverage, regular test series, mock interview sessions,", 11],
      ["mentor support, and computer lab facility for CBT practice.", 11],
      ["", 12],
      ["Contact", 16],
      ["Phone: +91 82810 81297, +91 94475 28700", 11],
      ["Address: College of English Building, Near District Cooperative Bank,", 11],
      ["Karunagappally, Kollam - 690518, Kerala, India", 11]
    ];

    const pdf = buildSimplePdf(lines);
    const blob = new Blob([pdf], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "success-mates-brochure.pdf";
    link.click();
    URL.revokeObjectURL(url);
  });
}

function escapePdfText(text) {
  return String(text).replaceAll("\\", "\\\\").replaceAll("(", "\\(").replaceAll(")", "\\)");
}

function buildSimplePdf(lines) {
  let y = 790;
  const stream = lines
    .map(([text, size]) => {
      const currentY = y;
      y -= text ? size + 9 : 14;
      return `BT /F1 ${size} Tf 52 ${currentY} Td (${escapePdfText(text)}) Tj ET`;
    })
    .join("\n");

  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`
  ];

  let pdf = "%PDF-1.4\n";
  const offsets = [0];

  objects.forEach((object, index) => {
    offsets.push(pdf.length);
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });

  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.slice(1).forEach((offset) => {
    pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  });
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  return pdf;
}

document.addEventListener("DOMContentLoaded", () => {
  initNavigation();
  initRevealAnimations();
  initCounters();
  initCourseModal();
  initEnrollmentForm();
  initBrochure();
});
