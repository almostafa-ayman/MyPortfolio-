// ════════════════════════════════════════════════
//  firebase-loader.js  — ضعه في مجلد js/
//  أضف هذا السكريبت في index.html قبل </body>
// ════════════════════════════════════════════════

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, doc, getDoc, collection, getDocs, orderBy, query, setDoc, increment } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// ─── إعداد Firebase ───────────────────────────────
const firebaseConfig = {
  apiKey:            "AIzaSyAflA87hF53F8l1E0tVaL3fW-zXinU_1U8",
  authDomain:        "myportfolio-admin-82f1a.firebaseapp.com",
  projectId:         "myportfolio-admin-82f1a",
  storageBucket:     "myportfolio-admin-82f1a.firebasestorage.app",
  messagingSenderId: "98105944650",
  appId:             "1:98105944650:web:3400602490e649eaf554b3",
};

const app = initializeApp(firebaseConfig);
const db  = getFirestore(app);

// ════════════════════════════════════════════════
//  1. تحميل النصوص الثابتة (hero + about)
// ════════════════════════════════════════════════
async function loadHeroContent() {
  try {
    const snap = await getDoc(doc(db, "site_content", "hero"));
    if (!snap.exists()) return;
    const d = snap.data();

    if (d.name) setText("hero-name", d.name);
    
    if (d.typedStrings) {
      const el = document.querySelector("#typed-text");
      if (el && window._typedInstance) window._typedInstance.destroy();
      if (typeof Typed !== "undefined" && d.typedStrings.length) {
        window._typedInstance = new Typed("#typed-text", {
          strings: d.typedStrings,
          typeSpeed: 60, backSpeed: 40, loop: true,
        });
      }
    }
    
    if (d.email) {
      setText("hero-email", d.email); 
      updateAllElements(".sync-email", d.email, "mailto:"); 
    }
    
    if (d.phone) {
      setText("hero-phone", d.phone); 
      updateAllElements(".sync-phone", d.phone, "tel:"); 
    }
    
    if (d.location) setText("hero-location", d.location);
  } catch (err) {
    console.error("خطأ في تحميل hero:", err);
  }
}

async function loadAboutContent() {
  try {
    const snap = await getDoc(doc(db, "site_content", "about"));
    if (!snap.exists()) return;
    const d = snap.data();
    if (d.bio) setHTML("about-bio", d.bio);
  } catch (err) {
    console.error("خطأ في تحميل about:", err);
  }
}

// ════════════════════════════════════════════════
//  2. تحميل بطاقات "What I Do" (services)
// ════════════════════════════════════════════════
async function loadServices() {
  try {
    const q = query(collection(db, "services"), orderBy("order"));
    const snap = await getDocs(q);
    if (snap.empty) return;

    const container = document.getElementById("services-container");
    if (!container) return;
    container.innerHTML = "";

    snap.forEach(docSnap => {
      const s = docSnap.data();
      container.innerHTML += `
        <div class="relative w-full sm:w-[45%] md:w-[30%] h-[400px] flex items-center justify-center card" data-aos="fade-up">
          <div class="absolute top-0 left-0 w-full h-full bg-[#340F64]/70 rounded-lg blur-[80px]"></div>
          <div class="relative bg-gradient-to-b from-[#552296] to-[#000000] border-[1.5px] border-purple-600 w-full h-full rounded-lg shadow-lg flex flex-col items-center justify-start text-white p-4 pt-[40px]">
            <i class="${s.icon || 'fas fa-star'} text-[#9747FF] absolute top-[10px] left-[10px]" style="font-size:30px;"></i>
            <h2 class="text-lg font-bold mt-[5%]">${s.title || ''}</h2>
            <p dir="rtl" class="mt-5 text-center px-2">${s.description || ''}</p>
          </div>
        </div>`;
    });
  } catch (err) {
    console.error("خطأ في تحميل services:", err);
  }
}

// ════════════════════════════════════════════════
//  3. تحميل بطاقات المشاريع (projects) — الكاروسيل
// ════════════════════════════════════════════════
let currentAngle = 0; // زاوية الدوران الحالية

async function loadProjects() {
  try {
    const q = query(collection(db, "projects"), orderBy("order"));
    const snap = await getDocs(q);

    const rotator = document.getElementById("carousel-rotator");
    if (!rotator) return;

    rotator.innerHTML = "";

    if (snap.empty) {
      rotator.innerHTML = `<p class="text-gray-400 text-center">لا توجد مشاريع حالياً.</p>`;
      return;
    }

    // تعريف مصفوفة المشاريع بشكل صحيح للحد من خطأ ReferenceError
    const projects = [];
    snap.forEach(doc => projects.push(doc.data()));

    const total = projects.length;
    const angleStep = 360 / total; 
    const radius = Math.max(390, total * 90); 

    projects.forEach((p, index) => {
      const cardAngle = index * angleStep;
      const img1 = p.image || p.image1 || 'images/5.png';
      const img2 = p.image2 || 'images/4.png';
      
      const cardHTML = `
        <div class="absolute inset-0 w-full h-full card-item group/card" 
             data-index="${index}"
             style="transform: rotateY(${cardAngle}deg) translateZ(${radius}px);">
          
          <div class="card-inner-box relative w-full h-full rounded-[24px] px-5 py-[7%] flex flex-col justify-between overflow-hidden
                      bg-gradient-to-b from-[#200A40]/90 via-[#0F0324]/95 to-[#070112]/98
                      backdrop-blur-2xl border border-purple-500/30 shadow-[0_15px_35px_rgba(0,0,0,0.8)]
                      transition-all duration-500 ease-out hover:border-purple-400/80">
            
            <div class="absolute -top-16 -left-16 w-36 h-36 bg-purple-600/25 rounded-full blur-[50px] pointer-events-none"></div>

            <div>
              <div class="flex justify-between items-center mb-2">
                <span class="text-[10px] font-extrabold tracking-widest uppercase px-2.5 py-0.5 rounded-full bg-purple-900/50 text-purple-300 border border-purple-500/30">
                  ${p.category || 'PROJECT'}
                </span>
                <span class="text-xs text-purple-400/60 font-mono font-semibold">#0${index + 1}</span>
              </div>

              <div class="grid grid-cols-2 gap-2 mb-3 h-32">
                <div class="relative rounded-xl overflow-hidden border border-purple-500/25 bg-black/50">
                  <img src="${img1}" alt="${p.title || ''}" class="w-full h-full object-cover transition-transform duration-700 ease-out group-hover/card:scale-110">
                </div>
                <div class="relative rounded-xl overflow-hidden border border-purple-500/25 bg-black/50">
                  <img src="${img2}" alt="${p.title || ''}" class="w-full h-full object-cover transition-transform duration-700 ease-out group-hover/card:scale-110">
                </div>
              </div>

              <h3 class="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white via-purple-100 to-purple-300 mb-1.5 leading-snug">
                ${p.title || 'اسم المشروع'}
              </h3>

              <p class="text-gray-300/90 text-xs leading-relaxed line-clamp-3 font-light" dir="rtl">
                ${p.description || 'وصف مختصر للمشروع.'}
              </p>
            </div>

            <div class="pt-2 border-t border-purple-900/40 flex items-center justify-between mt-auto z-10">
              ${p.link ? `
                <a href="${p.link}" target="_blank" 
                   class="relative inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold text-white
                          bg-gradient-to-r from-[#9747FF] to-[#6A0DAD] hover:from-purple-500 hover:to-indigo-600
                          shadow-[0_0_12px_rgba(151,71,255,0.5)] transition-all duration-300 hover:scale-105 active:scale-95 group/btn">
                  <span>See More</span>
                  <i class="fas fa-arrow-right text-[10px] transition-transform duration-300 group-hover/btn:translate-x-1"></i>
                </a>
              ` : '<div></div>'}

              ${p.github ? `
                <a href="${p.github}" target="_blank" title="GitHub Repository"
                   class="w-8 h-8 rounded-full bg-purple-950/60 border border-purple-500/30 flex items-center justify-center text-purple-300 hover:text-white hover:bg-purple-600/50 transition-all duration-300">
                  <i class="fab fa-github text-sm"></i>
                </a>
              ` : ''}
            </div>

          </div>

        </div>`;

      rotator.innerHTML += cardHTML;
    });

    setup3DCarouselButtons(angleStep, total);
    updateCardEffects(angleStep, total);

  } catch (err) {
    console.error("خطأ في تحميل المشاريع:", err);
  }
}
// ════════════════════════════════════════════════
//  4. تحميل المهارات (skills)
// ════════════════════════════════════════════════
async function loadSkills() {
  try {
    const q = query(collection(db, "skills"), orderBy("order"));
    const snap = await getDocs(q);

    const techContainer = document.getElementById("tech-skills-container");
    const socialContainer = document.getElementById("social-skills-container");
    const aboutSkillsContainer = document.getElementById("top-about-skills");

    if (techContainer) techContainer.innerHTML = "";
    if (socialContainer) socialContainer.innerHTML = "";
    if (aboutSkillsContainer) aboutSkillsContainer.innerHTML = "";

    if (snap.empty) return;

    const allSkills = [];

    snap.forEach(docSnap => {
      const s = docSnap.data();
      const pct = s.percentage || 0;
      const name = s.name || '';
      const category = s.category || '';

      // حفظ جميع المهارات في مصفوفة لترتيبها حسب الأفضلية
      allSkills.push({ name, pct, category });

      // المهارات الاجتماعية (قسم Skills)
      if (category === "social") {
        const socialHTML = `
          <div class="text-center flex flex-col items-center">
              <div class="relative w-[120px] h-[120px] flex items-center justify-center mb-4">
                  <svg class="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                      <path class="text-gray-800" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" stroke-width="3.5" />
                      <path style="color: #a100f8;" stroke-dasharray="${pct}, 100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" />
                  </svg>
                  <div class="absolute inset-0 flex items-center justify-center text-xl font-bold text-white">${pct}%</div>
              </div>
              <p class="text-lg text-purple-200">${name}</p>
          </div>`;
        if (socialContainer) socialContainer.innerHTML += socialHTML;
      } 
      // المهارات التقنية (قسم Skills)
      else {
        const techHTML = `
          <div class="mb-6">
              <div class="flex justify-between items-center mb-2">
                  <p class="text-lg text-purple-200">${name}</p>
                  <p class="text-sm text-purple-400">${pct}%</p>
              </div>
              <div class="w-full bg-gray-800 rounded-full h-3">
                  <div class="h-3 rounded-full" style="width: ${pct}%; background-color: #a100f8;"></div>
              </div>
          </div>`;
        if (techContainer) techContainer.innerHTML += techHTML;
      }
    });

    // ترتيب المهارات تنازلياً وأخذ أعلى 4 مهارات وعرض أسمائها فقط في قسم About
    if (aboutSkillsContainer && allSkills.length > 0) {
      const top4Skills = allSkills.sort((a, b) => b.pct - a.pct).slice(0, 4);
      top4Skills.forEach(s => {
        aboutSkillsContainer.innerHTML += `
          <span class="skill-tag inline-block px-3 py-1.5 m-1 border border-[#FFC3C3] bg-transparent text-white rounded transition-all duration-300 hover:bg-[#FFC3C3] hover:text-black" style="border-width: 1.5px;">
            ${s.name}
          </span>`;
      });
    }

  } catch (err) {
    console.error("خطأ في تحميل skills:", err);
  }
}
// ════════════════════════════════════════════════
//  5. تشغيل حركات التعبئة (دالة واحدة فقط وموحدة)
// ════════════════════════════════════════════════
function animateSkillBars() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        
        if (el.classList.contains('skill-bar')) {
          el.style.transition = "width 1.5s cubic-bezier(0.25, 1, 0.5, 1)";
          el.style.width = el.dataset.width;
        } 
        else if (el.classList.contains('circular-bar')) {
          el.style.transition = "stroke-dasharray 1.6s cubic-bezier(0.25, 1, 0.5, 1)";
          const targetPercent = el.dataset.percentage;
          el.setAttribute('stroke-dasharray', `${targetPercent}, 100`);
        }
        
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.2 });

  document.querySelectorAll(".skill-bar, .circular-bar").forEach(b => observer.observe(b));
}

// ════════════════════════════════════════════════
//  6. أدوات مساعدة وتشغيل الموقع
// ════════════════════════════════════════════════
function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}
function setHTML(id, value) {
  const el = document.getElementById(id);
  if (el) el.innerHTML = value;
}

function updateAllElements(selector, value, linkPrefix) {
  const elements = document.querySelectorAll(selector);
  elements.forEach(el => {
    el.textContent = value;
    if (el.tagName.toLowerCase() === 'a' && linkPrefix) {
      el.href = linkPrefix + value;
    }
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  await Promise.all([
    loadHeroContent(),
    loadAboutContent(),
    loadServices(),
    loadProjects(),
    loadSkills(),
  ]);
});



// دالة لحفظ رسائل الزوار في قاعدة البيانات
window.saveContactMessage = async function(name, email, msg) {
    try {
        await addDoc(collection(db, "messages"), {
            name: name,
            email: email,
            message: msg,
            createdAt: new Date().toISOString()
        });
        console.log("✅ تم إيداع الرسالة في قاعدة البيانات بنجاح");
    } catch (e) {
        console.error("❌ خطأ في حفظ الرسالة:", e);
    }
};


// دالة تسجيل الزيارات (تُحسب مرة واحدة لكل جهاز)
async function recordVisit() {
  if (!localStorage.getItem("hasVisited")) {
    try {
      const statRef = doc(db, "stats", "visitors");
      // زيادة العداد بمقدار 1
      await setDoc(statRef, { count: increment(1) }, { merge: true });
      localStorage.setItem("hasVisited", "true"); // تسجيل الدخول في جهاز الزائر
    } catch (e) {
      console.error("خطأ في تسجيل الزيارة:", e);
    }
  }
}

// استدعاء الدالة عند تحميل الصفحة
document.addEventListener("DOMContentLoaded", () => {
    recordVisit();
});

function switchTab(tabId) {
    // 1. قائمة بكل المعرفات (IDs) للأقسام الموجودة في لوحة التحكم
    // قمت بوضع أسماء افتراضية، يمكنك تعديلها لتطابق الأقسام في موقعك
    const allTabs = ['home-tab', 'projects-tab', 'messages-tab', 'stats'];
    
    // 2. إخفاء جميع الأقسام بإضافة كلاس 'hidden'
    allTabs.forEach(id => {
        const tabElement = document.getElementById(id);
        if (tabElement) {
            tabElement.classList.add('hidden');
        }
    });
    
    // 3. إظهار القسم الذي ضغطنا عليه فقط بإزالة كلاس 'hidden'
    const targetTab = document.getElementById(tabId);
    if (targetTab) {
        targetTab.classList.remove('hidden');
    }

    // 4. إذا كان القسم المفتوح هو "الإحصائيات"، قم بجلب البيانات
    if (tabId === 'stats' && typeof loadStatistics === 'function') {
        loadStatistics();
    }
}


// كود التنقل والتبويب الآمن (ضع هذا الكود في آخر ملف javascript.js)
document.addEventListener('DOMContentLoaded', () => {
    const tabButtons = document.querySelectorAll('.tab-btn');

    if (tabButtons && tabButtons.length > 0) {
        tabButtons.forEach(button => {
            button.addEventListener('click', () => {
                const targetId = button.getAttribute('data-tab');

                tabButtons.forEach(btn => btn?.classList.remove('active', 'bg-gray-800', 'text-white'));
                button.classList.add('active', 'bg-gray-800', 'text-white');

                const allSections = ['hero', 'about', 'services', 'projects', 'skills', 'messages', 'stats'];
                
                allSections.forEach(sectionId => {
                    const section = document.getElementById(sectionId);
                    if (section) {
                        section.classList.add('hidden');
                    }
                });

                const targetSection = document.getElementById(targetId);
                if (targetSection) {
                    targetSection.classList.remove('hidden');
                }

                if (targetId === 'stats' && typeof loadStatistics === 'function') {
                    loadStatistics();
                }
            });
        });
    }
});