// انميشن الصفحة الثانية 
document.addEventListener("DOMContentLoaded", function () {
  const aboutSection = document.getElementById("about");

  function revealOnScroll() {
      const sectionPosition = aboutSection.getBoundingClientRect().top;
      const screenHeight = window.innerHeight;

      if (sectionPosition < screenHeight - 100) {
          aboutSection.classList.add("show");
      }
  }

  window.addEventListener("scroll", revealOnScroll);
  revealOnScroll(); // تشغيله مباشرة إذا كان القسم ظاهرًا بالفعل
});

/* مكتبة Chart.js */
document.addEventListener("DOMContentLoaded", function() {
  // دالة لإنشاء أشرطة دائرية مع انميشن
  function createAnimatedCircularProgress(id, percent, color) {
    const canvas = document.getElementById(id);
    if (!canvas) return; // تأكد من وجود العنصر

    const ctx = canvas.getContext('2d');
    let currentPercent = 0;
    const animationDuration = 2000;
    const increment = percent / (animationDuration / 16);

    const chart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        datasets: [{
          data: [currentPercent, 100 - currentPercent],
          backgroundColor: [color, '#374151'],
          borderWidth: 0,
        }]
      },
      options: {
        cutout: '80%',
        responsive: false,
        plugins: {
          legend: { display: false },
          tooltip: { enabled: false }
        },
        animation: { animateRotate: false }
      }
    });

    const animate = () => {
      if (currentPercent < percent) {
        currentPercent += increment;
        chart.data.datasets[0].data = [currentPercent, 100 - currentPercent];
        chart.update();
        requestAnimationFrame(animate);
      } else {
        chart.data.datasets[0].data = [percent, 100 - percent];
        chart.update();
      }
    };

    animate();
  }

  // دالة لإنشاء أشرطة أفقية مع انميشن
  function animateHorizontalProgress(bar, percent) {
    let currentWidth = 0;
    const animationDuration = 2000;
    const increment = percent / (animationDuration / 16);

    const animate = () => {
      if (currentWidth < percent) {
        currentWidth += increment;
        bar.style.width = `${currentWidth}%`;
        requestAnimationFrame(animate);
      } else {
        bar.style.width = `${percent}%`;
      }
    };

    animate();
  }

  // تهيئة الأشرطة الدائرية عند الظهور
  const circularProgressElements = [
    { id: 'socialSkill1', percent: 90, color: '#8B5CF6' },
    { id: 'socialSkill2', percent: 85, color: '#8B5CF6' },
    { id: 'socialSkill3', percent: 80, color: '#8B5CF6' },
    { id: 'socialSkill4', percent: 70, color: '#8B5CF6' }
  ];

  const observerCircular = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const { id, percent, color } = entry.target.dataset;
        createAnimatedCircularProgress(id, percent, color);
        observerCircular.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.5
  });

  circularProgressElements.forEach(element => {
    const canvas = document.getElementById(element.id);
    if (canvas) {
      canvas.dataset.id = element.id;
      canvas.dataset.percent = element.percent;
      canvas.dataset.color = element.color;
      observerCircular.observe(canvas);
    }
  });

  // تهيئة الأشرطة الأفقية عند الظهور
  const bars = document.querySelectorAll('.bg-purple-500');
  const percentages = [90, 80, 85, 75, 70];

  const observerHorizontal = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
      if (entry.isIntersecting) {
        animateHorizontalProgress(entry.target, percentages[index]);
        observerHorizontal.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.5
  });

  bars.forEach((bar, index) => {
    observerHorizontal.observe(bar);
  });
});

// تهيئة GSAP مع ScrollTrigger
gsap.registerPlugin(ScrollTrigger);



// cv تحميل   
document.getElementById("downloadBtn").addEventListener("click", function () {
  const link = document.createElement("a");
  
  // استخدام مسار نسبي مباشر بدون شرطة مائلة في البداية
  link.href = "images/cv.pdf"; 
  
  // الاسم الذي سيظهر للزائر عند تحميل الملف
  link.download = "mostafa-cv.pdf"; 
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link); // تنظيف العنصر بعد التحميل
});

// جعل nav مرتبطة مع Checkbox
const toggleNavCheckbox = document.getElementById('toggleNav');
const navLinks = document.querySelectorAll('#navigationn a');

navLinks.forEach(link => {
  link.addEventListener('click', () => {
    toggleNavCheckbox.checked = false; // إلغاء تحديد الشيك بوكس
  });
});

// ════════════════════════════════════════════════
// دالة إرسال البريد الإلكتروني (الطريقة الجديدة عبر Firebase)
// ════════════════════════════════════════════════
async function sendEmail(event) {
    event.preventDefault(); // منع إعادة تحميل الصفحة

    const form = event.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    
    // الحصول على القيم
    const firstName = form.querySelector('input[placeholder="First Name"]').value.trim();
    const lastName = form.querySelector('input[placeholder="Last Name"]').value.trim();
    const email = form.querySelector('input[type="email"]').value.trim();
    const message = form.querySelector('textarea').value.trim();

    // دمج الاسم الأول والأخير ليتوافق مع قاعدة بياناتك
    const fullName = firstName + " " + lastName;

    // 1. التحقق من صحة الإيميل (Email Validation)
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
        alert("الرجاء إدخال عنوان بريد إلكتروني صحيح.");
        return; 
    }

    if (!firstName || !email || !message) {
        alert("الرجاء تعبئة جميع الحقول المطلوبة.");
        return;
    }

    // 2. تغيير نص الزر إلى "جاري الإرسال..." وتعطيله لمنع الضغط المتكرر
    const originalText = submitBtn.innerText;
    submitBtn.innerText = "Sending...";
    submitBtn.disabled = true;
    submitBtn.classList.add("opacity-50", "cursor-not-allowed");

    try {
        // التحقق من وجود الدالة التي أضفناها في ملف firebase-loader.js
        if (window.saveContactMessage) {
            await window.saveContactMessage(fullName, email, message);
            alert("✅ تم إرسال رسالتك بنجاح!");
            form.reset(); // مسح الحقول بعد الإرسال الناجح
        } else {
            alert("⚠️ نظام الرسائل غير متصل حالياً. يرجى المحاولة لاحقاً.");
        }
    } catch (error) {
        console.error("خطأ أثناء الإرسال:", error);
        alert("❌ حدث خطأ أثناء إرسال الرسالة. الرجاء المحاولة مرة أخرى.");
    } finally {
        // إعادة الزر لحالته الطبيعية
        submitBtn.innerText = originalText;
        submitBtn.disabled = false;
        submitBtn.classList.remove("opacity-50", "cursor-not-allowed");
    }
}


// برمجة زر العودة للأعلى
const backToTopBtn = document.getElementById("backToTopBtn");

// إظهار الزر عند النزول أكثر من 300 بيكسل
window.addEventListener("scroll", () => {
    if (window.scrollY > 300) {
        backToTopBtn.classList.remove("opacity-0", "pointer-events-none", "translate-y-5");
        backToTopBtn.classList.add("opacity-100", "pointer-events-auto", "translate-y-0");
    } else {
        backToTopBtn.classList.add("opacity-0", "pointer-events-none", "translate-y-5");
        backToTopBtn.classList.remove("opacity-100", "pointer-events-auto", "translate-y-0");
    }
});

// العودة للأعلى بسلاسة عند الضغط على الزر
backToTopBtn.addEventListener("click", () => {
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
});

// تأثير الكتابة التلقائية (Typed.js)
document.addEventListener("DOMContentLoaded", function () {
    // إذا كان firebase-loader.js قد هيّأ Typed.js بالفعل ببيانات من قاعدة البيانات، لا نكرر التهيئة
    if (window._typedInstance) return;
    if (document.getElementById("typed-text")) {
        window._typedInstance = new Typed('#typed-text', {
            strings: ['UI/UX Designer', 'Web Developer' ,'App Development'], // الكلمات التي ستظهر (نصوص افتراضية)
            typeSpeed: 70,   // سرعة الكتابة
            backSpeed: 50,   // سرعة المسح
            backDelay: 1500, // مدة الانتظار قبل بدء المسح
            loop: true,      // تكرار الحركة باستمرار
            showCursor: true, // إظهار مؤشر الكتابة
            cursorChar: '|'   // شكل مؤشر الكتابة
        });
    }
});

// برمجة تمييز القسم النشط في شريط التنقل (تأثير ناعم واحترافي)
document.addEventListener("DOMContentLoaded", () => {
    const sections = document.querySelectorAll("#home, #about, #work, #skills, #contact");
    const navLinks = document.querySelectorAll("nav a");

    window.addEventListener("scroll", () => {
        let current = "";
        
        sections.forEach((section) => {
            const sectionTop = section.offsetTop;
            if (scrollY >= sectionTop - 200) {
                current = section.getAttribute("id");
            }
        });

        navLinks.forEach((link) => {
            // إزالة التأثيرات عن جميع الروابط لإعادتها للحالة الطبيعية
            link.classList.remove("text-[#9747FF]", "bg-white/10", "shadow-sm");
            link.classList.add("text-white", "transition-all", "duration-300");
            
            // إضافة التأثير الخفيف (خلفية شفافة ولون مميز) للرابط النشط فقط
            if (link.getAttribute("href") === `#${current}`) {
                link.classList.remove("text-white");
                link.classList.add("text-[#FFFFFF]", "bg-white/10", "shadow-sm", "rounded-[10px]");
            }
        });
    });
});

// تأثير حركة الماوس المضيء (Mouse Trail)
document.addEventListener('mousemove', function(e) {
    // إنشاء عنصر النقطة المضيئة
    const trail = document.createElement('div');
    trail.className = 'mouse-trail';
    
    // تحديد موقع النقطة بناءً على موقع الماوس
    trail.style.left = e.pageX + 'px';
    trail.style.top = e.pageY + 'px';
    
    // إضافة العنصر إلى الصفحة
    document.body.appendChild(trail);

    // تفعيل حركة الذوبان والاختفاء بعد جزء من الثانية
    setTimeout(() => {
        trail.style.transform = 'translate(-50%, -50%) scale(0.2)';
        trail.style.opacity = '0';
    }, 10);

    // إزالة العنصر من الـ HTML نهائياً بعد انتهاء مدة التأثير (0.5 ثانية)
    setTimeout(() => {
        trail.remove();
    }, 500);
});

// توليد النجوم المضيئة مع تأثير الجذب المغناطيسي (قوي جداً)
document.addEventListener("DOMContentLoaded", function () {
    const homeSection = document.getElementById("home");
    if (!homeSection) return; // التأكد من وجود القسم

    // إعطاء القسم الأول خاصية لكي لا تخرج النجوم عن حدوده
    homeSection.style.position = "relative";
    homeSection.style.overflow = "hidden";
    
    const numberOfStars = 80; // زيادة عدد النجوم قليلاً
    const starsData = []; 

    for (let i = 0; i < numberOfStars; i++) {
        let wrapper = document.createElement("div");
        wrapper.className = "star-wrapper";

        let star = document.createElement("div");
        star.className = "glowing-star";

        let size = Math.random() * 2 + 1;
        star.style.width = size + "px";
        star.style.height = size + "px";

        // توزيع النجوم داخل القسم الأول
        let x = Math.random() * homeSection.offsetWidth;
        let y = Math.random() * homeSection.offsetHeight;

        wrapper.style.left = x + "px";
        wrapper.style.top = y + "px";

        star.style.animationDuration = (Math.random() * 2 + 1) + "s";
        star.style.animationDelay = Math.random() * 2 + "s";

        wrapper.appendChild(star);
        homeSection.appendChild(wrapper); 

        // حفظ الموقع الأساسي
        starsData.push({ 
            element: wrapper, 
            baseX: x, 
            baseY: y 
        });
    }

    // مراقبة حركة الماوس في أي مكان على الشاشة بقوة جذب عالية
    document.addEventListener("mousemove", function(e) {
        const rect = homeSection.getBoundingClientRect();
        
        // حساب موقع الماوس بدقة عالية داخل القسم
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        
        const magnetRadius = 250; // 🔥 تم تكبير دائرة المغناطيس لتلتقط النجوم من بعيد

        starsData.forEach(star => {
            const dx = mouseX - star.baseX;
            const dy = mouseY - star.baseY;
            const distance = Math.sqrt(dx * dx + dy * dy);

            // إذا اقترب الماوس، قم بسحب النجمة بقوة
            if (distance < magnetRadius) {
                const force = (magnetRadius - distance) / magnetRadius;
                // 🔥 تم زيادة قوة السحب بنسبة 80% من المسافة لتبدو كأنها تلتصق بالماوس
                const moveX = dx * force * 0.8; 
                const moveY = dy * force * 0.8;
                
                star.element.style.transform = `translate(${moveX}px, ${moveY}px)`;
            } else {
                // إعادتها لمكانها إذا ابتعد الماوس
                star.element.style.transform = `translate(0px, 0px)`;
            }
        });
    });

    // إعادة النجوم لمكانها عند خروج الماوس من نافذة المتصفح
    document.addEventListener("mouseleave", function() {
        starsData.forEach(star => {
            star.element.style.transform = `translate(0px, 0px)`;
        });
    });
});

// --- كود الدوران للبطاقات ثلاثية الأبعاد مع تأثير العمق والتركيز ---
document.addEventListener('DOMContentLoaded', () => {
    const rotator = document.getElementById('carousel-rotator');
    const prev3dBtn = document.getElementById('prev3dBtn');
    const next3dBtn = document.getElementById('next3dBtn');
    const cards = document.querySelectorAll('.card-item'); 
    
    let currentAngle = 0; 
    let currentIndex = 0; 

    // دالة للتحكم في التركيز (الوضوح والتمويه)
    const updateCardsOpacity = () => {
        cards.forEach((card, index) => {
            if (index === currentIndex) {
                // البطاقة الأمامية المعروضة: تركيز كامل
                card.style.opacity = '1';
                card.style.filter = 'blur(0px)';
            } else {
                // البطاقات الجانبية والخلفية: شبه شفافة ومموّهة
                card.style.opacity = '0.2'; /* تقليل الشفافية أكثر لتبدو بعيدة */
                card.style.filter = 'blur(6px)'; /* زيادة التمويه لكي لا يظهر النص المقلوب بشكل مزعج */
            }
        });
    };

    if(rotator && prev3dBtn && next3dBtn) {
        updateCardsOpacity(); 

        next3dBtn.addEventListener('click', () => {
            currentAngle -= 90;
            currentIndex = (currentIndex + 1) % 4; 
            rotator.style.transform = `rotateY(${currentAngle}deg)`;
            updateCardsOpacity();
        });

        prev3dBtn.addEventListener('click', () => {
            currentAngle += 90;
            currentIndex = (currentIndex - 1 + 4) % 4; 
            rotator.style.transform = `rotateY(${currentAngle}deg)`;
            updateCardsOpacity();
        });
    }
});



document.addEventListener("DOMContentLoaded", () => {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content, [id$="-tab"], #stats'); // يلتقط جميع الأقسام

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetId = button.getAttribute('data-tab');

            // 1. إزالة الأسلوب النشط من كل الأزرار وإضافته للزر الحالي
            tabButtons.forEach(btn => btn.classList.remove('active', 'bg-gray-800', 'text-white'));
            button.classList.add('active', 'bg-gray-800', 'text-white');

            // 2. إخفاء جميع محتويات الأقسام
            // (قم بتعديل الأسماء هنا لتطابق معرفات الأقسام لديك مثل: hero, about, projects, skills, messages, stats)
            const allSections = ['hero', 'about', 'services', 'projects', 'skills', 'messages', 'stats'];
            
            allSections.forEach(sectionId => {
                const section = document.getElementById(sectionId);
                if (section) {
                    section.classList.add('hidden');
                }
            });

            // 3. إظهار القسم المستهدف فقط
            const targetSection = document.getElementById(targetId);
            if (targetSection) {
                targetSection.classList.remove('hidden');
            }

            // 4. إذا كان القسم هو الإحصائيات، قم بتشغيل دالة الجلب فوراً
            if (targetId === 'stats' && typeof loadStatistics === 'function') {
                loadStatistics();
            }
        });
    });
});