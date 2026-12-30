/** 首页时间轴渲染与交互（数据来自 timeline-data.js）。 */

// ============================================
// 工具函数
// ============================================

/** 从日期字符串提取月份数字 */
function extractMonth(dateStr) {
    const match = dateStr.match(/(\d+)月/);
    return match ? parseInt(match[1]) : null;
}

/** 将中文日期解析为排序用的 Date 对象 */
function parseDateForSort(dateStr) {
    // 处理 "2026年5月" 这种没有日的
    const matchD = dateStr.match(/(\d+)年(\d+)月(\d+)日/);
    if (matchD) {
        return new Date(parseInt(matchD[1]), parseInt(matchD[2]) - 1, parseInt(matchD[3]));
    }
    const matchM = dateStr.match(/(\d+)年(\d+)月/);
    if (matchM) {
        return new Date(parseInt(matchM[1]), parseInt(matchM[2]) - 1, 1);
    }
    return new Date(0);
}

/** 获取月份对应的 emoji */
function getMonthEmoji(month) {
    const map = { 3: '🌸', 4: '🌿', 5: '☀️', 6: '💕', 7: '🌙', 8: '🎂', 9: '🎁', 10: '🍁', 11: '🍂', 12: '❄️' };
    return map[month] || '📅';
}

/** 获取月份中文名 */
function getMonthName(month) {
    const map = { 3: '三月·初遇', 4: '四月·热恋', 5: '五月·情深', 6: '六月·升温', 7: '七月·盛夏', 8: '八月·甜蜜', 9: '九月·相守', 10: '十月·同行', 11: '十一月·相伴', 12: '十二月·圆满' };
    return map[month] || `${month}月`;
}

// ============================================
// DOM 元素
// ============================================
const timeline = document.getElementById('timeline');
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxClose = document.getElementById('lightbox-close');
const lightboxPrev = document.getElementById('lightbox-prev');
const lightboxNext = document.getElementById('lightbox-next');
const lightboxCounter = document.getElementById('lightbox-counter');
const monthNavBtns = document.querySelectorAll('.month-nav-btn');
const backToTop = document.getElementById('backToTop');

// 灯箱状态
let lightboxState = {
    allImages: [],    // 所有图片路径的扁平数组
    currentIndex: -1,
};

// ============================================
// 渲染时间轴（按月分组）
// ============================================
function renderTimeline() {
    if (timelineData.length === 0) {
        timeline.innerHTML = `
            <div class="timeline-empty">
                <span class="timeline-empty-icon">🔔</span>
                <p class="timeline-empty-text">时间轴还没有内容</p>
                <p class="timeline-empty-text">在 js/timeline-data.js 的 timelineData 中添加回忆吧 ✨</p>
            </div>
        `;
        return;
    }

    // 按月份分组（保持原有顺序）
    const groups = {};
    timelineData.forEach(item => {
        const month = extractMonth(item.date);
        if (!groups[month]) groups[month] = [];
        groups[month].push(item);
    });

    // 构建 HTML
    let html = '';
    const sortedMonths = Object.keys(groups)
        .map(Number)
        .sort((a, b) => a - b);

    sortedMonths.forEach((month, groupIdx) => {
        const items = groups[month];
        const emoji = getMonthEmoji(month);
        const name = getMonthName(month);

        // 月份分组标题
        html += `
            <div class="month-group-title" data-month="${month}">
                <span class="month-group-label">
                    <span class="month-emoji">${emoji}</span>
                    ${name}
                </span>
            </div>
        `;

        // 该月的条目
        items.forEach((item, idx) => {
            const globalIndex = timelineData.indexOf(item);
            html += `
                <div class="timeline-item ${item.special ? 'special' : ''}"
                     id="memory-${item.id}" data-index="${globalIndex}" data-month="${month}" data-memory-id="${item.id}">
                    <div class="timeline-dot"></div>
                    <span class="timeline-date">${item.date}</span>
                    <div class="timeline-card">
                        <h3 class="timeline-title">${item.title}</h3>
                        <p class="timeline-text">${item.content}</p>
                        ${item.images.length > 0 ? `
                            <div class="timeline-images">
                                ${item.images.map(img => `
                                    <div class="image-wrapper">
                                        <div class="image-placeholder">
                                            <div class="placeholder-spinner"></div>
                                        </div>
                                        <img
                                            data-src="${img}"
                                            alt="${item.title}"
                                            class="timeline-image lazy"
                                        >
                                    </div>
                                `).join('')}
                            </div>
                        ` : ''}
                    </div>
                </div>
            `;
        });
    });

    timeline.innerHTML = html;

    // 收集所有图片用于灯箱导航
    collectAllImages();

    // 绑定图片点击事件
    bindImageClicks();

    // 初始化滚动动画
    initScrollAnimation();

    // 初始化懒加载
    initLazyLoad();
}

// ============================================
// 收集所有图片（用于灯箱导航）
// ============================================
function collectAllImages() {
    const allImages = [];
    timelineData.forEach(item => {
        item.images.forEach(img => {
            allImages.push({ src: img, title: item.title });
        });
    });
    lightboxState.allImages = allImages;
}

// ============================================
// 图片点击 → 灯箱（带前后导航）
// ============================================
function bindImageClicks() {
    document.querySelectorAll('.timeline-image.loaded, .timeline-image:not(.lazy)').forEach(img => {
        img.addEventListener('click', () => {
            const src = img.dataset.src || img.src;
            openLightbox(src);
        });
    });

    // 对懒加载图片，等加载完成后绑定
    const observer = new MutationObserver(() => {
        document.querySelectorAll('.timeline-image.loaded:not([data-click-bound])').forEach(img => {
            img.setAttribute('data-click-bound', 'true');
            img.addEventListener('click', () => {
                const src = img.dataset.src || img.src;
                openLightbox(src);
            });
        });
    });
    observer.observe(timeline, { childList: true, subtree: true });
}

// ============================================
// 灯箱功能（增强：前后导航）
// ============================================
function openLightbox(src) {
    if (!src) return;

    // 找到该图片在 allImages 中的索引
    const idx = lightboxState.allImages.findIndex(img => img.src === src);
    lightboxState.currentIndex = idx;

    lightboxImg.src = src;
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';

    updateLightboxCounter();

    // 预加载前后图片
    preloadAdjacent(idx);
}

function closeLightbox() {
    lightbox.classList.remove('active');
    lightboxImg.src = '';
    lightboxState.currentIndex = -1;
    document.body.style.overflow = '';
}

function navigateLightbox(direction) {
    const total = lightboxState.allImages.length;
    if (total === 0) return;

    let newIndex = lightboxState.currentIndex + direction;
    // 循环
    if (newIndex < 0) newIndex = total - 1;
    if (newIndex >= total) newIndex = 0;

    lightboxState.currentIndex = newIndex;
    const img = lightboxState.allImages[newIndex];
    lightboxImg.src = img.src;
    updateLightboxCounter();
    preloadAdjacent(newIndex);
}

function updateLightboxCounter() {
    const total = lightboxState.allImages.length;
    const current = lightboxState.currentIndex + 1;
    if (total > 0) {
        lightboxCounter.textContent = `${current} / ${total}`;
    } else {
        lightboxCounter.textContent = '';
    }
}

function preloadAdjacent(idx) {
    const total = lightboxState.allImages.length;
    const prevIdx = (idx - 1 + total) % total;
    const nextIdx = (idx + 1) % total;
    const link1 = document.createElement('link');
    link1.rel = 'preload';
    link1.as = 'image';
    link1.href = lightboxState.allImages[prevIdx].src;
    document.head.appendChild(link1);
    const link2 = document.createElement('link');
    link2.rel = 'preload';
    link2.as = 'image';
    link2.href = lightboxState.allImages[nextIdx].src;
    document.head.appendChild(link2);
}

// 灯箱事件
lightboxClose.addEventListener('click', closeLightbox);
lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
});
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') navigateLightbox(-1);
    if (e.key === 'ArrowRight') navigateLightbox(1);
});
lightboxPrev.addEventListener('click', () => navigateLightbox(-1));
lightboxNext.addEventListener('click', () => navigateLightbox(1));

// ============================================
// 月份导航筛选
// ============================================
monthNavBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // 更新按钮状态
        monthNavBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const targetMonth = btn.dataset.month;

        // 显示/隐藏条目和分组标题
        document.querySelectorAll('.timeline-item').forEach(item => {
            if (targetMonth === 'all') {
                item.classList.remove('filtered-out');
            } else {
                const itemMonth = item.dataset.month;
                if (itemMonth === targetMonth) {
                    item.classList.remove('filtered-out');
                } else {
                    item.classList.add('filtered-out');
                }
            }
        });

        // 分组标题
        document.querySelectorAll('.month-group-title').forEach(title => {
            if (targetMonth === 'all') {
                title.style.display = '';
            } else {
                const titleMonth = title.dataset.month;
                title.style.display = titleMonth === targetMonth ? '' : 'none';
            }
        });
    });
});

// ============================================
// 滚动动画（错开延迟）
// ============================================
function initScrollAnimation() {
    const items = document.querySelectorAll('.timeline-item:not(.filtered-out)');

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    const item = entry.target;
                    // 错开延迟
                    const siblings = Array.from(item.parentNode.querySelectorAll('.timeline-item:not(.filtered-out)'));
                    const idx = siblings.indexOf(item);
                    const delay = Math.min(idx * 50, 300);
                    setTimeout(() => {
                        item.classList.add('visible');
                    }, delay);
                }
            });
        },
        {
            threshold: 0.1,
            rootMargin: '0px 0px -60px 0px'
        }
    );

    items.forEach((item) => observer.observe(item));
}

// ============================================
// 图片懒加载
// ============================================
function initLazyLoad() {
    const lazyImages = document.querySelectorAll('img.lazy');

    const imageObserver = new IntersectionObserver(
        (entries, observer) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    const src = img.dataset.src;
                    const wrapper = img.closest('.image-wrapper');
                    const placeholder = wrapper?.querySelector('.image-placeholder');

                    if (src) {
                        img.src = src;
                        img.onload = () => {
                            img.classList.remove('lazy');
                            img.classList.add('loaded');
                            if (placeholder) {
                                placeholder.classList.add('hidden');
                            }
                            // 绑定点击
                            if (!img.hasAttribute('data-click-bound')) {
                                img.setAttribute('data-click-bound', 'true');
                                img.addEventListener('click', () => openLightbox(src));
                            }
                        };
                        img.onerror = () => {
                            if (placeholder) {
                                placeholder.innerHTML = '<span style="color:#999;font-size:12px;">加载失败</span>';
                            }
                        };
                    }
                    observer.unobserve(img);
                }
            });
        },
        {
            rootMargin: '150px 0px',
            threshold: 0.01
        }
    );

    lazyImages.forEach((img) => imageObserver.observe(img));
}

// ============================================
// 天数计算
// ============================================
function updateDaysCounter() {
    const meetDate = new Date('2026-03-24');
    const loveDate = new Date('2026-04-11');
    const today = new Date();

    const meetDays = Math.floor((today - meetDate) / (1000 * 60 * 60 * 24)) + 1;
    const loveDays = Math.floor((today - loveDate) / (1000 * 60 * 60 * 24)) + 1;

    const counter = document.getElementById('days-counter');
    if (counter) {
        counter.innerHTML = `相遇 <strong>${meetDays}</strong> 天 · 在一起 <strong>${loveDays}</strong> 天 💕`;
    }
}

// ============================================
// 回到顶部按钮
// ============================================
function initBackToTop() {
    const handleScroll = () => {
        if (window.scrollY > 400) {
            backToTop.classList.add('visible');
        } else {
            backToTop.classList.remove('visible');
        }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// ============================================
// 月份导航滚动阴影效果
// ============================================
function initMonthNavShadow() {
    const monthNav = document.getElementById('monthNav');
    const handleScroll = () => {
        if (window.scrollY > 60) {
            monthNav.classList.add('scrolled');
        } else {
            monthNav.classList.remove('scrolled');
        }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
}

// ============================================
// 初始化
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    updateDaysCounter();
    renderTimeline();
    initBackToTop();
    initMonthNavShadow();

    // 年度回顾的「读原故事」链接指向渲染后才存在的节点。
    if (location.hash.startsWith('#memory-')) {
        const memory = document.getElementById(location.hash.slice(1));
        if (memory) {
            // 先筛选目标月份，避免全年照片、留言在上方加载时把目标挤出视口。
            Array.from(monthNavBtns).find((button) => button.dataset.month === memory.dataset.month)?.click();
            requestAnimationFrame(() => {
                memory.style.scrollMarginTop = `${document.getElementById('monthNav').offsetHeight + 16}px`;
                memory.scrollIntoView({ block: 'start', behavior: 'instant' });
            });
        }
    }
});
