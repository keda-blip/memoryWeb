<template>
    <div class="page">
        <!-- 顶栏标题 -->
        <div class="top-bar">
            <span class="brand">CX·<span class="y-letter">Y</span>·WJ</span>
        </div>

        <!-- 贯穿页面的 Y 轴 -->
        <div class="y-axis"></div>

        <div class="timeline">
            <section v-for="m in months" :key="m.key" class="month-section" :data-key="m.key">
                <div class="month cutout">{{ m.title }}</div>
                <div class="photo" :style="{ backgroundImage: `url(${m.image})` }"></div>
                <div class="description">{{ m.desc }}</div>
            </section>
        </div>
    </div>
</template>

<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, defineEmits } from "vue";


const emit = defineEmits<{
    (e: "section-change", key: string): void;
}>();


let scroller: HTMLElement | null = null;
let sections: HTMLElement[] = [];
let settleTimer = 0;
let lastKey = "";

const months = ref([
    { key: "2024-10", title: "2024 · 10", image: "/images/2024.10.jpg", desc: "或许你从来不知道我是什么时候开始喜欢你\n但是我一直没告诉你的是\n当欢乐谷那天的夕阳洒在海盗船下的时候\n当我转头看向你那个一边难受一边说没事的侧脸\n我就知道，以后我想好好保护你\n当在那个竹林里你第一次试着紧握我的手的时候\n当那晚我看到腼腆的你笑着看着跳舞的我\n我不敢赌，但我猜 或许你已经把我当成一束光了" },
    { key: "2024-11", title: "2024 · 11", image: "/images/2024.11.jpg", desc: "我还记得，那天傻乎乎的你撒谎偷偷准备的惊喜\n那时候的你总是小心翼翼，说不要让我扣分\n可是你个傻瓜，一个愿意天天花时间见到你陪伴你安慰你的人怎么会舍得给你扣分呢\n直到那天昏暗的二楼\n我的嘴唇鬼使神差地碰上了你害羞的脸颊\n我的胸腔像小鹿一样紧张地乱撞\n你像我人生里的第一束花，我珍惜了很久很久" },
    { key: "2024-12", title: "2024 · 12", image: "/images/2024.12.jpg", desc: "和你在一起的日子，每一天都很有意义\n就像你带我第一次拍的证件照，是我专属的回忆\n还记得这个圣诞，我绞尽脑汁给你买的圣诞小熊和蛋糕\n从此以后，每个节日都拥有和一个人的生活不一样的意义\n我不想让你觉得我忽视你\n更害怕你觉得我是一个没有意思的朋友\n就像你说的，两个人和一个人终究是不一样的\n你的笑容，让我坚定了要给你更多生活意义的决心" },
    { key: "2025-01", title: "2025 · 01", image: "/images/2025.01.jpg", desc: "我忘不了滴水湖的落日和烟火\n那些时间的碎片，拼凑出我最心念的与你相见的时光\n从博物馆，古镇、动物园到天文馆、滴水湖\n我去过没去过的地方，都想和你亲身重新体验一遍\n曾经玄武湖旁边我俩一起慢悠悠等日落的感觉\n从此我开始发现你的最爱：夕阳和烟花\n一个是昼之将尽，一个是暮之欲起\n烟花表演回程的路上，我暗下决心\n未来想给一个只属于你的烟花\n那晚我给你许下承诺，不管别人怎么看你\n在我面前永远做个纯粹的孩子" },
    { key: "2025-02", title: "2025 · 02", image: "/images/2025.02.jpg", desc: "原来，喜欢真的可以隔绝千山万水\n我曾经从来不认为异地是什么困难\n你却傻傻地要留下我穿过的衣服，要和我出去租一次房\n爱你的人怎么会让一个假期把你淡忘呢\n你不知道，当你像一个天赐的礼物闯到我家门口的那次\n是我第一次在你面前落泪\n在这里陪你的晚上或许你给了我真实的安全感\n一个人积压承担的成长的苦，我不自觉地在和你倾诉" },
    { key: "2025-03", title: "2025 · 03", image: "/images/2025.03.jpg", desc: "你是一个非常温柔而且细腻的人\n而我碰巧也是一个观察非常细微的人\n你每次说的想带我回家，想和我住\n把我的戒指做成的项链，把我送你的花裱成的相框\n我很惊讶，但我都能清晰地感觉到你的认真和爱意\n哪怕对我有争吵和质疑，觉得我不够用心\n我也愿意尽我的努力和你解释，给你安慰，与你道歉\n因为我爱你" },
    { key: "2025-04", title: "2025 · 04", image: "/images/2025.04.jpg", desc: "这是我们在静安公园的二楼步道\n那时候的你还是个小心翼翼的傻瓜\n每次跑来陪你你都要说谢谢\n回去找地铁站走反了路还要小心翼翼道歉\n可是你怎么不相信自己值得一个这么好的人呢\n值得有人真心对你，耐心等待，陪你最爱散步\n那天我们坐在公园二楼步道的座椅偷偷牵手\n我指着远方那幢高楼，我们一起说这得卖的多贵啊\n那时候我就已经在想，和你的家会是什么样的" },
    { key: "2025-05", title: "2025 · 05", image: "/images/2025.05.jpg", desc: "五六月是我最难熬和匆忙的日子\n可我仍然记得那个匆忙跑来宿舍一闪而过的你\n其实我没说，但是那段日子里你是我最坚实的力量\n每次和你的抱怨和倾诉，我都能一直收获无限的力量和鼓励\n直到那晚你端着一个蛋糕来到我面前\n那个100天，或许你当时觉得我扫兴\n但是或许现在你懂在我身心俱疲的日子里\n你那真诚坚定的眼神混合着奶油的甜蜜\n在我身边的幸福" },
    { key: "2025-06", title: "2025 · 06", image: "/images/2025.06.jpg", desc: "还记得吗，最开始我们在一起的时候\n我说你是一个很棒的旅行搭子\n和你在一起的路途从来不会没趣和扫兴\n在云南的旅程，我有过误解也做得不够好\n但我记忆最深的还是在这个古镇的夜晚\n你总为担心我觉得不值而一直说对不起\n我却只后悔那晚高空的酒馆没有胆量为你献唱\n我从来不会觉得你的想法会是累赘\n就像在虎跳阳台前我会一直等待给你拍照一样\n因为你也永远这样对我" },
    { key: "2025-07", title: "2025 · 07", image: "/images/2025.07.jpg", desc: "终于我来到了你的家，见到了你长大成人的地方\n你给我讲的那么多故事，在二楼浴室的哭泣\n都一瞬间长出了血肉和空间\n蓝天清澈得像你清晰的眼眸\n海水激荡得像你靠近我的心跳\n你兑现着你的诺言，家人也全盘地接纳着我\n我曾经想，未来我一定得有多大的成就\n才能让这个我也爱的第二个家\n放心地把你交给我" },
    { key: "2025-08", title: "2025 · 08", image: "/images/2025.08.jpg", desc: "或许从这开始，我潜移默化地变成了你的负重\n从医生诊室出来的第一刻，你说打电话给爸妈过来\n到办入院、收行李  那一刻我是一个六神无主的苍蝇\n习惯所有问题都自己解决的我从来没想过\n自己看起来给家人，也给你闯了这么大的祸\n或许在你面前我一直在痛哭，一直在抱怨证件的困难\n可能当时我担当不了的一面只能展现给你\n你是一个自由的灵魂，却被我的酸楚束缚在三点一线\n负担上本不属于你的义务和责任" },
    { key: "2025-09", title: "2025 · 09", image: "/images/2025.09.jpg", desc: "仔细想想，或许这是我人生中最深的一次低谷\n我很感激你，可在爸妈在时我总是没法说出口\n我想跟上你，可病痛总是断断续续折磨我\n我很自卑也很焦虑，我似乎像是同龄人里佝偻的老人\n无法抗衡命运，也无法表达感情\n更无法掌控哪怕一场球局\n似乎我也暂时掌控不了我们的关系\n“充电宝 显示器” “多说话 多沟通”\n最后却总与好的状态背道而驰" },
    { key: "2025-10", title: "2025 · 10", image: "/images/2025.10.jpg", desc: "10月，我度过了和你在一起的第一个生日\n那晚我哪也不想吃，哪也不想去\n只想和你安静地吹蜡烛\n那晚的烛光下你那么好看 我的泪水也在打转\n我也为我们许下了一个衷心的愿望\n你那天对我说的自己的辛苦我一直都记得\n我不能跑跳，但我希望我的努力为你分担哪怕些许\n所以我找讲堂，拍晚霞\n空闲了就和你约游戏\n一个人做的再多不是为你似乎都没有了意义" },
    { key: "2025-11", title: "2025 · 11", image: "/images/2025.11.jpg", desc: "不知道什么时候开始，我突然发现\n我好像从你的生活里消失了\n你的工作和辛苦不再说给我听\n你的球局和比赛不再让我为你打气\n哪怕每天一句吐槽和抱怨都能让我感受\n我始终是被你需要的\n从孩子开始你就非常懂事\n我知道其中或许有你不想让我操心\n所以或许你会觉得我很讨厌\n在 “监管” “偷窥” “教育” “唠叨”" },
    { key: "2025-12", title: "2025 · 12", image: "/images/2025.12.jpg", desc: "但如果再给我一次就机会，我可能仍会这么做\n知道你怕饱 爱吃小零食\n我会坚持晚上骑车去找你，在路边找你爱吃的宵夜\n纵使你不喜欢这样的我\n我也想你是被我照顾得很好 培养得很好离开的\n人生的骑行还在前进\n在你的影响下我也一直在成熟和成长\n我的自我保护让你伤心了罢\n不管未来 仍愿赠君\n“爱你 无悔”" },
]);

let observer: IntersectionObserver | null = null;

let rafId = 0;
let activeSection: HTMLElement | null = null;
let activeMonthEl: HTMLElement | null = null;

let scrolling = false;
let scrollEndTimer = 0;
let lastUpdateTs = 0;

const TOP_BAR = 64; // 顶栏高度
const PAD = 10;     // 断口上下留边

function writeCutVars2(c1y1: number, c1y2: number, c2y1: number, c2y2: number) {
    const root = document.documentElement;
    root.style.setProperty("--cut1-y1", `${c1y1}px`);
    root.style.setProperty("--cut1-y2", `${c1y2}px`);
    root.style.setProperty("--cut2-y1", `${c2y1}px`);
    root.style.setProperty("--cut2-y2", `${c2y2}px`);
}

function clamp(v: number, min: number, max: number) {
    return Math.max(min, Math.min(max, v));
}

// 每帧更新（但我们会做限频）
function updateCutout() {
    rafId = 0;
    if (!activeSection) return;

    const now = performance.now();
    // 这里你已经改过 60fps 就用 16；如果还是 30fps 就是 33
    if (now - lastUpdateTs < 16) {
        rafId = requestAnimationFrame(updateCutout);
        return;
    }
    lastUpdateTs = now;

    const axis = document.querySelector<HTMLElement>(".y-axis");
    if (!axis) return;

    const ar = axis.getBoundingClientRect();
    const h = ar.height;

    const monthEl = activeSection.querySelector<HTMLElement>(".month");
    const descEl = activeSection.querySelector<HTMLElement>(".description");

    if (!monthEl) return;

    const r1 = monthEl.getBoundingClientRect();
    const pad1 = 10;

    // hole1: month
    let c1y1 = (r1.top - ar.top) - pad1;
    let c1y2 = (r1.bottom - ar.top) + pad1;

    c1y1 = clamp(c1y1, 0, h);
    c1y2 = clamp(c1y2, 0, h);

    // hole2: description（如果没有 description，就让 hole2 跟 hole1 一样，不产生额外影响）
    let c2y1 = c1y1;
    let c2y2 = c1y2;

    if (descEl) {
        const r2 = descEl.getBoundingClientRect();
        const pad2 = 10;
        c2y1 = clamp((r2.top - ar.top) - pad2, 0, h);
        c2y2 = clamp((r2.bottom - ar.top) + pad2, 0, h);
    }

    // ✅ 保证 hole1 在上，hole2 在下（避免 mask 梯度乱序）
    if (c2y1 < c1y1) {
        const t1 = c1y1, t2 = c1y2;
        c1y1 = c2y1; c1y2 = c2y2;
        c2y1 = t1; c2y2 = t2;
    }
    writeCutVars2(c1y1, c1y2, c2y1, c2y2);

    if (scrolling) {
        rafId = requestAnimationFrame(updateCutout);
    }
}

function scheduleRaf() {
    if (rafId) return;
    rafId = requestAnimationFrame(updateCutout);
}

onMounted(() => {
    const scroller = document.querySelector<HTMLElement>(".main");
    const sections = Array.from(
        document.querySelectorAll<HTMLElement>(".month-section")
    );
    if (!scroller || !sections.length) return;

    // 初始化 active 指向第一节，避免刚进来没断口
    activeSection = sections[0];
    scheduleRaf();

    // IntersectionObserver：只用来更新“当前激活 section”（低频）
    observer = new IntersectionObserver(
        (entries) => {
            let best: IntersectionObserverEntry | null = null;
            for (const e of entries) {
                if (!e.isIntersecting) continue;
                if (!best || e.intersectionRatio > best.intersectionRatio) best = e;
            }
            if (!best) return;

            const el = best.target as HTMLElement;
            el.classList.add("active");

            // 切换 active 时更新引用（但不立刻疯狂刷）
            if (activeSection !== el) {
                activeSection = el;
                activeMonthEl = el.querySelector<HTMLElement>(".month");
                // 切换瞬间给一次更新，避免断口落后
                emit('section-change');
                scheduleRaf();
            }
        },
        {
            threshold: [0.35, 0.55],      // ✅ 少一点阈值，减少“抖动切换”
            root: scroller,               // ✅ 关键：监听 .main 的视口
            rootMargin: `-${TOP_BAR}px 0px 0px 0px`,
        }
    );

    sections.forEach((s) => observer!.observe(s));

    // 滚动事件：只负责开启“滚动中”状态 + 在 scroll end 后做一次精确更新
    const onScroll = () => {
        scrolling = true;
        scheduleRaf();

        clearTimeout(scrollEndTimer);
        scrollEndTimer = window.setTimeout(() => {
            // ✅ 滚动停止（含 snap 吸附结束）
            scrolling = false;
            scheduleRaf(); // 再补一次精确写入，保证最终位置不偏
        }, 120);
    };

    scroller.addEventListener("scroll", onScroll, { passive: true });

    onBeforeUnmount(() => {
        scroller.removeEventListener("scroll", onScroll);
    });
});

onBeforeUnmount(() => {
    observer?.disconnect();
    observer = null;

    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;

    clearTimeout(scrollEndTimer);

    const root = document.documentElement;
    root.style.removeProperty("--cut1-y1");
    root.style.removeProperty("--cut1-y2");
    root.style.removeProperty("--cut2-y1");
    root.style.removeProperty("--cut2-y2");
});

</script>

<style scoped>
/* ✅ 把原来 body 的样式迁移到容器 .page */
.page {
    width: 100%;
    min-height: 100%;
    /* ✅ 以视口为基准，确保至少一屏 */
    height: auto;
    /* ✅ 让内容撑开 */
    overflow-x: clip;
    /* ✅ 禁横向滚动条，比 hidden 更干净 */
    overflow-y: visible !important;
    /* ✅ 禁止 .page 成为滚动容器 */
    background: transparent;
    padding-top: 0;
    /* 顶栏高度 */
}

/* 顶栏 */
.top-bar {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 64px;
    background-color: #ffffff;
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10;
    box-shadow: 0 1px 0 rgba(0, 0, 0, 0.05);
}

.brand {
    font-size: 24px;
    font-weight: 700;
    line-height: 1;
    letter-spacing: 2px;

    /* ✅ 极光渐变 */
    background: linear-gradient(60deg,
            #7b5cff,
            #17a0b5,
            #d437b0,
            #ff7b5c);

    /* 关键三件套 */
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;

    /* 防止发虚 */
    -webkit-text-fill-color: transparent;
}

.brand .y-letter {
    font-size: 45px;
    margin: 0 4px;
    display: inline-block;
}

/* 时间轴容器 */
.timeline {
    position: relative;
    width: 100%;
    padding-top: 64px;
    /* 顶栏高度 */
}

/* 贯穿页面的 Y 轴 */
.y-axis {
    position: fixed;
    top: 64px;
    left: 50%;
    width: 4px;
    height: calc(100vh - 64px);
    transform: translateX(-50%) translateZ(0);
    /* ✅ 单独合成层，减少卡顿 */
    will-change: mask-image, -webkit-mask-image;
    contain: paint;
    /* ✅ 限制重绘范围 */
    background: linear-gradient(to bottom,
            #ffffff 0%,
            #ffffff 60%,
            rgba(255, 255, 255, 0.15) 100%);
    z-index: 1;
    pointer-events: none;

    /* ✅ 挖空指定区间：y1~y2 */
    -webkit-mask-image: linear-gradient(to bottom,
            #000 0,
            /* hole 1 */
            #000 var(--cut1-y1, 0px),
            transparent var(--cut1-y1, 0px),
            transparent var(--cut1-y2, 0px),
            #000 var(--cut1-y2, 0px),
            /* hole 2 */
            #000 var(--cut2-y1, 0px),
            transparent var(--cut2-y1, 0px),
            transparent var(--cut2-y2, 0px),
            #000 var(--cut2-y2, 0px),

            #000 100%);
    mask-image: linear-gradient(to bottom,
            #000 0,
            /* hole 1 */
            #000 var(--cut1-y1, 0px),
            transparent var(--cut1-y1, 0px),
            transparent var(--cut1-y2, 0px),
            #000 var(--cut1-y2, 0px),
            /* hole 2 */
            #000 var(--cut2-y1, 0px),
            transparent var(--cut2-y1, 0px),
            transparent var(--cut2-y2, 0px),
            #000 var(--cut2-y2, 0px),

            #000 100%);
}

.month-section {
    position: relative;
    min-height: calc(100vh - 64px);
    padding: 0 24px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 18px;
    z-index: 2;
    box-sizing: border-box;
    scroll-snap-align: start;
    scroll-snap-stop: always;
    /* 🔴 关键：强制停住 */
    opacity: 0;
    transform: none;
    /*translateY(40px);*/
    transition: all 0.8s ease;

}

.month-section.active {
    opacity: 1;
    transform: translateY(0);
}

.month {
    position: relative;
    z-index: 3;
    padding: 0 12px;
    font-size: 32px;
    font-weight: 600;
    margin-bottom: 16px;
    color: rgba(255, 255, 255, 1);
    backdrop-filter: none;
}


.description {
    position: relative;
    z-index: 3;
    font-size: 15px;
    line-height: 1.6;
    opacity: 1;
    color: rgba(255, 255, 255, 0.86);
    max-width: min(50vw, 550px);
    text-align: center;
    white-space: pre-line;

    /* ✅ 关键：长文不把整页撑高 */
    max-height: min(30vh, 260px);
    overflow: auto;

    scrollbar-width: none;
}

.description::-webkit-scrollbar {
    display: none;
    width: 0;
    height: 0;
}

.photo {
    width: 280px;
    height: 380px;
    background-color: rgba(42, 42, 53, 0.6);
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: rgba(255, 255, 255, 0.6);
    font-size: 14px;
    backdrop-filter: blur(8px);
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
}
</style>
